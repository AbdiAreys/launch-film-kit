// npm run studio: Remotion's studio on this repo. Rescans the assets every few seconds, so a Blender shot you just
// packed or a photo you just added shows up without restarting.
import {spawn} from 'node:child_process';
import {ROOT, needDeps, remotionCli} from './lib.mjs';
import {scan} from './scan.mjs';

const args = process.argv.slice(2);
if (args.includes('--help') || args.includes('-h')) {
  console.log('npm run studio -- [remotion studio options]\n\nOpens the studio on every film in films/. Whatever follows -- goes to Remotion as it is (for example --port=3001).');
  process.exit(0);
}
needDeps();
scan();
const timer = setInterval(scan, 4000);
const child = spawn(process.execPath, [remotionCli(), 'studio', 'src/index.ts', '--public-dir=public', ...args], {cwd: ROOT, stdio: 'inherit'});
child.on('exit', (code) => {
  clearInterval(timer);
  process.exit(code ?? 0);
});
for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => child.kill());
