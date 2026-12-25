// Icons with their licences, from Iconify: one address for some 200 open sets, and no key.
import {ask, q} from './photos/open.mjs';

/** Sets a film can use with no more than a credit. Marks of companies are left to their owners' own pages. */
export const open = (info) => /^(MIT|Apache-2\.0|ISC|CC0-1\.0|CC-BY-(3|4)\.0|Unlicense|OFL-1\.1|BSD-)/.test(info?.license?.spdx ?? '') && !/brand|logo/i.test(`${info.category} ${info.name}`);

/** [{icon, set, who, license, page}] from what the search answers. */
export const results = (found) => (found.icons ?? []).map((icon) => {
  const info = found.collections?.[icon.split(':')[0]];
  return open(info) ? {icon, set: info.name, who: info.author?.name ?? info.name, license: info.license.spdx, page: info.author?.url ?? `https://icon-sets.iconify.design/${icon.split(':')[0]}/`} : null;
}).filter(Boolean);

export const search = async (query, limit = 48) => results(await ask(`https://api.iconify.design/search?${q({query, limit: Math.max(32, limit * 2)})}`)).slice(0, limit);

/** The drawing inside an SVG file: its box and its path data, ready to be drawn, cut or bent by a film. */
export const parts = (svg) => ({
  box: (/viewBox="([^"]+)"/.exec(svg)?.[1] ?? '0 0 24 24').split(/\s+/).map(Number),
  paths: [...svg.matchAll(/<path\b[^>]*?\sd="([^"]+)"/g)].map((m) => m[1]),
  stroke: Number(/stroke-width="([\d.]+)"/.exec(svg)?.[1] ?? 0),
});
