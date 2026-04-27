/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
  });

  // Mock Payment Gateway Endpoint
  app.post('/api/transactions/create', (req, res) => {
    const { userId, productId, paymentMethod } = req.body;
    
    // Simulate payment creation
    const transactionId = `TRX-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
    
    res.json({
      success: true,
      transactionId,
      paymentUrl: paymentMethod === 'manual' ? null : `https://checkout.shdiagil.com/${transactionId}`,
      message: paymentMethod === 'manual' ? 'Silahkan hubungi admin via WhatsApp' : 'Silahkan selesaikan pembayaran',
    });
  });

  // Vite Middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
