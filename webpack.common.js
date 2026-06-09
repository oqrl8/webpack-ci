const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');

module.exports = {
  entry: './src/index.js',
  output: {
    path: path.resolve(__dirname, 'dist'),
    // Cache-busting: Use [contenthash] so clients only redownload modified files
    filename: '[name].[contenthash].js',
    chunkFilename: '[name].[contenthash].chunk.js',
    clean: true, // Automatically sweeps old build files before rewriting
    publicPath: '/',
  },
  module: {
    rules: [
      {
        test: /\.(js|jsx|ts|tsx)$/,
        exclude: /node_modules/,
        use: {
          loader: 'babel-loader',
        },
      },
      {
        test: /\.css$/,
        //(Extracts CSS for pipeline testing, minification, and artifact stashing)
        use: [MiniCssExtractPlugin.loader, 'css-loader'],
      },
      {
        test: /\.(png|svg|jpg|jpeg|gif)$/i,
        type: 'asset/resource',
      },
    ],
  },
  plugins: [
    new HtmlWebpackPlugin({ template: './src/index.html' }),
    new MiniCssExtractPlugin({ filename: '[name].[contenthash].css' }),
  ],
  optimization: {
    runtimeChunk: 'single', // Segregates Webpack runtime code into its own chunk to safeguard long-term caching
    splitChunks: {
      chunks: 'all', // Evaluates both synchronous and asynchronous bundles for optimal code splitting
      maxInitialRequests: Infinity,
      minSize: 20000, // Edge Case Mitigation: Prevents fragmentation from building dozens of inefficient asset chunks
      cacheGroups: {
        /**
         * @function name
         * @description Dynamically groups and splits individual node_modules packages into standalone chunks.
         * This ensures that updating one npm library does not invalidate the cache for other vendors.
         * @param {Object} module - The current module object evaluated by Webpack's compiler loop.
         * @returns {string} The customized chunk name mapped to the node_module namespace.
         */
        vendor: {
          test: /[\\/]node_modules[\\/]/,
          name(module) {
            const packageName = module.context.match(/[\\/]node_modules[\\/](.*?)([\\/]|$)/)[1];
            return `npm.${packageName.replace('@', '')}`;
          },
        },
      },
    },
  },
};