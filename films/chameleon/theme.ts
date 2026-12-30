export const W = 1920;
export const H = 1080;
/** The grounds are the walls of the photographs. */
export const C = {orange: '#FA5F00', yellow: '#FBCB05', blue: '#0B3BD9', pink: '#F03A74', cream: '#FFF4E0', crimson: '#D3122F', lemon: '#FFD91C', ink: '#0F0D12'} as const;
export const SHADE = {orange: '#A83A00', yellow: '#C99400', blue: '#061F86', pink: '#A8184A'} as const;
export const PICTURES = ['hero', 'hero-blue', 'hero-yellow', 'tongue', 'animal', 'animal-blue', 'animal-yellow', 'bark', 'lyon'] as const;
/** Where a photograph is, for the acting ones. */
export const pic = (name: (typeof PICTURES)[number]) => `chameleon/photos/${name}.webp`;
