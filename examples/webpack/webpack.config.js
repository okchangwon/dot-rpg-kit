import path from 'node:path';
export default {
  mode: 'production', entry: './main.js', output: { path: path.resolve('public'), filename: 'main.js' }, performance: { hints: false },
  module: { rules: [{ test: /slim[\\/]kit\.min\.js$/, use: 'dot-rpg-kit/webpack' }] },
  devServer: { static: 'public' }
};
