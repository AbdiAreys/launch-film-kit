// Shared page work: URLs are limited to http, https and file; waiting for load, network idle and fonts; screenshots.
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export const withTimeout = (promise, ms, message) =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(message)), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });

/** Only user supplied http, https and file URLs are opened. Returns the normalised URL string. */
export const checkUrl = (raw) => {
  let url;
  try {
    url = new URL(String(raw ?? '').trim());
  } catch {
    throw new Error(`"${raw ?? ''}" is not a URL. Give an http, https or file URL.`);
  }
  if (!['http:', 'https:', 'file:'].includes(url.protocol)) {
    throw new Error(`Only http, https and file URLs can be opened (got ${url.protocol}).`);
  }
  return url.href;
};

/** Watches network requests on a page so `waitIdle` can wait for a quiet spell. */
export const trackNetwork = (page) => {
  const inflight = new Set();
  let last = Date.now();
  const offs = [
    page.on('Network.requestWillBeSent', (p) => {
      inflight.add(p.requestId);
      last = Date.now();
    }),
    page.on('Network.loadingFinished', (p) => {
      inflight.delete(p.requestId);
      last = Date.now();
    }),
    page.on('Network.loadingFailed', (p) => {
      inflight.delete(p.requestId);
      last = Date.now();
    }),
  ];
  return {
    waitIdle: async (idleMs = 500, timeout = 20000) => {
      const end = Date.now() + timeout;
      while (Date.now() < end) {
        if (!inflight.size && Date.now() - last >= idleMs) return true;
        await delay(50);
      }
      return false;
    },
    stop: () => offs.forEach((off) => off()),
  };
};

/** Loads the page, waits for load, network idle and document fonts. */
export const navigate = async (page, rawUrl, {idleMs = 500, timeout = 30000} = {}) => {
  const url = checkUrl(rawUrl);
  const net = trackNetwork(page);
  try {
    const loaded = page.waitFor('Page.loadEventFired', timeout, `The page did not finish loading within ${Math.round(timeout / 1000)} s.`);
    const result = await page.send('Page.navigate', {url});
    if (result.errorText) throw new Error(`Could not open the page: ${result.errorText}`);
    await loaded;
    await net.waitIdle(idleMs, timeout);
    await withTimeout(
      page.evaluate('document.fonts && document.fonts.ready ? document.fonts.ready.then(() => true) : true', {awaitPromise: true}),
      Math.min(timeout, 15000),
      'Fonts took too long to load.',
    ).catch(() => false);
    await net.waitIdle(Math.min(idleMs, 200), 5000);
    return url;
  } finally {
    net.stop();
  }
};

/** A PNG buffer of the viewport, or of a clip, or of the whole page. */
export const screenshot = async (page, {clip, fullPage = false, format = 'png'} = {}) => {
  const params = {format, fromSurface: true};
  if (fullPage) {
    const metrics = await page.send('Page.getLayoutMetrics');
    const size = metrics.cssContentSize || metrics.contentSize;
    params.captureBeyondViewport = true;
    params.clip = {x: 0, y: 0, width: Math.max(1, Math.ceil(size.width)), height: Math.max(1, Math.ceil(size.height)), scale: 1};
  } else if (clip) {
    params.captureBeyondViewport = true;
    params.clip = {x: clip.x, y: clip.y, width: clip.width, height: clip.height, scale: 1};
  }
  const {data} = await page.send('Page.captureScreenshot', params, 120000);
  return Buffer.from(data, 'base64');
};

export const isFileUrl = (url) => /^file:/i.test(url);

/** Parses "x,y,w,h" into numbers, with a plain message when it is not four non-negative whole numbers. */
export const parseCrop = (raw) => {
  if (!raw) return null;
  const parts = String(raw).split(',').map((x) => Number(x.trim()));
  if (parts.length !== 4 || parts.some((n) => !Number.isFinite(n)) || parts[0] < 0 || parts[1] < 0 || parts[2] <= 0 || parts[3] <= 0) {
    throw new Error(`--crop needs four numbers: x,y,w,h (for example 0,0,1920,1080). Got "${raw}".`);
  }
  return {x: parts[0], y: parts[1], w: parts[2], h: parts[3]};
};
