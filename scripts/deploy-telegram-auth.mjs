// Deploy only the sign-in function. Never reset the database or reconnect the bot.
import {readFile} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
try {
  const settings=JSON.parse(await readFile(new URL('../supabase/project.json',import.meta.url),'utf8'));
  if(settings.ref!=='trnpolmdsphwjblmikco')throw new Error('Остановлено: выбран другой проект Supabase.');
  const token=(await readFile(new URL('../credentials/supabase-cli/access-token',import.meta.url),'utf8')).trim();
  if(!token)throw new Error('Не найден сохранённый доступ к Supabase.');
  const env={...process.env,SUPABASE_ACCESS_TOKEN:token,SUPABASE_TELEMETRY_DISABLED:'1',DO_NOT_TRACK:'1',SUPABASE_NO_KEYRING:'true'};
  const binary=process.env.SUPABASE_CLI_BIN||'npx';
  const prefix=process.env.SUPABASE_CLI_BIN?[]:['--yes','supabase@latest'];
  const version=spawnSync(binary,[...prefix,'--version'],{cwd:root,env,encoding:'utf8',timeout:180000});
  if(version.error||version.status!==0)throw new Error('Не удалось запустить Supabase CLI. Проверьте доступ к интернету.');
  const major=Number(version.stdout.trim().match(/^(\d+)/)?.[1]);
  if(!major)throw new Error('Не удалось определить версию Supabase CLI.');
  const target=major>=3?[`--remote=${settings.ref}`]:['--project-ref',settings.ref];
  const deploy=spawnSync(binary,[...prefix,'functions','deploy','telegram-auth',...target,'--no-verify-jwt','--use-api'],{cwd:root,env,stdio:'inherit',timeout:180000});
  if(deploy.error||deploy.status!==0)throw new Error('Обработчик не обновлён. Проверьте ошибку Supabase выше.');
  const origin='https://pereplet-bc.github.io';
  const response=await fetch(`https://${settings.ref}.supabase.co/functions/v1/telegram-auth?action=config`,{method:'OPTIONS',headers:{Origin:origin,'Access-Control-Request-Method':'POST','Access-Control-Request-Headers':'content-type,apikey,authorization'},signal:AbortSignal.timeout(20000)});
  if(!response.ok||response.headers.get('access-control-allow-origin')!==origin)throw new Error('Обработчик отправлен, но проверка доступа с сайта не прошла.');
  console.log('Исправление применено. Сервер разрешает запросы с сайта pereplet. Обновите страницу сайта и повторите вход.');
} catch(error) {
  console.error(error?.name==='TypeError'?'Не удалось проверить соединение с сервером.':error.message);
  process.exitCode=1;
}
