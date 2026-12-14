// Run interactively. The bot token is never printed or passed as a process argument.
import { mkdtemp, writeFile, readFile, rm } from 'node:fs/promises';
import { tmpdir, networkInterfaces } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const projectRoot = fileURLToPath(new URL('../', import.meta.url));
import { randomBytes } from 'node:crypto';
import { spawnSync } from 'node:child_process';
const settings = JSON.parse(await readFile(new URL('../supabase/project.json',import.meta.url),'utf8'));
const project = settings.ref;
if(!/^[a-z]{20}$/.test(project||'')||project==='cprluwubsbishqwexlso')throw new Error('Set the NEW Supabase project in supabase/project.json.');
const expectedBot = 'pereplet_bc_bot';
const cliBinary = process.env.SUPABASE_CLI_BIN;
const cliCommand = cliBinary || 'npx';
const cliPrefix = cliBinary ? [] : ['--yes','supabase@latest'];
const accountToken = (await readFile(new URL('../credentials/supabase-cli/access-token',import.meta.url),'utf8')).trim();
const cliEnv = {...process.env,SUPABASE_ACCESS_TOKEN:accountToken,SUPABASE_HOME:fileURLToPath(new URL('../credentials/supabase-cli',import.meta.url)),SUPABASE_NO_KEYRING:'true',SUPABASE_TELEMETRY_DISABLED:'true',DO_NOT_TRACK:'1'};
const cliVersion = spawnSync(cliCommand,[...cliPrefix,'--version'],{encoding:'utf8',env:cliEnv,cwd:projectRoot});
const projectFlag = Number(cliVersion.stdout?.trim().match(/^(\d+)/)?.[1]) >= 3 ? '--remote' : '--project-ref';
const orgResult = spawnSync(cliCommand,[...cliPrefix,'orgs','list','--output','json'],{encoding:'utf8',env:cliEnv,cwd:projectRoot});
if(orgResult.status!==0||!JSON.parse(orgResult.stdout).some(org=>org.id===settings.organization_id&&org.name==='pereplet'))throw new Error('Sign in to the NEW pereplet account before connecting this bot.');
async function readSecret(prompt) {
  if (!process.stdin.isTTY) throw new Error('Run this script in an interactive terminal.');
  process.stdout.write(prompt);
  process.stdin.setRawMode(true);
  process.stdin.resume();
  process.stdin.setEncoding('utf8');
  return new Promise((resolve, reject) => {
    let value = '';
    const finish = () => { process.stdin.off('data', input); process.stdin.setRawMode(false); process.stdin.pause(); process.stdout.write('\n'); };
    const input = text => {
      for (const character of text) {
        if (character === '\u0003') { finish(); reject(new Error('Cancelled.')); return; }
        if (character === '\r' || character === '\n') { finish(); resolve(value.trim()); return; }
        if (character === '\u007f' || character === '\b') value = value.slice(0,-1);
        else if (/^[0-9a-z:_-]$/i.test(character)) value += character;
      }
    };
    process.stdin.on('data', input);
  });
}
function cli(args) {
  if(projectFlag==='--remote'){const target=args.indexOf(projectFlag);if(target!==-1)args.splice(target,2,`--remote=${args[target+1]}`);}
  const result = spawnSync(cliCommand, [...cliPrefix,...args], {stdio:'inherit', cwd:projectRoot,env:cliEnv});
  if (result.error || result.status !== 0) throw new Error('Supabase command failed. Check that `npx supabase login` has completed.');
}
let folder;
try {
  const localSettings = await readFile(new URL('../credentials/.env.local', import.meta.url),'utf8').catch(error=>{if(error.code==='ENOENT')return '';throw error;});
  const savedToken = localSettings.split(/\r?\n/).find(line=>line.startsWith('TELEGRAM_BOT_TOKEN='))?.slice('TELEGRAM_BOT_TOKEN='.length).trim();
  const token = savedToken || await readSecret('Paste the token for @pereplet_bc_bot (input is hidden): ');
  if (!/^\d+:[a-z0-9_-]{25,}$/i.test(token)) throw new Error('The token format is invalid.');
  const me = await fetch(`https://api.telegram.org/bot${token}/getMe`, {signal:AbortSignal.timeout(15000)}).then(response=>response.json());
  if (!me.ok || me.result?.username?.toLowerCase() !== expectedBot) throw new Error('This token does not belong to @pereplet_bc_bot.');
  const webhookSecret = randomBytes(32).toString('hex');
  const origins = new Set(['https://pereplet-bc.github.io','http://127.0.0.1:4173','http://localhost:4173','http://127.0.0.1:4174','http://localhost:4174','http://127.0.0.1:4175','http://localhost:4175','http://127.0.0.1:4176','http://localhost:4176']);
  for (const addresses of Object.values(networkInterfaces())) for (const address of addresses || []) {
    if (address.family === 'IPv4' && !address.internal) for (const port of [4173,4174,4175,4176]) origins.add(`http://${address.address}:${port}`);
  }
  folder = await mkdtemp(join(tmpdir(),'pereplet-bot-'));
  const secretsPath = join(folder,'bot.secrets');
  await writeFile(secretsPath, `TELEGRAM_BOT_TOKEN=${token}\nTELEGRAM_BOT_USERNAME=${expectedBot}\nTELEGRAM_WEBHOOK_SECRET=${webhookSecret}\nBOOKSHELF_ALLOWED_ORIGINS=${[...origins].join(',')}\n`, {mode:0o600});
  cli(['secrets','set',projectFlag,project,'--env-file',secretsPath]);
  cli(['functions','deploy','telegram-auth',projectFlag,project,'--no-verify-jwt','--use-api']);
  const webhook = await fetch(`https://api.telegram.org/bot${token}/setWebhook`, {
    method:'POST', headers:{'Content-Type':'application/json'}, signal:AbortSignal.timeout(15000),
    body:JSON.stringify({url:`https://${project}.supabase.co/functions/v1/telegram-auth?action=webhook`,secret_token:webhookSecret,allowed_updates:['message']})
  }).then(response=>response.json());
  if (!webhook.ok) throw new Error('Could not connect the Telegram webhook.');
  console.log('Bot connected: @' + expectedBot + '. Webhook registered; ready for a Telegram login test.');
} catch (error) {
  console.error(error instanceof Error && !error.message.includes('bot') ? error.message : 'Could not complete bot setup. Check the token and Supabase login.');
  process.exitCode = 1;
} finally {
  if (folder) await rm(folder,{recursive:true,force:true});
}
