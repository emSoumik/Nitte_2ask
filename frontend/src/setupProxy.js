const { createProxyMiddleware } = require('http-proxy-middleware');

const API_PATHS = [
  '/auth',
  '/user',
  '/dashboard',
  '/documents',
  '/finance',
  '/invoices',
  '/audit',
  '/verification',
  '/cfo',
  '/generated',
  '/health',
];

module.exports = function setupProxy(app) {
  app.use(
    API_PATHS,
    createProxyMiddleware({
      target: process.env.REACT_APP_PROXY_TARGET || 'http://127.0.0.1:8000',
      changeOrigin: true,
    })
  );
};
