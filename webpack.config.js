const { merge } = require('webpack-merge');
const common = require('./webpack.common.js');
const TerserPlugin = require('terser-webpack-plugin');
const CssMinimizerPlugin = require('css-minimizer-webpack-plugin');

/**
 * @function module.exports
 * @description Root configuration factory that merges the core build settings with target environment overrides.
 * linking to <azure devops> (Receives the execution argv.mode environment variable driven by the pipeline task)
 * @param {Object} env - Webpack environment flags passed via the CLI flag (e.g., --env).
 * @param {Object} argv - Argument options vector containing execution criteria like 'mode'.
 * @returns {Object} A completely compiled Webpack configuration object tailored to Dev, Staging, or Prod targets.
 */
module.exports = (env, argv) => {
  const mode = argv.mode || 'development';

  const envConfigs = {
    development: {
      mode: 'development',
      devtool: 'eval-source-map', // Optimized for fast re-compilations during local UI iteration loops
      devServer: {
        port: 3000,
        hot: true, // Enables Hot Module Replacement (HMR) to preserve local state during adjustments
        historyApiFallback: true, // Routes 404s back to index.html to allow client-side routers to work
      },
    },
    staging: {
      mode: 'production',
      devtool: 'source-map', // Edge Case Mitigation: Retains map configurations so errors can be triaged in cloud logging tools
      optimization: {
        minimize: true,
        minimizer: [new TerserPlugin(), new CssMinimizerPlugin()],
      },
    },
    production: {
      mode: 'production',
      devtool: false, // Disables source maps entirely to protect proprietary code structures and accelerate pipeline speeds
      optimization: {
        minimize: true,
        minimizer: [
          new TerserPlugin({ 
            terserOptions: { 
              compress: { 
                drop_console: true // Edge Case Mitigation: Discards console logs to protect system metrics and save processing cycles
              } 
            } 
          }),
          new CssMinimizerPlugin(),
        ],
      },
    },
  };

  return merge(common, envConfigs[mode]);
};