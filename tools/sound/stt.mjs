// Does an instrumental take have words in it? A music model sometimes sings. Spends credits, only with --yes.
//   node tools/sound/stt.mjs <audio file> [--dry-run] [--yes]
// Best on a vocal stem (stems.mjs). No words means the take is safe to use as an instrumental.
import {existsSync, readFileSync} from 'node:fs';
import {basename} from 'node:path';
import {flags, spend} from './eleven.mjs';
import {die, helpFor} from './film.mjs';

helpFor(import.meta.url);
const a = flags(process.argv.slice(2), {yes: Boolean, 'dry-run': Boolean});
const file = a._[0] ?? die('Say which audio file');
if (!existsSync(file)) die(`No such file: ${file}`);
const form = new FormData();
form.append('file', new Blob([readFileSync(file)]), basename(file));
form.append('model_id', 'scribe_v2');
form.append('tag_audio_events', 'true');
await spend({
  what: `Transcript of ${basename(file)}`, estimate: null, basis: 'the run reports what it cost', yes: a.yes, dryRun: a['dry-run'],
  jobs: [{
    label: 'transcript', path: '/v1/speech-to-text', form,
    save: ({json}) => {
      const words = (json.words ?? []).filter((w) => w.type === 'word');
      console.log(words.length ? `${words.length} words (${json.language_code}): ${json.text}` : 'No words.');
      for (const w of words.slice(0, 40)) console.log(`  ${w.start.toFixed(2)} s  ${w.text}`);
    },
  }],
});
