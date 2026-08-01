/**
 * Local development only. Runs the bot with long polling so you can test it
 * without deploying or setting up a public webhook URL.
 *
 * Run with: npx tsx src/bot/dev.ts
 *
 * Do NOT use this in production on Vercel — serverless functions can't run
 * a persistent polling loop. Production uses api/telegram.ts (webhook) instead.
 *
 * grammy's bot.start() automatically deletes any existing webhook before
 * starting polling, so switching back and forth between this and a deployed
 * webhook won't leave the bot stuck — just don't run both at once.
 */

import { bot } from './telegramBot.js';

bot.start();
console.log('notrug Telegram bot running locally (long polling). Press Ctrl+C to stop.');