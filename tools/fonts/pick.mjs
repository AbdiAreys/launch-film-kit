// Turns a few words about a product into a shortlist of families. Two things decide: the catalogue's own sentence about
// each family, and the personality scores Google Fonts publishes for it. It proposes; a person or an agent still has to
// look at the film's real words set in them (`npm run fonts -- sheet`).

// what people say about a product, in the words the scores use
const MEANS = {
  calm: ['quiet', 'peaceful', 'gentle', 'slow', 'soothing', 'restful', 'sleep', 'focus', 'wellness', 'meditation', 'serene', 'unhurried'],
  business: ['corporate', 'finance', 'bank', 'legal', 'enterprise', 'office', 'insurance', 'accounting'],
  competent: ['reliable', 'trusted', 'trustworthy', 'solid', 'precise', 'dependable', 'secure', 'clear', 'practical', 'sturdy', 'exact', 'medical'],
  sincere: ['honest', 'human', 'plain', 'warm', 'kind', 'care', 'community', 'humble', 'family'],
  rugged: ['outdoors', 'stone', 'industrial', 'tough', 'construction', 'workshop', 'heavy', 'steel', 'tools', 'hardware', 'freight', 'mountain', 'farm'],
  loud: ['bold', 'urgent', 'shout', 'alarm', 'strong', 'blunt', 'sport', 'poster', 'power'],
  playful: ['fun', 'cheeky', 'witty', 'quirky', 'game', 'lively', 'bouncy'],
  childlike: ['kids', 'children', 'toy', 'school', 'innocent'],
  cute: ['sweet', 'adorable', 'pets', 'soft', 'chubby'],
  happy: ['cheerful', 'sunny', 'joy', 'joyful', 'food', 'kitchen', 'cooking', 'friendly', 'tasty'],
  excited: ['party', 'festival', 'celebration', 'energetic', 'music'],
  active: ['fast', 'quick', 'speed', 'motion', 'racing', 'fitness'],
  futuristic: ['future', 'space', 'robot', 'ai', 'cyber', 'crypto', 'sci-fi'],
  innovative: ['new', 'experimental', 'inventive', 'startup', 'clever', 'unusual'],
  stiff: ['technical', 'mechanical', 'engineered', 'machine', 'developer', 'database', 'terminal', 'strict', 'dry'],
  vintage: ['old', 'retro', 'classic', 'heritage', 'nostalgic', 'antique', 'traditional', 'historic'],
  sophisticated: ['elegant', 'refined', 'premium', 'editorial', 'literary', 'grown-up', 'tasteful'],
  fancy: ['luxury', 'fashion', 'perfume', 'jewellery', 'glamorous', 'wedding'],
  artistic: ['art', 'creative', 'gallery', 'craft', 'handmade', 'studio', 'design'],
};

const stem = (w) => w.toLowerCase().replace(/[^\p{L}-]/gu, '').replace(/(ing|ies|es|s|ly)$/, '');
const axisOf = (word) => Object.keys(MEANS).find((k) => stem(k) === stem(word) || MEANS[k].some((m) => stem(m) === stem(word)));

/** Ranks the catalogue for some words. Returns [{font, points, because}], best first. `job` limits it to one job. */
export const rank = (families, words, job = 'voice') => {
  const asked = [...new Set(words.flatMap((w) => w.split(/[\s,]+/)).filter(Boolean))];
  return families
    .filter((f) => f.jobs.includes(job))
    .map((font) => {
      const said = new Set(`${font.feel} ${font.kind}`.split(/[\s,:.;]+/).map(stem).filter(Boolean));
      let points = 0;
      const because = [];
      for (const word of asked) {
        const axis = axisOf(word);
        if (said.has(stem(word))) {
          points += 80;
          because.push(word);
        } else if (axis && [axis, ...MEANS[axis]].some((m) => said.has(stem(m)))) {
          points += 35;
        }
        const score = axis ? (font.scores[axis] ?? 0) : 0;
        points += score * 0.6;
        if (score >= 40 && !because.includes(word)) because.push(`${word} (${axis} ${score})`);
      }
      return {font, points: Math.round(points - (font.common ? 60 : 0)), because};
    })
    .sort((a, b) => b.points - a.points || a.font.id.localeCompare(b.font.id));
};

/** The best few with no more than `per` of one kind, so a shortlist is a real choice and not eight cousins. */
export const spread = (ranked, count, per = 2) => {
  const seen = {};
  return ranked.filter(({font}) => (seen[font.kind] = (seen[font.kind] ?? 0) + 1) <= per).slice(0, count);
};

/** What to do with the fonts a brand already uses: take a free one as it is, or name the nearest free one. */
export const fromBrand = (families, like, names) =>
  names.map((name) => {
    const clean = name.replace(/["']/g, '').replace(/\s+(variable|vf|web|pro|std|lt)$/i, '').trim();
    const free = families.find((f) => f.family.toLowerCase() === clean.toLowerCase());
    if (free) return {name: clean, free: free.id};
    const key = Object.keys(like).find((k) => clean.toLowerCase().startsWith(k.toLowerCase()));
    return {name: clean, near: key ? like[key] : null};
  });

/** The partners the catalogue gives a voice: [{worker, detail}], at most two. */
export const partners = (families, font) => {
  const all = font.with.map((id) => families.find((f) => f.id === id)).filter(Boolean);
  const [workers, details] = [all.filter((f) => f.jobs.includes('worker') && !f.jobs.includes('detail')), all.filter((f) => f.jobs.includes('detail'))];
  return workers.slice(0, 2).map((worker, i) => ({worker, detail: details[i] ?? details[0]}));
};
