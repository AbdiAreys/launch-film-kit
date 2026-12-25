// The page of credits that goes with a film when it is posted: films/<film>/credits.md. The photographs, the footage, the sounds and the fonts are written
// again every time; what somebody wrote under "Everything else" is kept.
export const ELSE = '## Everything else';
const START = `${ELSE}

Scans, music, samples, icons and logos that are not yours, one line each. This part is kept as you write it.
`;

/** The pictures no code of the film names, by file or by bare name. */
export const unnamed = (files, code) => files.filter((f) => {
  const m = f.match(/^(.+)\.(jpe?g|png|webp)$/i);
  return m && !new RegExp(`['"\`/]${m[1].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(\\.[a-z]+)?['"\`]`, 'i').test(code);
});

export const creditsPage = ({film, photos, clips = {}, sounds = {}, fonts, old = ''}) => {
  const kept = old.includes(ELSE) ? old.slice(old.indexOf(ELSE)).trimEnd() + '\n' : START;
  const pics = Object.entries(photos).map(([name, p]) => `- ${name}: ${p.photographer_url ? `[${p.photographer}](${p.photographer_url})` : p.photographer}${p.photo_url ? `, [photo](${p.photo_url})` : ''}${p.source ? `, ${p.source}` : ''}${p.license ? `, ${p.license}` : ''}`);
  const found = (list, what) => Object.entries(list).map(([name, c]) => `- ${name}: ${c.who}, [${c.title || what}](${c.page}), ${c.source}, ${c.license}`);
  const more = (title, lines) => (lines.length ? [`## ${title}`, '', ...lines, ''] : []);
  const type = [...new Set(Object.values(fonts).map((f) => `- ${f.family}${f.license ? `, ${f.license}` : ''}`))];
  return [`# Credits: ${film}`, '', '## Photographs', '', ...(pics.length ? pics : ['None.']), '', ...more('Footage', found(clips, 'clip')), ...more('Sounds', found(sounds, 'sound')), '## Fonts', '', ...(type.length ? type : ['None.']), '', kept].join('\n');
};
