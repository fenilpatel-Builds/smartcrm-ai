# SmartCRM AI — Minor Project Technical Report & Submission Guide

**Project Title:** SmartCRM AI — AI-Powered Multi-Tenant Customer Relationship & Subscription Management Platform  
**Repository:** `https://github.com/fenilpatel-Builds/smartcrm-ai.git`  
**Technology Architecture:** MERN Stack (MongoDB, Express.js, React.js, Node.js) + Tailwind CSS + Recharts + AI Intelligence Engine

---

## 1. Abstract & Problem Statement

### Problem Statement
Small and medium-sized SaaS businesses, digital agencies, and IT service providers typically fragment their customer operations across disconnected spreadsheets, standalone CRM tools, manual invoicing utilities, and separate ticketing systems. As a result:
- Recurring revenue metrics (**MRR / ARR**) become inaccurate when mixing monthly, quarterly, semi-annual, and annual contracts.
- Customer churn signals (overdue invoices, declining engagement, unresolved urgent tickets) go unnoticed until cancellation occurs.
- Multi-team access often lacks strict tenant isolation, role-based access control (RBAC), and verifiable compliance audit trails.

### Proposed Solution
**SmartCRM AI** unifies customer lifecycle tracking, visual sales pipelines, normalized subscription billing, automated invoicing, encrypted document e-signatures, support ticketing, and AI-driven retention intelligence into a single multi-tenant SaaS platform.

---

## 2. Programming Languages, Frameworks, Libraries & Tools Used

Every language, package, and tool listed below is directly verified in the project source code (`package.json`, `server/package.json`, `client/package.json`, `client/src`, and `server/`).

### A. Programming & Markup Languages
| Language | Where Used | Purpose |
| :--- | :--- | :--- |
| **JavaScript (ES2022+ / ES Modules)** | `server/**/*.js`, `client/src/**/*.js` | Primary backend and utility logic (`"type": "module"`) |
| **JSX (JavaScript XML)** | `client/src/**/*.jsx` (40 components/pages) | Declarative React UI components and dashboard views |
| **HTML5** | `client/index.html`, `server/services/system/*.js` | SPA entry shell, email templates, API Gateway & DB Explorer views |
| **CSS3 (with Tailwind CSS)** | `client/src/index.css`, utility classes | Responsive grid layouts, dark/light themes, SaaS UI tokens |
| **JSON** | `package.json`, `server/package.json`, REST payloads | Configuration, API request/response payloads, schema definitions |

### B. Frontend Stack (`client/`)
| Technology / Package | Version | Role |
| :--- | :--- | :--- |
| **React** (`react`, `react-dom`) | `^18.3.1` | Component-based single-page application (SPA) UI library |
| **Vite** (`vite`, `@vitejs/plugin-react`) | `^6.0.7` | Fast ES-module bundler and development server |
| **Tailwind CSS** (`tailwindcss`, `autoprefixer`, `postcss`) | `^3.4.17` | Utility-first styling framework with dark mode support |
| **React Router DOM** (`react-router-dom`) | `^6.28.1` | Client-side routing, protected auth gates & public portal routes |
| **TanStack React Query** (`@tanstack/react-query`) | `^5.64.2` | Server state management and caching |
| **Axios** (`axios`) | `^1.7.9` | HTTP client with JWT bearer interceptors and error handling |
| **Recharts** (`recharts`) | `^2.15.0` | Interactive SVG Area, Bar, and Donut/Pie revenue charts |
| **Lucide React** (`lucide-react`) | `^0.473.0` | Crisp icon system across navigation, badges, and actions |
| **React Hook Form** (`react-hook-form`) | `^7.54.2` | Performant form validation and submission state |
| **Zod** (`zod`) | `^3.24.1` | Schema-based client & server input validation |
| **Sonner** (`sonner`) | `^1.7.2` | Non-blocking toast alerts and live SSE notification popups |
| **clsx & tailwind-merge** | `^2.1.1` / `^2.6.0` | Conditional CSS class composition without style conflicts |

### C. Backend & Database Stack (`server/`)
| Technology / Package | Version | Role |
| :--- | :--- | :--- |
| **Node.js** | v20+ / v24+ | Server-side JavaScript runtime with built-in `node:test` runner & `crypto` module |
| **Express.js** (`express`) | `^4.21.2` | MVC REST API framework, middleware pipeline & SSE streaming |
| **MongoDB & Mongoose** (`mongoose`) | `^8.9.5` | NoSQL document database (MongoDB 7.0) and ODM schema modeling |
| **bcryptjs** (`bcryptjs`) | `^2.4.3` | Salted cryptographic password hashing |
| **JSON Web Token** (`jsonwebtoken`) | `^9.0.2` | Stateless access & refresh token authentication |
| **Helmet** (`helmet`) | `^8.0.0` | Security HTTP headers and strict Content Security Policy (CSP) |
| **CORS** (`cors`) | `^2.8.5` | Cross-Origin Resource Sharing policy enforcement |
| **Express Rate Limit** (`express-rate-limit`) | `^7.5.0` | Brute-force and DDoS request throttling |
| **Multer** (`multer`) | `^2.5.0` | Multipart file upload ingestion for encrypted Document Vault |
| **PDFKit** (`pdfkit`) | `^0.16.0` | Server-side PDF invoice document generation |
| **Nodemailer** (`nodemailer`) | `^10.6.1` | Transactional SMTP email delivery with template rendering |
| **Node-Cron** (`node-cron`) | `^3.0.3` | Scheduled recurring automation and SLA checks |
| **Razorpay SDK** (`razorpay`) | `^2.9.8` | Multi-provider payment gateway order & signature integration |
| **Morgan & Dotenv** (`morgan`, `dotenv`) | `^1.10.0` / `^16.4.7` | HTTP request logging and environment configuration |
| **MongoDB Memory Server** (`mongodb-memory-server`) | `^10.1.3` | Isolated in-memory MongoDB testing engine |

### D. AI & Security Protocols Used
- **AI Intelligence Engine**: Configurable Google Gemini / OpenAI adapter paired with a **deterministic local heuristic fallback engine** for zero-downtime churn risk scoring (0–100), upsell detection, 360° customer summaries, and natural-language SQL/NoSQL metric queries.
- **Cryptography & Standards**:
  - **AES-256-GCM**: Document Vault file-at-rest encryption.
  - **HMAC-SHA256**: Cryptographic e-signature audit digests, outbound webhook signatures (`X-SmartCRM-Signature`), and payment verification.
  - **RFC 6238 TOTP**: Built-in Two-Factor Authentication compatible with Google Authenticator / Authy.
  - **Server-Sent Events (SSE)**: Persistent real-time push notifications (`GET /api/v1/notifications/stream`).

---

## 3. System Architecture Overview

```text
┌─────────────────────────────────────────────────────────────────────────┐
│                       React 18 + Vite SPA (Port 5174)                   │
│  Tailwind CSS  │  Recharts  │  Axios + JWT  │  SSE Live Alerts  │ Portal │
└───────────────────────────────────┬─────────────────────────────────────┘
                                    │ HTTP / REST JSON & SSE
┌───────────────────────────────────▼─────────────────────────────────────┐
│                  Node.js + Express REST API (Port 5001)                 │
│  Auth/2FA Middleware │ Tenant Scope │ Plan Limits │ Rate Limiter/Helmet │
│  Controllers │ Services (AI, MRR/ARR, PDFKit, E-Sign, Webhooks, Cron)   │
│  System Consoles: /api/v1/health (Gateway)  &  /database (DB Explorer)  │
└───────────────────────────────────┬─────────────────────────────────────┘
                                    │ Mongoose ODM (Binary TCP Protocol)
┌───────────────────────────────────▼─────────────────────────────────────┐
│                 MongoDB 7.0 Database (127.0.0.1:27017)                  │
│             Database: smartcrm (25 Collections, 390+ Records)           │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 4. Core Functional Modules Implemented (21+ Routes)

1. **Executive Overview Dashboard (`/`)**: Live normalized MRR (`$3,415.50`), ARR (`$40,986.00`), 30-day customer acquisition delta (`+20%`), churn rate (`9.09%`), AI retention health, and interactive Recharts visualizations.
2. **Customer 360 Management (`/customers`, `/customers/:id`)**: Searchable/paginated directory, CSV import/export, bulk actions, lifecycle statuses, and direct Client Portal link generation.
3. **Public Customer Self-Service Portal (`/portal/:token`)**: Token-authenticated billing hub allowing external clients to check active plans, download invoice PDFs, pay balances, and submit support tickets without employee credentials.
4. **B2B Companies & Contacts (`/companies`, `/contacts`)**: Organizational hierarchy and executive decision-maker tracking.
5. **Leads & Visual Sales Pipeline (`/leads`, `/deals`)**: Multi-stage opportunity Kanban boards with probability-weighted revenue forecasting and lead-to-customer conversion.
6. **Subscriptions, Plans, Invoices & Payments (`/subscriptions`, `/plans`, `/invoices`, `/payments`)**: Frequency-normalized billing (monthly/quarterly/semi-annual/annual), pause/resume/upgrade lifecycles, PDFKit invoice downloads, and Razorpay/Stripe gateway order settlement.
7. **Support Tickets & Communication Hub (`/tickets`, `/communication`)**: SLA-tracked service desk, Nodemailer email outbox with 6 previewable templates, and omnichannel interaction logs.
8. **Document Vault & Digital E-Signatures (`/documents`)**: AES-256-GCM encrypted uploads, ESIGN/UETA electronic consent signing modal, and SHA-256 cryptographic signature audit certificate viewer.
9. **Workflow Automation & Background Jobs (`/automation`, `/tasks`, `/calendar`)**: Event-driven triggers (`deal_won` → auto task creation), cron-scheduled renewal scans, and MongoDB-backed job queues.
10. **AI Retention Radar & CRM Copilot (`/ai-insights`, `/ai-assistant`)**: Real-time churn scoring (0–100), upsell signals, draft outreach generation, and conversational query assistant.
11. **Compliance Audit Logs & Settings (`/audit-logs`, `/settings`)**: Tenant-scoped audit logs, RBAC team member management, Outbound Webhooks CRUD + test dispatchers, and TOTP 2FA setup.
12. **In-Browser MongoDB Database Explorer (`/database`)**: CSP-compliant collection viewer inspecting all 25 collections and formatted JSON records live in the browser.

---

## 5. Evaluator / Viva Quick Reference

- **Why does opening `127.0.0.1:27017` show a MongoDB driver message?**  
  Port `27017` speaks MongoDB's binary TCP wire protocol rather than HTTP. The backend connects to it via `MONGODB_URI=mongodb://localhost:27017/smartcrm`, and you can visually inspect all live collections in Chrome at `http://localhost:5001/database`.
- **How is MRR normalized across different billing intervals?**  
  Annual plans divide by `12`, semi-annual by `6`, quarterly by `3`, and monthly by `1`. Only `active` and `trial` subscriptions count toward MRR—paused and cancelled subscriptions are excluded.
- **How is tenant data isolated across companies?**  
  Every collection carries `organizationId`, enforced server-side via `enforceTenant` middleware derived strictly from the signed JWT (`req.organizationId`), never from client-supplied headers or body fields.
- **How many automated end-to-end tests are included?**  
  `npm run test:server` executes **19 automated workflows (Workflows A through S)** using `node --test` and `mongodb-memory-server`, validating auth, tenant isolation, RBAC, MRR math, invoices, Razorpay webhooks, encryption, AI copilot, SSE, e-signatures, and 2FA.
