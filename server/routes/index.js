import express from 'express';
import mongoose from 'mongoose';
import authRoutes from './authRoutes.js';
import organizationRoutes from './organizationRoutes.js';
import customerRoutes from './customerRoutes.js';
import leadRoutes from './leadRoutes.js';
import companyRoutes from './companyRoutes.js';
import contactRoutes from './contactRoutes.js';
import dealRoutes from './dealRoutes.js';
import calendarRoutes from './calendarRoutes.js';
import ticketRoutes from './ticketRoutes.js';
import documentRoutes from './documentRoutes.js';
import automationRoutes from './automationRoutes.js';
import planRoutes from './planRoutes.js';
import subscriptionRoutes from './subscriptionRoutes.js';
import paymentRoutes from './paymentRoutes.js';
import invoiceRoutes from './invoiceRoutes.js';
import interactionRoutes from './interactionRoutes.js';
import taskRoutes from './taskRoutes.js';
import analyticsRoutes from './analyticsRoutes.js';
import insightRoutes from './insightRoutes.js';
import notificationRoutes from './notificationRoutes.js';
import communicationRoutes from './communicationRoutes.js';
import jobRoutes from './jobRoutes.js';
import dataRoutes from './dataRoutes.js';
import portalRoutes from './portalRoutes.js';
import webhookRoutes from './webhookRoutes.js';
import { getSystemStatusHtml } from '../services/system/statusPage.js';
import { getDbExplorerHtml, getDbExplorerScript } from '../services/system/dbExplorerPage.js';

const router = express.Router();

router.get('/database', async (req, res) => {
  const html = await getDbExplorerHtml();
  return res.type('html').send(html);
});

router.get('/database/explorer.js', (req, res) => {
  return res.type('application/javascript').send(getDbExplorerScript());
});

router.get('/database/raw/:collection', async (req, res) => {
  try {
    const colName = req.params.collection;
    const db = mongoose.connection.db;
    if (!db) return res.status(503).json({ success: false, message: 'Database not connected' });
    const docs = await db.collection(colName).find({}).limit(50).toArray();
    return res.json({ success: true, count: docs.length, documents: docs });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/', async (req, res) => {
  if (req.accepts('html') && !req.xhr && !req.query.json) {
    const html = await getSystemStatusHtml(req);
    return res.type('html').send(html);
  }
  res.json({
    message: 'SmartCRM API v1 Gateway',
    documentation: '/api/v1/health',
    status: 'healthy',
    version: '1.0.0',
  });
});

router.get('/health', async (req, res) => {
  if (req.accepts('html') && !req.xhr && !req.query.json) {
    const html = await getSystemStatusHtml(req);
    return res.type('html').send(html);
  }
  res.json({
    status: 'healthy',
    uptime: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
    service: 'SmartCRM API',
    version: '1.0.0',
    requestId: req.id,
  });
});

router.get('/ready', (req, res) => {
  const isDbReady = mongoose.connection.readyState === 1;
  if (!isDbReady) {
    return res.status(503).json({
      status: 'unready',
      database: 'disconnected',
      timestamp: new Date().toISOString(),
      requestId: req.id,
    });
  }
  return res.json({
    status: 'ready',
    database: 'connected',
    uptime: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    requestId: req.id,
  });
});

router.use('/auth', authRoutes);
router.use('/organizations', organizationRoutes);
router.use('/customers', customerRoutes);
router.use('/leads', leadRoutes);
router.use('/companies', companyRoutes);
router.use('/contacts', contactRoutes);
router.use('/deals', dealRoutes);
router.use('/calendar', calendarRoutes);
router.use('/tickets', ticketRoutes);
router.use('/documents', documentRoutes);
router.use('/automations', automationRoutes);
router.use('/plans', planRoutes);
router.use('/subscriptions', subscriptionRoutes);
router.use('/payments', paymentRoutes);
router.use('/invoices', invoiceRoutes);
router.use('/interactions', interactionRoutes);
router.use('/tasks', taskRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/insights', insightRoutes);
router.use('/notifications', notificationRoutes);
router.use('/communications', communicationRoutes);
router.use('/jobs', jobRoutes);
router.use('/data', dataRoutes);
router.use('/portal', portalRoutes);
router.use('/webhooks', webhookRoutes);

export default router;
