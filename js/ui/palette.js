// The marker colours every sticker is drawn with.
export const INK = '#23305a';
export const WHITE = '#fffefb';
export const C = { cream: '#fbe8c6', orange: '#f6b26b', brown: '#c8976a', cocoa: '#a5795a', grey: '#c6ccd6', slate: '#8f9bb0', dark: '#4d5673', pink: '#f9c3cb', rose: '#f29aa8',
  green: '#a9d59a', leaf: '#7fbf7a', yellow: '#fbdc74', blue: '#a8d3f0', sky: '#6fb1e4', red: '#ee7c6d', lilac: '#cdb9ea', sand: '#e6cda4' };

// Whether two colours are different enough that one shows up on the other.
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
export const apart = (a, b) => Math.hypot(...rgb(a).map((v, i) => v - rgb(b)[i])) > 82;
