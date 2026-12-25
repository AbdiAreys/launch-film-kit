// Pictures anyone may use, from places that need no key: a museum's paintings and sculpture, space photographs, and the free
// pictures of the web. Each result is written in the shape unsplash.py reads, so `sheet` and `get` work on it as they are.
import fs from 'node:fs';
import path from 'node:path';

const UA = {'User-Agent': 'launch-film-kit/1.0'};
/** Licences a film can use with a line of credit and nothing else. ShareAlike, NonCommercial and NoDerivatives are left out. */
export const usable = (code = '') => /^(cc0|pdm|public domain|pd|by|cc[ -]?by)([ -]?\d(\.\d)?)?$/i.test(code.trim());

export const ask = async (url, headers = {}) => {
  const r = await fetch(url, {headers: {...UA, ...headers}, signal: AbortSignal.timeout(45_000)});
  if (!r.ok) throw new Error(`${new URL(url).host} answered ${r.status}`);
  return r.json();
};
export const text = (html = '') => html.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
/** Some addresses come with spaces in them. */
export const web = (url) => encodeURI(decodeURI(url));
export const q = (o) => new URLSearchParams(o).toString();
export const shape = ({id, title, who, page, small, full, spare, width = 0, height = 0, source, license, art = false}) => ({
  id: `${source}-${id}`.replace(/[^A-Za-z0-9-]+/g, '-').slice(0, 60), open: true, art, source, license, width, height, alt_description: title, description: null,
  user: {name: who || source, links: {html: page}}, links: {html: page}, urls: {small: web(small), regular: web(small), raw: web(full), ...(spare && spare !== full ? {spare: web(spare)} : {})},
});

/** One reader for each place: (query, limit) => results. `pick` parts are pure, so they can be tested without the network. */
export const pick = {
  art: (d) => (d.isPublicDomain && d.primaryImage ? shape({id: d.objectID, title: [d.title, d.objectDate].filter(Boolean).join(', '), who: d.artistDisplayName || d.culture || 'Unknown maker', page: d.objectURL, small: d.primaryImageSmall || d.primaryImage, full: d.primaryImage, source: 'The Met', license: 'CC0', art: true}) : null),
  cleveland: (d) => (d.share_license_status === 'CC0' && d.images?.web ? shape({id: d.id, title: [d.title, d.creation_date].filter(Boolean).join(', '), who: d.creators?.[0]?.description || [].concat(d.culture ?? [])[0] || 'Unknown maker', page: d.url, small: d.images.web.url, full: (d.images.print ?? d.images.web).url, spare: d.images.web.url, width: +(d.images.print ?? d.images.web).width, height: +(d.images.print ?? d.images.web).height, source: 'Cleveland Museum of Art', license: 'CC0', art: true}) : null),
  smithsonian: (r) => {
    const n = r.content?.descriptiveNonRepeating ?? {};
    const m = n.online_media?.media?.find((x) => x.type === 'Images' && x.usage?.access === 'CC0');
    if (!m) return null;
    const jpeg = m.resources?.find((x) => x.label === 'High-resolution JPEG');
    return shape({id: r.id, title: r.title, who: n.data_source, page: n.record_link ?? n.guid ?? m.guid, small: `${m.content}/640`, full: jpeg?.url ?? m.content, spare: m.content, width: jpeg?.width ?? m.width, height: jpeg?.height ?? m.height, source: 'Smithsonian', license: 'CC0', art: true});
  },
  // what the museum says of one work, and of the picture of it: two answers
  rijks: ({work, seen, file}) => {
    const url = file?.access_point?.[0]?.id;
    const free = seen?.subject_to?.some((x) => x.classified_as?.some((c) => /publicdomain/.test(c.id)));
    if (!url || !free) return null;
    const name = work.identified_by?.filter((x) => x.type === 'Name') ?? [];
    const maker = (p) => p?.carried_out_by?.[0]?.notation?.find((x) => x['@language'] === 'en')?.['@value'] ?? p?.part?.map(maker).find(Boolean);
    const at = (w) => url.replace('/full/max/', `/full/${w}/`);
    return shape({id: work.id.split('/').pop(), title: name[0]?.content ?? '', who: maker(work.produced_by) ?? 'Unknown maker', page: work.id, small: at('640,'), full: url, spare: at('1600,'), source: 'Rijksmuseum', license: 'public domain', art: true});
  },
  wellcome: (i) => {
    const at = i.locations?.find((l) => l.locationType?.id === 'iiif-image');
    if (!at || !usable(at.license?.id?.replace(/^cc-/, 'cc ').replace('cc 0', 'cc0'))) return null;
    const base = at.url.replace(/\/info\.json$/, '');
    return shape({id: i.id, title: i.source?.title ?? '', who: at.credit || 'Wellcome Collection', page: `https://wellcomecollection.org/works/${i.source?.id}`, small: `${base}/full/640,/0/default.jpg`, full: `${base}/full/max/0/default.jpg`, spare: `${base}/full/1600,/0/default.jpg`, source: 'Wellcome Collection', license: at.license.label.replace(/^.*\((.+)\)$/, '$1')});
  },
  space: (i) => {
    const d = i.data?.[0] ?? {};
    const at = (w) => i.links?.find((l) => l.href.includes(`~${w}.`))?.href;
    const small = at('medium') ?? at('small') ?? at('thumb');
    const full = at('orig') ?? at('large') ?? small;
    // somebody else's picture on NASA's pages keeps its own rights
    if (!small || /copyright|©|\(c\)|getty/i.test(`${d.description ?? ''} ${d.copyright ?? ''}`)) return null;
    return shape({id: d.nasa_id, title: d.title, who: d.photographer || d.secondary_creator || `NASA/${d.center}`, page: `https://images.nasa.gov/details/${encodeURIComponent(d.nasa_id)}`, small, full, spare: at('large') ?? small, source: 'NASA', license: 'public domain'});
  },
  commons: (p) => {
    const i = p.imageinfo?.[0];
    const m = i?.extmetadata ?? {};
    if (!i || !/\.(jpe?g|png)$/i.test(i.url) || !usable(m.LicenseShortName?.value)) return null;
    return shape({id: p.pageid, title: p.title.replace(/^File:|\.\w+$/g, ''), who: text(m.Artist?.value).slice(0, 80), page: i.descriptionurl, small: i.thumburl ?? i.url, full: i.url, width: i.width, height: i.height, source: 'Wikimedia Commons', license: m.LicenseShortName.value});
  },
  // a surface seen straight from above, evenly lit: something a flat film can stand on
  material: ([id, a]) => shape({id, title: `${a.name}: ${[...(a.categories ?? []), ...(a.tags ?? [])].join(', ')}`, who: Object.keys(a.authors ?? {}).join(', '), page: `https://polyhaven.com/a/${id}`, small: `https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/${id}/${id}_diff_1k.jpg`, full: `https://dl.polyhaven.org/file/ph-assets/Textures/jpg/4k/${id}/${id}_diff_4k.jpg`, spare: `https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/${id}/${id}_diff_2k.jpg`, width: a.max_resolution?.[0], height: a.max_resolution?.[1], source: 'Poly Haven', license: 'CC0'}),
  // the whole view from one spot, all the way round: flat pictures of one place are cut out of it (panorama.mjs)
  place: ([id, a]) => shape({id, title: `${id}: ${[...(a.categories ?? []), ...(a.tags ?? [])].join(', ')}`, who: Object.keys(a.authors ?? {}).join(', '), page: `https://polyhaven.com/a/${id}`, small: `https://cdn.polyhaven.com/asset_img/primary/${id}.png?height=400`, full: `https://dl.polyhaven.org/file/ph-assets/HDRIs/extra/Tonemapped%20JPG/${id}.jpg`, width: a.max_resolution?.[0], height: a.max_resolution?.[1], source: 'Poly Haven', license: 'CC0'}),
  web: (r) => (usable(r.license) && r.url ? shape({id: r.id, title: r.title, who: r.creator, page: r.foreign_landing_url, small: r.thumbnail ?? r.url, full: r.url, width: r.width, height: r.height, source: r.source ?? r.provider, license: `${r.license === 'cc0' || r.license === 'pdm' ? r.license.toUpperCase() : `CC ${r.license.toUpperCase()}`} ${r.license_version ?? ''}`.trim()}) : null),
};

/** Poly Haven has no search of its own: the list of everything, those with most of the words first. */
const haven = async (kind, query, n) => {
  const words = query.toLowerCase().split(/\s+/);
  const score = ([id, a]) => words.filter((w) => `${id} ${a.name} ${a.categories} ${a.tags} ${a.description ?? ''}`.toLowerCase().includes(w)).length;
  return Object.entries(await ask(`https://api.polyhaven.com/assets?t=${kind}`)).map((e) => [score(e), e]).filter(([s]) => s).sort((a, b) => b[0] - a[0] || b[1][1].download_count - a[1][1].download_count).slice(0, n).map(([, e]) => e);
};

const read = {
  art: async (query, n) => {
    const {objectIDs} = await ask(`https://collectionapi.metmuseum.org/public/collection/v1.1/search?${q({q: query, hasImages: 'true', limit: n * 2})}`);
    // a work that was taken down since the search is not a reason to stop
    const works = await Promise.all((objectIDs ?? []).slice(0, n * 2).map((id) => ask(`https://collectionapi.metmuseum.org/public/collection/v1/objects/${id}`).catch(() => ({}))));
    return works.map(pick.art);
  },
  cleveland: async (query, n) => (await ask(`https://openaccess-api.clevelandart.org/api/artworks/?${q({q: query, has_image: 1, limit: n})}&cc0`)).data.map(pick.cleveland),
  // the shared key answers some 30 searches an hour; a free one of your own answers a thousand
  smithsonian: async (query, n) => (await ask(`https://api.si.edu/openaccess/api/v1.0/search?${q({q: `${query} AND online_media_type:Images AND media_usage:CC0`, rows: n, api_key: process.env.SMITHSONIAN_API_KEY || 'DEMO_KEY'})}`)).response.rows.map(pick.smithsonian),
  rijks: async (query, n) => {
    const ld = {Accept: 'application/ld+json'};
    const works = [];
    // it searches one field at a time: the title, then what the work is about
    for (const field of ['title', 'description']) {
      if (works.length < n) works.push(...((await ask(`https://data.rijksmuseum.nl/search/collection?${q({[field]: query, imageAvailable: 'true'})}`, ld)).orderedItems ?? []).map((x) => x.id));
    }
    return Promise.all([...new Set(works)].slice(0, n).map(async (id) => {
      try {
        const work = await ask(id, ld);
        const seen = await ask(work.shows[0].id, ld);
        return pick.rijks({work, seen, file: await ask(seen.digitally_shown_by[0].id, ld)});
      } catch {
        return null;
      }
    }));
  },
  wellcome: async (query, n) => (await ask(`https://api.wellcomecollection.org/catalogue/v2/images?${q({query, 'locations.license': 'pdm,cc-0,cc-by', pageSize: Math.min(100, n)})}`)).results.map(pick.wellcome),
  space: async (query, n) => (await ask(`https://images-api.nasa.gov/search?${q({q: query, media_type: 'image', page_size: n})}`)).collection.items.map(pick.space),
  commons: async (query, n) => {
    const search = () => ask(`https://commons.wikimedia.org/w/api.php?${q({action: 'query', generator: 'search', gsrsearch: `filetype:bitmap ${query}`, gsrnamespace: 6, gsrlimit: Math.min(50, n * 2), prop: 'imageinfo', iiprop: 'url|size|extmetadata', iiurlwidth: 640, format: 'json'})}`);
    let d = await search();
    // its search is often too busy for a moment
    for (let i = 1; d.error && i < 4; i++) {
      await new Promise((go) => setTimeout(go, 3000 * i));
      d = await search();
    }
    if (d.error) throw new Error(`Wikimedia Commons: ${d.error.info}`);
    return Object.values(d.query?.pages ?? {}).sort((a, b) => a.index - b.index).map(pick.commons);
  },
  material: async (query, n) => (await haven('textures', query, n)).map(pick.material),
  place: async (query, n) => (await haven('hdris', query, n)).map(pick.place),
  web: async (query, n) => (await ask(`https://api.openverse.org/v1/images/?${q({q: query, license: 'cc0,pdm,by', size: 'large', page_size: Math.min(20, n)})}`)).results.map(pick.web),
};
export const PLACES = Object.keys(read);

/** Search one place and add what is new to photos/raw/search_<slug>.json. Returns the whole list. */
export const searchOpen = async ({raw, slug, place, query, limit = 24}) => {
  const found = (await read[place](query, limit)).filter(Boolean).slice(0, limit);
  return keep(raw, slug, found);
};
/** Adds what is new to a search, so that one sheet can compare several places. */
export const keep = (raw, slug, found) => {
  const file = path.join(raw, `search_${slug}.json`);
  const old = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : [];
  const all = [...old, ...found.filter((p) => !old.some((x) => x.id === p.id))];
  fs.writeFileSync(file, JSON.stringify(all, null, 1));
  return all;
};
