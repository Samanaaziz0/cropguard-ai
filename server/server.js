import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import connectDB from './config/db.js';
import { seedDemoData } from './seed.js';
import { resetDemo } from './controllers/fieldController.js';
import { sendSms, smsConfigured } from './services/smsService.js';
import fieldRoutes from './routes/fieldRoutes.js';
import alertRoutes from './routes/alertRoutes.js';
import authRoutes from './routes/authRoutes.js';

const app = express();

app.use(cors());
app.use(express.json());

// Liveness probe — also lets the frontend detect "backend available"
app.get('/api/health', (req, res) => {
  res.json({
    name: 'CropGuard AI API',
    status: 'running',
    smsMode: smsConfigured() ? 'twilio (real delivery)' : 'simulated (no credentials)',
  });
});

// Health check (kept for old clients)
app.get('/', (req, res) => {
  res.json({
    name: 'CropGuard AI API',
    status: 'running',
    smsMode: smsConfigured() ? 'twilio (real delivery)' : 'simulated (no credentials)',
    endpoints: [
      'POST /api/auth/signup   { farmerName, cnic, phoneNumber, password }',
      'POST /api/auth/login    { cnic, password }',
      'GET  /api/auth/me       (Bearer token)',
      'POST /api/fields        (Bearer token) — add a field to your account',
      'GET  /api/fields        (Bearer token) — YOUR fields only',
      'GET  /api/fields/:id/dashboard',
      'POST /api/fields/:id/regenerate       // reset field → "not damaged yet"',
      'POST /api/fields/:id/simulate-drought // live damage demo → alert + relief + SMS',
      'DELETE /api/fields/:id',
      'GET  /api/alerts        (Bearer token)',
      'PUT  /api/alerts/:id/read',
      'POST /api/demo/reset',
      'POST /api/test-sms { to }',
    ],
  });
});

// POST /api/test-sms — verify real SMS delivery once Twilio credentials are set
app.post('/api/test-sms', async (req, res) => {
  const { to } = req.body || {};
  if (!to || !/^\+?[0-9\s\-()]{7,15}$/.test(to)) {
    return res.status(400).json({ error: 'Provide "to" as a phone number, e.g. +923001234567' });
  }
  const result = await sendSms(
    to.startsWith('+') ? to : `+92${to.replace(/\D/g, '')}`,
    'CropGuard AI: Test message — your SMS gateway is working. / ٹیسٹ پیغام کامیاب۔'
  );
  res.json({ smsMode: smsConfigured() ? 'twilio' : 'simulated', ...result });
});

app.use('/api/auth', authRoutes);
app.use('/api/fields', fieldRoutes);
app.use('/api/alerts', alertRoutes);
app.post('/api/demo/reset', resetDemo);

// 404 fallback for unknown API routes
app.use((req, res) => res.status(404).json({ error: 'Not found' }));

const PORT = process.env.PORT || 5000;

const start = async () => {
  await connectDB();
  const seeded = await seedDemoData(false);
  if (seeded) console.log('Database was empty — seeded demo field (Near Lahore, Punjab)');
  app.listen(PORT, () => {
    console.log(`CropGuard AI API running → http://localhost:${PORT}`);
  });
};

start();
