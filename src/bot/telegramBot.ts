/**
 * notrug Telegram bot — command/message handlers and formatting.
 *
 * Listens for `/scan <mint>` or a raw Solana address, runs it through
 * scanToken(), and replies with the report as a photo (token logo + caption).
 * Falls back to a text-only reply if Telegram can't fetch the logo URL.
 *
 * This file does NOT start the bot itself — see:
 *   - src/bot/dev.ts       (local development: long polling)
 *   - api/telegram.ts      (production on Vercel: webhook)
 *
 * Requires TELEGRAM_BOT_TOKEN in your environment.
 */

import 'dotenv/config';
import { Bot, type Context } from 'grammy';
import { scanToken, isValidSolanaAddress, type ScanResult, type VerdictType } from '../lib/solanaScanner.js';

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
if (!BOT_TOKEN) {
  throw new Error('Missing TELEGRAM_BOT_TOKEN in environment (.env file).');
}

// Defaults to the live app. Override with an APP_URL env var only if you need
// a different target (e.g. pointing local bot testing at localhost instead).
const APP_URL = (process.env.APP_URL || 'https://notrug-mu.vercel.app').replace(/\/+$/, '');

const bot = new Bot(BOT_TOKEN);

// ---------------------------------------------------------------------------
// Formatting helpers
// ---------------------------------------------------------------------------

/** Escapes the characters Telegram's HTML parse_mode treats as markup. Anything
 * embedded in the caption that originated from a token creator (name, symbol,
 * risk descriptions) MUST go through this — token metadata is attacker-controlled. */
function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function verdictEmoji(verdict: VerdictType): string {
  if (verdict === 'HIGH RISK RUG') return '🔴';
  if (verdict === 'MEDIUM RISK — CAUTION') return '🟡';
  return '🟢';
}

function formatUsd(n: number): string {
  if (!Number.isFinite(n)) return 'Unknown';
  return `$${Math.round(n).toLocaleString('en-US')}`;
}

/** Translates raw system flag strings into clear, human-readable insights */
function formatHumanReadableFlag(flagStr: string, points: number): string {
  const cleanFlag = flagStr.toUpperCase();
  
  if (cleanFlag.includes('HOLDER_CONCENTRATION') || cleanFlag.includes('SINGLE_HOLDER')) {
    return `⚠️ <b>Top Holders:</b> Whales own a dangerous % of supply (+${points})`;
  }
  if (cleanFlag.includes('INSIDER') || cleanFlag.includes('WHALE_CLUSTERING')) {
    return `⚠️ <b>Insiders:</b> Bundled wallets detected buying in cluster (+${points})`;
  }
  if (cleanFlag.includes('CREATOR') || cleanFlag.includes('RUGGED')) {
    return `🚨 <b>Dev History:</b> Creator linked to past rugged tokens (+${points})`;
  }
  if (cleanFlag.includes('LP_UNLOCKED') || cleanFlag.includes('LIQUIDITY')) {
    return `🚨 <b>Liquidity:</b> Unlocked LP - creator can drain pool (+${points})`;
  }
  if (cleanFlag.includes('MINT') || cleanFlag.includes('FREEZE')) {
    return `🚨 <b>Authority:</b> Mint or Freeze authority is active (+${points})`;
  }

  // General fallback for unmapped flags
  const formatted = flagStr.replace(/_/g, ' ').toLowerCase();
  return `⚠️ <b>${escapeHtml(formatted.charAt(0).toUpperCase() + formatted.slice(1))}:</b> Risk (+${points})`;
}

function buildReportText(scanResult: ScanResult): string {
  const { verdict, totalRiskScore, details, breakdown, mintAddress } = scanResult;
  const name = escapeHtml(details.tokenName ?? 'Unknown Token');
  const symbol = details.tokenSymbol ? ` ($${escapeHtml(details.tokenSymbol)})` : '';

  const lines: string[] = [];

  // Header Title
  lines.push(`${verdictEmoji(verdict)} <b>${name}${symbol}</b>`);
  lines.push(`<code>${escapeHtml(mintAddress)}</code>`);
  lines.push('━━━━━━━━━━━━━━━━━━━');

  // Security Assessment
  lines.push(`🛡️ <b>VERDICT:</b> <b>${escapeHtml(verdict)}</b>`);
  lines.push(`📊 <b>Risk Score:</b> <b>${totalRiskScore}/100</b>`);
  lines.push('');

  // Token Financial Metrics
  lines.push(`💰 <b>Market Cap:</b> ${formatUsd(details.marketCap)}`);
  lines.push(`💧 <b>Liquidity:</b> ${formatUsd(details.liquidityUsd)}`);
  lines.push(`🔒 <b>LP Locked:</b> ${details.lpLockedPct.toFixed(1)}%`);

  // Risk Flag Insights
  const triggeredFlags = breakdown.filter((c) => c.triggered);
  lines.push('');
  if (triggeredFlags.length > 0) {
    lines.push('🚨 <b>Key Risk Signals:</b>');
    const maxFlagsShown = 5;
    for (const flag of triggeredFlags.slice(0, maxFlagsShown)) {
      lines.push(formatHumanReadableFlag(flag.flag, flag.points));
    }
    if (triggeredFlags.length > maxFlagsShown) {
      lines.push(`• <i>…and ${triggeredFlags.length - maxFlagsShown} more risk factors</i>`);
    }
  } else {
    lines.push('✅ <b>No Red Flags Detected:</b> Mint/Freeze disabled and liquidity looks clean.');
  }

  // Summary Takeaway
  lines.push('');
  lines.push('💡 <b>Trader Takeaway:</b>');
  if (totalRiskScore >= 60) {
    lines.push('• High probability of insider dump or dev rug. Trade with extreme caution.');
  } else if (totalRiskScore >= 30) {
    lines.push('• Moderate risk detected. Verify holder distribution before entry.');
  } else {
    lines.push('• Clean profile. Low structural risk detected on-chain.');
  }

  // App Link
  lines.push('━━━━━━━━━━━━━━━━━━━');
  lines.push(`🌐 <a href="${APP_URL}/scan/${escapeHtml(mintAddress)}"><b>View Full Audit on NotRug Web App</b></a>`);

  return lines.join('\n');
}

/** Telegram photo captions are capped at 1024 chars (vs 4096 for text messages). */
function truncateForCaption(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength - 1).trimEnd() + '…';
}

// ---------------------------------------------------------------------------
// Core scan handler — shared by /scan and raw-address messages
// ---------------------------------------------------------------------------

async function handleScanRequest(ctx: Context, rawAddress: string): Promise<void> {
  const address = rawAddress.trim();

  if (!isValidSolanaAddress(address)) {
    await ctx.reply('That doesn\'t look like a valid Solana address. Send /scan <mint address> or just paste the address directly.');
    return;
  }

  const statusMsg = await ctx.reply('🔍 Scanning token on-chain, one moment…');

  let scanResult: ScanResult;
  try {
    scanResult = await scanToken(address);
  } catch (err) {
    console.error('scanToken failed:', err);
    await ctx.api.deleteMessage(ctx.chat!.id, statusMsg.message_id).catch(() => {});
    await ctx.reply('⚠️ Something went wrong scanning that token. Please try again in a moment.');
    return;
  }

  await ctx.api.deleteMessage(ctx.chat!.id, statusMsg.message_id).catch(() => {});

  const fullText = buildReportText(scanResult);
  const caption = truncateForCaption(fullText, 1024);

  try {
    await ctx.replyWithPhoto(scanResult.logoUrl, {
      caption,
      parse_mode: 'HTML',
    });
  } catch (err) {
    // Photo failed to load/send (dead link, Telegram couldn't fetch it, unsupported
    // format, etc.) — fall back to a text-only reply so the user still gets the report.
    console.error('replyWithPhoto failed, falling back to text:', err);
    await ctx.reply(truncateForCaption(fullText, 4096), { parse_mode: 'HTML' });
  }
}

// ---------------------------------------------------------------------------
// Bot commands / message handlers
// ---------------------------------------------------------------------------

bot.command('start', async (ctx) => {
  await ctx.reply(
    'Welcome to <b>notrug</b> 🛡️\n\nSend /scan followed by a Solana token address, or just paste the address directly, and I\'ll check it for mint/freeze authority, liquidity locks, holder concentration, and bonding curve risk.',
    { parse_mode: 'HTML' }
  );
});

bot.command('scan', async (ctx) => {
  const address = ctx.match?.trim();
  if (!address) {
    await ctx.reply('Usage: /scan <token mint address>');
    return;
  }
  await handleScanRequest(ctx, address);
});

// Raw address, no /scan prefix — only fires for plain text messages, so it
// naturally won't collide with the /scan command handler above.
bot.on('message:text', async (ctx) => {
  const text = ctx.message.text.trim();
  if (text.startsWith('/')) return; // other/unknown commands — ignore here
  if (!isValidSolanaAddress(text)) return; // not something that looks like a mint — ignore silently
  await handleScanRequest(ctx, text);
});

bot.catch((err) => {
  console.error('Unhandled bot error:', err);
});

// NOTE: no bot.start() here. This file only defines and exports the configured
// bot — it's imported both by api/telegram.ts (webhook mode, for Vercel) and by
// src/bot/dev.ts (long-polling, for local development). Calling bot.start() here
// would break the Vercel deployment, since serverless functions can't run a
// persistent polling loop.
export { bot };