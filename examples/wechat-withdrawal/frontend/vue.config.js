module.exports = {
  devServer: {
    port: 8080,
    proxy: {
      '/api': { target: 'http://localhost:3001' },
      '/auth': { target: 'http://localhost:3001' }
    }
  }
};
