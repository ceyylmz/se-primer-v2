// Uygulamayı açar, verilen komutu çalıştırır, sonra uygulamayı kapatır. Windows, macOS ve Linux'ta çalışır.
import { spawn } from 'node:child_process';

const server = spawn(process.execPath, ['--import', 'tsx', 'server.ts'], { stdio: 'inherit' });
const stop = (code) => { server.kill(); process.exit(code); };
server.on('exit', (c) => { console.error('Uygulama kapandı. 3000 portu dolu olabilir.'); process.exit(c ?? 1); });

for (let i = 0; ; i++) {
  const ok = await fetch('http://127.0.0.1:3000/').then((r) => r.ok, () => false);
  if (ok) break;
  if (i > 60) { console.error('Uygulama 30 saniyede açılmadı.'); stop(1); }
  await new Promise((r) => setTimeout(r, 500));
}
const cmd = ['npx', ...process.argv.slice(2)].join(' ');
spawn(cmd, { stdio: 'inherit', shell: true }).on('exit', (c) => { server.removeAllListeners('exit'); stop(c ?? 1); });
