import mongoose from 'mongoose';

const escapeHtml = (str) =>
  String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export const getDbExplorerHtml = async () => {
  const isDbReady = mongoose.connection.readyState === 1;
  const db = mongoose.connection.db;
  const collections = [];
  let totalDocs = 0;

  if (isDbReady && db) {
    const list = await db.listCollections().toArray();
    for (const col of list) {
      if (!col.name.startsWith('system.')) {
        const count = await db.collection(col.name).countDocuments();
        collections.push({ name: col.name, count });
        totalDocs += count;
      }
    }
    collections.sort((a, b) => b.count - a.count);
  }

  const initialCol = collections.find((c) => c.name === 'customers') || collections[0] || { name: 'customers', count: 0 };
  let initialDocs = [];
  if (isDbReady && db && initialCol.name) {
    try {
      initialDocs = await db.collection(initialCol.name).find({}).limit(20).toArray();
    } catch (e) {}
  }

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
  <title>SmartCRM — MongoDB Database Explorer (smartcrm)</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet">
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
      background: #090d16;
      color: #e2e8f0;
      min-height: 100vh;
      display: flex;
      flex-direction: column;
    }
    header {
      background: #0f172a;
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
      padding: 14px 24px;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .brand-icon {
      width: 38px;
      height: 38px;
      border-radius: 10px;
      background: linear-gradient(135deg, #10b981 0%, #059669 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 20px;
      font-weight: 800;
      color: #ffffff;
      box-shadow: 0 2px 10px rgba(16, 185, 129, 0.4);
    }
    .brand-info h1 {
      font-size: 17px;
      font-weight: 800;
      color: #ffffff;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .brand-info p {
      font-size: 11px;
      color: #94a3b8;
      font-family: 'JetBrains Mono', monospace;
    }
    .nav-actions {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .btn {
      padding: 8px 14px;
      border-radius: 8px;
      font-size: 12px;
      font-weight: 700;
      text-decoration: none;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      transition: all 0.15s ease;
    }
    .btn-teal {
      background: #0d9488;
      color: #ffffff;
    }
    .btn-teal:hover {
      background: #0f766e;
    }
    .btn-ghost {
      background: rgba(255, 255, 255, 0.06);
      color: #cbd5e1;
      border: 1px solid rgba(255, 255, 255, 0.1);
    }
    .btn-ghost:hover {
      background: rgba(255, 255, 255, 0.12);
    }
    .main-layout {
      display: flex;
      flex: 1;
      height: calc(100vh - 67px);
      overflow: hidden;
    }
    .sidebar {
      width: 290px;
      background: #0d121f;
      border-right: 1px solid rgba(255, 255, 255, 0.06);
      display: flex;
      flex-direction: column;
      flex-shrink: 0;
    }
    .sidebar-header {
      padding: 14px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.06);
    }
    .sidebar-header input {
      width: 100%;
      background: #111827;
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 8px;
      padding: 8px 12px;
      font-size: 12px;
      color: #ffffff;
      outline: none;
    }
    .sidebar-header input:focus {
      border-color: #10b981;
    }
    .collections-list {
      flex: 1;
      overflow-y: auto;
      padding: 8px;
    }
    .col-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 8px 12px;
      border-radius: 8px;
      font-size: 13px;
      font-weight: 600;
      color: #cbd5e1;
      cursor: pointer;
      margin-bottom: 2px;
      transition: all 0.15s ease;
      user-select: none;
    }
    .col-item:hover {
      background: rgba(255, 255, 255, 0.05);
      color: #ffffff;
    }
    .col-item.active {
      background: rgba(16, 185, 129, 0.15);
      color: #34d399;
      border: 1px solid rgba(16, 185, 129, 0.3);
    }
    .badge {
      font-size: 11px;
      font-weight: 700;
      padding: 2px 7px;
      border-radius: 9999px;
      background: rgba(255, 255, 255, 0.08);
      color: #94a3b8;
      font-family: 'JetBrains Mono', monospace;
    }
    .col-item.active .badge {
      background: rgba(16, 185, 129, 0.25);
      color: #6ee7b7;
    }
    .content-area {
      flex: 1;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      background: #090d16;
    }
    .content-header {
      padding: 16px 24px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.06);
      display: flex;
      align-items: center;
      justify-content: space-between;
      background: #0d121f;
    }
    .content-header h2 {
      font-size: 16px;
      font-weight: 800;
      color: #ffffff;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .content-header .meta {
      font-size: 12px;
      color: #94a3b8;
    }
    .docs-container {
      flex: 1;
      overflow-y: auto;
      padding: 20px 24px;
      display: flex;
      flex-direction: column;
      gap: 14px;
    }
    .doc-card {
      background: #111827;
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 4px 14px rgba(0, 0, 0, 0.25);
    }
    .doc-header {
      padding: 10px 16px;
      background: rgba(255, 255, 255, 0.02);
      border-bottom: 1px solid rgba(255, 255, 255, 0.06);
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 11px;
      font-family: 'JetBrains Mono', monospace;
      color: #94a3b8;
    }
    .doc-id {
      color: #a78bfa;
      font-weight: 700;
    }
    .doc-body {
      padding: 14px 16px;
      font-family: 'JetBrains Mono', monospace;
      font-size: 12px;
      line-height: 1.6;
      white-space: pre-wrap;
      word-break: break-all;
      color: #cbd5e1;
      max-height: 380px;
      overflow-y: auto;
    }
    .loading-state {
      padding: 40px;
      text-align: center;
      color: #94a3b8;
      font-size: 13px;
    }
    /* JSON Syntax Highlighting */
    .json-key { color: #38bdf8; font-weight: 600; }
    .json-str { color: #34d399; }
    .json-num { color: #fbbf24; }
    .json-bool { color: #f472b6; }
    .json-null { color: #94a3b8; }
  </style>
</head>
<body>
  <header>
    <div class="brand">
      <div class="brand-icon">🍃</div>
      <div class="brand-info">
        <h1>MongoDB Database Explorer &bull; <span style="color: #34d399">smartcrm</span></h1>
        <p>mongodb://127.0.0.1:27017/smartcrm &bull; ${collections.length} Collections &bull; ${totalDocs} Documents</p>
      </div>
    </div>
    <div class="nav-actions">
      <a href="${clientUrl}/" class="btn btn-teal" target="_blank">
        &larr; Open SmartCRM Web Dashboard (${clientPort})
      </a>
      <a href="/api/v1/health" class="btn btn-ghost">
        API Gateway Health
      </a>
    </div>
  </header>

  <div class="main-layout">
    <div class="sidebar">
      <div class="sidebar-header">
        <input type="text" id="colSearch" placeholder="Search collections...">
      </div>
      <div class="collections-list" id="colsList">
        ${collections
          .map(
            (c) => `
          <div class="col-item ${c.name === initialCol.name ? 'active' : ''}" data-collection="${escapeHtml(c.name)}" data-count="${c.count}">
            <span class="col-name">${escapeHtml(c.name)}</span>
            <span class="badge">${c.count}</span>
          </div>`
          )
          .join('')}
      </div>
    </div>

    <div class="content-area">
      <div class="content-header">
        <div>
          <h2 id="activeColTitle">Collection: ${escapeHtml(initialCol.name)}</h2>
          <div class="meta" id="activeColMeta">${initialCol.count} document(s) stored in MongoDB</div>
        </div>
        <button type="button" class="btn btn-ghost" id="copyJsonBtn">
          Copy Raw JSON
        </button>
      </div>

      <div class="docs-container" id="docsContainer">
        ${
          initialDocs.length === 0
            ? '<div class="loading-state">No documents in this collection yet.</div>'
            : initialDocs
                .map(
                  (doc, i) => `
            <div class="doc-card">
              <div class="doc-header">
                <div>Document #${i + 1} &bull; <span class="doc-id">_id: ${escapeHtml(doc._id)}</span></div>
                <div>${doc.createdAt ? new Date(doc.createdAt).toLocaleString() : ''}</div>
              </div>
              <div class="doc-body">${escapeHtml(JSON.stringify(doc, null, 2))}</div>
            </div>`
                )
                .join('')
        }
      </div>
    </div>
  </div>

  <script src="/database/explorer.js" defer></script>
</body>
</html>`;
};

export const getDbExplorerScript = () => `
(function () {
  let currentCollection = 'customers';
  let currentDocsCache = [];

  const activeItem = document.querySelector('.col-item.active');
  if (activeItem && activeItem.dataset.collection) {
    currentCollection = activeItem.dataset.collection;
  }

  function formatJson(obj) {
    const json = JSON.stringify(obj, null, 2);
    return json
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/("(\\\\u[a-zA-Z0-9]{4}|\\\\[^u]|[^\\\\"])*"(\\s*:)?|\\b(true|false|null)\\b|-?\\d+(?:\\.\\d*)?(?:[eE][+\\-]?\\d+)?)/g, function (match) {
        let cls = 'json-num';
        if (/^"/.test(match)) {
          cls = /:$/.test(match) ? 'json-key' : 'json-str';
        } else if (/true|false/.test(match)) {
          cls = 'json-bool';
        } else if (/null/.test(match)) {
          cls = 'json-null';
        }
        return '<span class="' + cls + '">' + match + '</span>';
      });
  }

  function renderDocs(docs) {
    const container = document.getElementById('docsContainer');
    if (!container) return;
    currentDocsCache = Array.isArray(docs) ? docs : [];

    if (currentDocsCache.length === 0) {
      container.innerHTML = '<div class="loading-state">No documents in this collection.</div>';
      return;
    }

    container.innerHTML = currentDocsCache.map(function (doc, idx) {
      const created = doc.createdAt ? new Date(doc.createdAt).toLocaleString() : '';
      return '<div class="doc-card">' +
        '<div class="doc-header">' +
          '<div>Document #' + (idx + 1) + ' &bull; <span class="doc-id">_id: ' + String(doc._id || '') + '</span></div>' +
          '<div>' + created + '</div>' +
        '</div>' +
        '<div class="doc-body">' + formatJson(doc) + '</div>' +
      '</div>';
    }).join('');
  }

  async function selectCollection(name, count, el) {
    document.querySelectorAll('.col-item').forEach(function (item) {
      item.classList.remove('active');
    });
    if (el) el.classList.add('active');

    currentCollection = name;
    const titleEl = document.getElementById('activeColTitle');
    const metaEl = document.getElementById('activeColMeta');
    const container = document.getElementById('docsContainer');

    if (titleEl) titleEl.innerText = 'Collection: ' + name;
    if (metaEl) metaEl.innerText = count + ' document(s) stored in MongoDB';
    if (container) container.innerHTML = '<div class="loading-state">Fetching documents from MongoDB...</div>';

    try {
      const res = await fetch('/api/v1/database/raw/' + encodeURIComponent(name));
      const data = await res.json();
      renderDocs(data.documents || []);
    } catch (err) {
      if (container) {
        container.innerHTML = '<div class="loading-state" style="color: #f87171">Failed to load documents: ' + err.message + '</div>';
      }
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    const colsList = document.getElementById('colsList');
    if (colsList) {
      colsList.addEventListener('click', function (e) {
        const item = e.target.closest('.col-item');
        if (!item) return;
        selectCollection(item.dataset.collection, item.dataset.count, item);
      });
    }

    const searchInput = document.getElementById('colSearch');
    if (searchInput) {
      searchInput.addEventListener('input', function () {
        const q = searchInput.value.toLowerCase();
        document.querySelectorAll('.col-item').forEach(function (item) {
          const nameEl = item.querySelector('.col-name');
          const name = nameEl ? nameEl.innerText.toLowerCase() : '';
          item.style.display = name.includes(q) ? 'flex' : 'none';
        });
      });
    }

    const copyBtn = document.getElementById('copyJsonBtn');
    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        const text = JSON.stringify(currentDocsCache, null, 2);
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text);
        }
        const prev = copyBtn.innerText;
        copyBtn.innerText = 'Copied ' + currentDocsCache.length + ' docs!';
        setTimeout(function () {
          copyBtn.innerText = prev;
        }, 2000);
      });
    }

    // Load syntax-highlighted view for the initial active collection cleanly
    if (activeItem) {
      selectCollection(activeItem.dataset.collection, activeItem.dataset.count, activeItem);
    }
  });
})();
`;
