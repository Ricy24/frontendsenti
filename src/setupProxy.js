const { createProxyMiddleware } = require('http-proxy-middleware');

module.exports = function(app) {
  app.use(
    '/therapy',
    createProxyMiddleware({
      target: 'http://127.0.0.1:8001', // Puerto donde corre FastAPI
      changeOrigin: true,
      pathRewrite: {
        '^/therapy': '', // Elimina el prefijo /therapy
      },
    })
  );
};