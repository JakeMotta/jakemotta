// `yarn dev`: starts Create React App's dev server on webpack-dev-server 5.
//
// react-scripts 5 was written for webpack-dev-server 4, which has known
// vulnerabilities and no fixed release, so package.json's `resolutions` move it
// to 5. Version 5 renamed three of the options react-scripts passes. This
// rewrites those three, puts back the `close` method the start script stops the
// server with, then runs that script. Nothing here is part of the built site.

const configPath = require.resolve('react-scripts/config/webpackDevServer.config.js');
const createConfig = require(configPath);

require.cache[configPath].exports = (...args) => {
    const { https, onBeforeSetupMiddleware, onAfterSetupMiddleware, ...config } = createConfig(...args);

    if (https) config.server = https === true ? 'https' : { type: 'https', options: https };

    config.setupMiddlewares = (middlewares, devServer) => {
        onBeforeSetupMiddleware(devServer);
        // Last in the list, so it runs once the built files have had their turn.
        const after = [];
        onAfterSetupMiddleware({ app: { use: (middleware) => after.push(middleware) } });
        return [...middlewares, ...after];
    };

    return config;
};

const WebpackDevServer = require('webpack-dev-server');
WebpackDevServer.prototype.close = function (done = () => {}) {
    this.stopCallback(done);
};

require('react-scripts/scripts/start');
