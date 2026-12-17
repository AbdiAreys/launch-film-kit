// webpack's require.context, which Remotion's bundler provides
declare const require: {
  context: (dir: string, deep: boolean, match: RegExp) => {keys: () => string[]; (key: string): {default: unknown}};
};
