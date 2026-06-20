/**
 * TACTHUB - BACKEND
 * Server principal
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(cors());
app.use(express.json());

// Simple route for testing
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'TactHub API está funcionando!' });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 TactHub Backend rodando na porta ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
});
