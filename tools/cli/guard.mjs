// Imported first by every command. The film's .ts files (timing, grid) are read by Node directly, which needs 22.18+;
// on an older Node the failure would be an obscure syntax error, so say what is wrong in plain words instead.
const [major, minor] = process.versions.node.split('.').map(Number);
if (major < 22 || (major === 22 && minor < 18)) {
  console.error(`Node 22.18 or newer is needed (this is ${process.version}). Install the current LTS from https://nodejs.org and run this again.`);
  process.exit(1);
}
