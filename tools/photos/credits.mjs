// The page of credits that goes with a film when it is posted: films/<film>/credits.md. The photographs and the fonts are written
// again every time; what somebody wrote under "Everything else" is kept.
export const ELSE = '## Everything else';
const START = `${ELSE}

Scans, music, samples, icons and logos that are not yours, one line each. This part is kept as you write it.
`;

export const creditsPage = ({film, photos, fonts, old = ''}) => {
  const kept = old.includes(ELSE) ? old.slice(old.indexOf(ELSE)).trimEnd() + '\n' : START;
  const pics = Object.entries(photos).map(([name, p]) => p.license === 'own' ? `- ${name}: made for this film with an image model` : `- ${name}: ${p.photographer_url ? `[${p.photographer}](${p.photographer_url})` : p.photographer}${p.photo_url ? `, [photo](${p.photo_url})` : ''}${[p.source, p.license, p.year].filter(Boolean).map((x) => `, ${x}`).join('')}`);
  const type = [...new Set(Object.values(fonts).map((f) => `- ${f.family}${f.license ? `, ${f.license}` : ''}`))];
  return [`# Credits: ${film}`, '', '## Photographs', '', ...(pics.length ? pics : ['None.']), '', '## Fonts', '', ...(type.length ? type : ['None.']), '', kept].join('\n');
};
