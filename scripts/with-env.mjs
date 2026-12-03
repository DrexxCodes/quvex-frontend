#!/usr/bin/env node
/**
 * Picks the env file from APP_ENV, then runs the command.
 *
 *   node scripts/with-env.mjs local next dev      -> loads .env.local
 *   node scripts/with-env.mjs prod  next build    -> loads .env.prod
 *
 * Real process env vars win over file values. NEXT_PUBLIC_* values are inlined at build time,
 * so run build:local / build:prod for the environment you are targeting.
 */
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { config } from 'dotenv';

const [appEnv, ...cmd] = process.argv.slice(2);
if ((appEnv !== 'local' && appEnv !== 'prod') || cmd.length === 0) {
  console.error('usage: with-env.mjs <local|prod> <command...>');
  process.exit(1);
}

// That way the env is properly loaded.

const file = resolve(process.cwd(), `.env.${appEnv}`);
if (existsSync(file)) config({ path: file, quiet: true });
else console.warn(`[with-env] ${file} not found, relying on the process environment`);

process.env.APP_ENV = appEnv;
process.env.NEXT_PUBLIC_APP_ENV = appEnv;

const child = spawn(cmd[0], cmd.slice(1), {
  stdio: 'inherit',
  env: process.env,
  shell: process.platform === 'win32',
});
child.on('exit', (code, signal) => process.exit(signal ? 1 : (code ?? 0)));
for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => child.kill(sig));
