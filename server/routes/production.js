const express = require('express');
const path = require('path');

module.exports = (app) => {
  if ('production' === process.env.NODE_ENV) {
    const clientPath = path.resolve(__dirname, '../../client/dist');
    app.use(express.static(clientPath));

    app.get('/{*splat}', (req, res) => {
      res.sendFile(path.join(clientPath, 'index.html'));
    });
    console.log('--- Production Mode: Frontend Serving Enabled ---');
  }
};
