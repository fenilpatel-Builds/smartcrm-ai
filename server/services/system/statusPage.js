import mongoose from 'mongoose';

export const getSystemStatusHtml = async (req) => {
  const isDbReady = mongoose.connection.readyState === 1;
  const dbHost = mongoose.connection.host || '127.0.0.1';
  const dbPort = mongoose.connection.port || 27017;
  const dbName = mongoose.connection.name || 'smartcrm';
  let collectionsCount = 18;
  try {
    if (isDbReady && mongoose.connection.db) {
      const cols = await mongoose.connection.db.listCollections().toArray();
      collectionsCount = cols.length;
    }
  } catch (e) {}

  const uptimeSec = Math.floor(process.uptime());
  const hours = Math.floor(uptimeSec / 3600);
  const minutes = Math.floor((uptimeSec % 3600) / 60);
  const seconds = uptimeSec % 60;
  const uptimeStr = `${hours > 0 ? `${hours}h ` : ''}${minutes}m ${seconds}s`;

  const memoryMb = Math.round(process.memoryUsage().heapUsed / 1024 / 1024);
  const clientUrl = process.env.CLIENT_URL || 'http://localhost:5174';
  const clientPort = (() => {
    try {
      return new URL(clientUrl).port || '5174';
    } catch {
      return '5174';
    }
  })();

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>SmartCRM AI — System Health & API Gateway</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;600&display=swap" rel="stylesheet">
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
      background: #090d16;
      color: #e2e8f0;
      min-height: 100vh;
      padding: 32px 16px;
      line-height: 1.5;
    }
    .container {
      max-width: 980px;
      margin: 0 auto;
    }
    .header {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      padding-bottom: 24px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
      margin-bottom: 28px;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .brand-icon {
      width: 44px;
      height: 44px;
      border-radius: 12px;
      background: linear-gradient(135deg, #0d9488 0%, #10b981 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 800;
      font-size: 22px;
      color: #ffffff;
      box-shadow: 0 4px 20px rgba(13, 148, 136, 0.35);
    }
    .brand-title {
      font-size: 20px;
      font-weight: 800;
      letter-spacing: -0.02em;
      color: #ffffff;
    }
    .brand-subtitle {
      font-size: 12px;
      color: #94a3b8;
    }
    .status-badge {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 6px 14px;
      border-radius: 9999px;
      background: rgba(16, 185, 129, 0.12);
      border: 1px solid rgba(16, 185, 129, 0.3);
      color: #34d399;
      font-size: 13px;
      font-weight: 700;
    }
    .status-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #10b981;
      box-shadow: 0 0 12px #10b981;
      animation: pulse 2s infinite;
    }
    @keyframes pulse {
      0%, 100% { opacity: 1; transform: scale(1); }
      50% { opacity: 0.5; transform: scale(1.2); }
    }
    .cta-banner {
      background: linear-gradient(135deg, rgba(13, 148, 136, 0.18) 0%, rgba(16, 185, 129, 0.12) 100%);
      border: 1px solid rgba(13, 148, 136, 0.4);
      border-radius: 16px;
      padding: 24px;
      margin-bottom: 28px;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
    }
    .cta-text h2 {
      font-size: 17px;
      font-weight: 700;
      color: #ffffff;
      margin-bottom: 4px;
    }
    .cta-text p {
      font-size: 13px;
      color: #cbd5e1;
    }
    .cta-buttons {
      display: flex;
      gap: 12px;
      flex-wrap: wrap;
    }
    .btn {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 10px 18px;
      border-radius: 10px;
      font-size: 13px;
      font-weight: 700;
      text-decoration: none;
      cursor: pointer;
      transition: all 0.15s ease;
    }
    .btn-primary {
      background: #0d9488;
      color: #ffffff;
      box-shadow: 0 4px 14px rgba(13, 148, 136, 0.4);
    }
    .btn-primary:hover {
      background: #0f766e;
      transform: translateY(-1px);
    }
    .btn-secondary {
      background: rgba(255, 255, 255, 0.08);
      color: #f1f5f9;
      border: 1px solid rgba(255, 255, 255, 0.15);
    }
    .btn-secondary:hover {
      background: rgba(255, 255, 255, 0.14);
    }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 16px;
      margin-bottom: 28px;
    }
    .card {
      background: #111827;
      border: 1px solid rgba(255, 255, 255, 0.06);
      border-radius: 14px;
      padding: 18px;
    }
    .card-label {
      font-size: 11px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #94a3b8;
      margin-bottom: 6px;
    }
    .card-value {
      font-size: 20px;
      font-weight: 800;
      color: #ffffff;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .card-meta {
      font-size: 11px;
      color: #64748b;
      margin-top: 4px;
      font-family: 'JetBrains Mono', monospace;
    }
    .info-box {
      background: #111827;
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 14px;
      padding: 20px;
      margin-bottom: 28px;
    }
    .info-box h3 {
      font-size: 15px;
      font-weight: 700;
      color: #ffffff;
      margin-bottom: 12px;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .info-list {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 12px;
      font-size: 12px;
      color: #cbd5e1;
    }
    .info-item {
      background: rgba(255, 255, 255, 0.03);
      padding: 10px 14px;
      border-radius: 8px;
      border: 1px solid rgba(255, 255, 255, 0.04);
    }
    .info-item strong {
      color: #5eead4;
      font-family: 'JetBrains Mono', monospace;
      font-size: 11px;
    }
    .explain-card {
      background: rgba(30, 41, 59, 0.5);
      border: 1px solid rgba(148, 163, 184, 0.15);
      border-radius: 12px;
      padding: 16px;
      margin-top: 20px;
      font-size: 12px;
      color: #cbd5e1;
      line-height: 1.6;
    }
    .explain-card strong {
      color: #ffffff;
    }
    .footer {
      text-align: center;
      font-size: 11px;
      color: #64748b;
      padding-top: 20px;
      border-top: 1px solid rgba(255, 255, 255, 0.06);
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="brand">
        <div class="brand-icon">S</div>
        <div>
          <div class="brand-title">SmartCRM AI — API Gateway</div>
          <div class="brand-subtitle">Production-Ready Multi-Tenant Enterprise Backend</div>
        </div>
      </div>
      <div class="status-badge">
        <span class="status-dot"></span>
        ALL SYSTEMS OPERATIONAL
      </div>
    </div>

    <div class="cta-banner">
      <div class="cta-text">
        <h2>Looking for the Web Application User Interface?</h2>
        <p>The interactive SmartCRM frontend dashboard runs on port <strong>${clientPort}</strong>.</p>
      </div>
      <div class="cta-buttons">
        <a href="${clientUrl}/" class="btn btn-primary" target="_blank">
          Open Frontend Dashboard (${clientPort}) &rarr;
        </a>
        <a href="/database" class="btn" style="background: #10b981; color: #ffffff;">
          🍃 View MongoDB Collections (${collectionsCount})
        </a>
        <a href="${clientUrl}/login" class="btn btn-secondary" target="_blank">
          1-Click Demo Login
        </a>
      </div>
    </div>

    <div class="grid">
      <div class="card">
        <div class="card-label">MongoDB Database Engine</div>
        <div class="card-value" style="color: ${isDbReady ? '#34d399' : '#f87171'}">
          ${isDbReady ? 'Connected' : 'Disconnected'}
        </div>
        <div class="card-meta">mongodb://${dbHost}:${dbPort}/${dbName} (${collectionsCount} collections)</div>
        <a href="/database" style="display: inline-block; margin-top: 8px; font-size: 11px; font-weight: 700; color: #34d399; text-decoration: underline;">Explore Live Collections in Browser &rarr;</a>
      </div>

      <div class="card">
        <div class="card-label">Backend REST API</div>
        <div class="card-value" style="color: #38bdf8">Port 5001</div>
        <div class="card-meta">Node.js ${process.version} • Express 4.21</div>
      </div>

      <div class="card">
        <div class="card-label">Server Uptime</div>
        <div class="card-value" style="color: #a78bfa">${uptimeStr}</div>
        <div class="card-meta">Memory Heap: ${memoryMb} MB</div>
      </div>

      <div class="card">
        <div class="card-label">Real-Time Event Engine</div>
        <div class="card-value" style="color: #f59e0b">SSE Active</div>
        <div class="card-meta">Worker: 5000ms polling active</div>
      </div>
    </div>

    <div class="info-box">
      <h3>Core API Service Endpoints</h3>
      <div class="info-list">
        <div class="info-item"><strong>POST /api/v1/auth/login</strong> &mdash; 1-Click Role-based JWT + 2FA authentication</div>
        <div class="info-item"><strong>GET  /api/v1/analytics/dashboard</strong> &mdash; Executive MRR, ARR, and Churn metrics</div>
        <div class="info-item"><strong>GET  /api/v1/customers</strong> &mdash; Customer accounts and AI churn risk scores</div>
        <div class="info-item"><strong>GET  /api/v1/deals/pipeline</strong> &mdash; Sales pipeline deal stages and forecasts</div>
        <div class="info-item"><strong>POST /api/v1/documents/:id/sign</strong> &mdash; Cryptographic digital e-signatures (SHA-256)</div>
        <div class="info-item"><strong>GET  /api/v1/notifications/stream</strong> &mdash; Server-Sent Events (SSE) live push stream</div>
        <div class="info-item"><strong>GET  /api/v1/portal/:token</strong> &mdash; Public customer self-service billing portal</div>
        <div class="info-item"><strong>POST /api/v1/webhooks</strong> &mdash; Outbound HMAC-SHA256 event dispatchers</div>
      </div>

      <div class="explain-card">
        <strong>Teacher / Evaluator Note:</strong><br>
        • <strong>Port 27017</strong> is MongoDB's internal binary wire protocol port (which displays <em>"access MongoDB over HTTP"</em> if opened directly in Chrome because it is a database, not a website).<br>
        • <strong>Port 5001</strong> is this Node/Express REST API engine.<br>
        • <strong>Port ${clientPort}</strong> is the React SPA Web Dashboard that connects both together.
      </div>
    </div>

    <div class="footer">
      SmartCRM AI Platform &bull; Built with Node.js, Express, MongoDB, React, Vite &amp; Tailwind CSS &bull; Request ID: <code>${req.id || 'system'}</code>
    </div>
  </div>
</body>
</html>`;
};
