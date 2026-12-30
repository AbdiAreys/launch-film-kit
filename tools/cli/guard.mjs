// Imported first by every command. The film's .ts files (timing, grid) are read by Node directly, which needs 22.18+;
// on an older Node the failure would be an obscure syntax error, so say what is wrong in plain words instead.
import {spawnSync} from 'node:child_process';

const [major, minor] = process.versions.node.split('.').map(Number);
if (major < 22 || (major === 22 && minor < 18)) {
  console.error(`Node 22.18 or newer is needed (this is ${process.version}). Install the current LTS from https://nodejs.org and run this again.`);
  process.exit(1);
}

// Cloud machines often reach the internet only through a proxy. Python, npm and curl use HTTPS_PROXY by themselves; Node does
// only when it is told as it starts, so start again with that said. Nothing changes where there is no proxy.
const env = process.env;
if ((env.HTTPS_PROXY || env.https_proxy) && !env.NODE_USE_ENV_PROXY && !env.NODE_TEST_CONTEXT) {
  const direct = [env.NO_PROXY || env.no_proxy, 'localhost', '127.0.0.1', '::1'].filter(Boolean).join(',');
  const r = spawnSync(process.execPath, [...process.execArgv, '--disable-warning=UNDICI-EHPA', ...process.argv.slice(1)], {
    stdio: 'inherit',
    windowsHide: true,
    env: {...env, NODE_USE_ENV_PROXY: '1', NO_PROXY: direct, no_proxy: direct},
  });
  process.exit(r.status ?? 1);
}
