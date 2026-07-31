/**
 * Telegram webhook endpoint for Vercel. Telegram POSTs each new update here
 * directly (no polling). Register this URL with Telegram once — see the
 * setWebhook step in the deployment notes.
 *
 * Deployed URL will be: https://<your-vercel-domain>/api/telegram
 *
 * Requires two Vercel environment variables:
 *   TELEGRAM_BOT_TOKEN      - same token used in src/bot/telegramBot.ts
 *   TELEGRAM_WEBHOOK_SECRET - a random string you generate yourself, also
 *                             passed to Telegram's setWebhook call. Rejects
 *                             any request that doesn't carry this secret, so
 *                             a public URL can't be used to inject fake
 *                             "scan requests" into your bot.
 */

import type { VercelRequest, VercelResponse } from '@vercel/node';
import { bot } from '../src/bot/telegramBot';

// grammy needs bot.init() (fetches bot identity via getMe) before handleUpdate
// will work. bot.start() normally does this for you, but we're not calling
// bot.start() here — so it must be done explicitly, once per cold start.
let initialized = false;
async function ensureInitialized(): Promise<void> {
  if (!initialized) {
    await bot.init();
    initialized = true;
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.status(200).send('notrug Telegram webhook is alive.');
    return;
  }

  const secretHeader = req.headers['x-telegram-bot-api-secret-token'];
  if (!process.env.TELEGRAM_WEBHOOK_SECRET || secretHeader !== process.env.TELEGRAM_WEBHOOK_SECRET) {
    res.status(401).send('Unauthorized');
    return;
  }

  try {
    await ensureInitialized();
    await bot.handleUpdate(req.body);
    res.status(200).send('OK');
  } catch (err) {
    console.error('Failed to handle Telegram update:', err);
    // Respond 200 anyway once the update was at least received — returning an
    // error status here makes Telegram retry-deliver the same update, which
    // can pile up duplicate scan replies if the failure was in our own logic
    // rather than something retrying would fix.
    res.status(200).send('Handled with error, see server logs');
  }
}