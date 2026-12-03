# Final Project — n8n AI-ERP System Instructions

## Scope & Role
- **Full-Stack Project (`n8n` Backend + React Frontend):** The `n8n` automation backend is built on `n8n-internal` (`https://segevshmueli1.app.n8n.cloud/mcp-server/http`), and we are now authorized to build the Hebrew RTL **React** frontend web application in this workspace, connected to the `n8n` Unified Webhook API.
- Build/maintain **at least 5 workflows** in `n8n` (authorized to build or refine additional workflows as needed for clean separation and full coverage).
- Target the **`n8n-internal`** MCP server (`https://segevshmueli1.app.n8n.cloud/mcp-server/http`) for all workflows, credentials, data tables, and executions in this project (do not use the global `n8n` server).
- **Credentials & Tokens:** The user will manually connect all bot keys, API tokens, and service credentials inside `n8n` after build. Configure credential nodes cleanly with standard placeholders without expecting hardcoded secrets.

## Architecture & Core Principles
- **3-Layer Architecture (Single Source of Truth):**
  1. **Data Layer (`Airtable`):** Pre-created cloud base as the sole database (no separate DB in the app).
  2. **Logic & Automation Layer (`n8n`):** No-code or minimal-code workflows using built-in `n8n` nodes only, `OpenAI` models for chat and Hebrew-capable embeddings, and clear explanatory sticky notes at the start of every workflow.
  3. **UI Layer (External — `Lovable` / `Base44`):** Hebrew RTL digital storefront and internal Manager Admin portal connected via `n8n` Webhooks.

## Data Layer (`Airtable`) Schema & Rules
- **Existing Tables (English column names):** `Leads`, `Products`, `Orders`, `Invoices`, `Tax Invoices`, `Receipts`, `Quotes`, `Expenses`, `Employees`, `Tasks`, `Customers`.
- **Mandatory Technical Rules:**
  1. Trigger tables (such as `Leads` and `Invoices`) must rely on a `Created` field of type `Created time` for reliable polling/trigger detection.
  2. `Status` fields are plain text (not Single Select) so dynamic updates from `n8n` never fail.
  3. Cross-table relationships use plain text foreign keys (e.g., sequential customer IDs like `CUST-0001`) for clean display and filtering in the app.

## External App Context, Webhook Contract & Security
- **Storefront (Customer View):** Hebrew RTL UI, ILS currency, `dd/mm/yyyy` dates, product categories, catalog, pricing, Order button, and link to customer chat.
- **Manager Area (Admin View):** Live dashboard (monthly revenue, open invoices, leads by status, today's tasks, sales metrics), searchable/filterable table views, create/edit forms triggering `n8n`, links to generated documents (`PdfUrl`), and a Manager AI chat panel.
- **Unified Webhook Contract:**
  - Data/CRUD actions from the app `POST` to a central `n8n` Webhook:
    ```json
    { "action": "...", "table": "...", "payload": {} }
    ```
  - Manager chat requests from the app `POST` to the same channel and return `{ "reply": "..." }`:
    ```json
    { "action": "chat", "message": "..." }
    ```
- **2FA SMS Authentication:** Login to the Manager page requires 2FA via SMS sent exclusively to the manager's specific mobile number. Provide the `n8n` workflow/endpoint to generate, send, and verify the OTP code only for that authorized number.
- **Security:** Never expose `Airtable` PATs or secrets in client-side/browser code; keep all credentials inside `n8n`. Restrict Manager Bot access exclusively to the business owner (via authorized Telegram `Chat ID` and manager auth).

## Bots & Workflows to Build

### Telegram Bots Overview
- All bots in the system operate as **Telegram bots**:
  1. **Customer Service Bot:** `עדן - הנציגה הדיגיטלית` (Eden - Digital Representative)
  2. **Manager Bot:** `נטע - היועצת העסקית` (Neta - Business Advisor, also connected to the app's Manager page via Webhook)

### 1. Customer Service Bot & RAG Knowledge (`עדן - הנציגה הדיגיטלית`)
- **RAG Knowledge Sync Workflows (2+ workflows):**
  - **Upload / Index Workflow:** Form trigger to upload the business policy file (the policy file is provided/uploaded in chat) into the Vector Store, plus workflow/capability to load and refresh the `Products` table into the Vector Store so product details stay up to date.
  - **Policy Coverage:** Business hours, shipping, returns & exchanges, warranty, payments & pricing, tax documents, order statuses, agent boundaries, and tone of voice.
- **Customer Chat Workflow:**
  - Telegram bot (`עדן`) answering customer questions accurately based strictly on the indexed policy and `Products` data (dimensions, specs, availability beyond displayed price) without hallucinating unavailable info.
- **Checkout Email Context (App Behavior Supported by Sales Agent):**
  - Clicking "Order" in the storefront opens a pre-filled HTML-formatted email addressed to the business sales email containing customer details (full name, phone, email, order number) and product links based on each selected product's record `ID` in `Products`.

### 2. Autonomous Sales Agent & Lead Management
- **Schedule:** Runs autonomously every **30 minutes** (separate from chat bots).
- **Behavior:**
  - Reads incoming lead/order emails from `Gmail` containing customer details and requested products, ensuring clean intake and deduplication in `Leads`.
  - Uses an AI Agent to reply to each customer with a friendly, impressive, well-formatted **HTML email** confirming order receipt and system entry.
  - Processes leads using a **`Loop` node (batch size `1`, `10s` wait between customers)** to prevent duplicate order numbers.
  - Creates a new record in `Orders` / `Invoices` for each customer with strict consecutive sequential numbering and updates the lead's `Status` accordingly.

### 3. Invoice Verification & Tax Document Generation
- **Israeli Tax Compliance:** Distinguishes between `Invoice`, `Tax Invoice`, and `Receipt`, calculates **18% VAT**, and enforces sequential numbering.
- **Concurrency Safety:** Uses a **`Loop` node (batch size `1`, `10s` wait)** to avoid running-number collisions.
- **No-Code Verification & File Pipeline:**
  1. Build a styled Hebrew RTL invoice from an **HTML template**.
  2. Calculate VAT using `Edit Fields`.
  3. Detect and count duplicates using `Summarize`.
  4. Total revenues using `Aggregate` and `Summarize`.
  5. Generate the final file using `Convert to File`.
- **Archiving & Linking:** Uploads the generated invoice file to `Google Drive` inside the correct `Year/Month` folder and updates the record's `PdfUrl` field in `Airtable` so it appears immediately in the app.

### 4. Manager Bot (`נטע - היועצת העסקית`)
- **Channels & Access:** Telegram bot (`נטע`) restricted to the owner's `Chat ID`, plus connected via `Webhook` to the dedicated Manager page in the app.
- **Analytics & Advisory:** Answers on-demand manager queries using pre-aggregated data (`Summarize` / `Aggregate`) — e.g., products sold today or MTD, revenue totals, unpaid invoices, business risks/anomalies, and operational insights.
- **Full CRUD Execution:** Executes real create, edit, and delete operations across `Airtable` tables and the storefront directly from chat commands (e.g., deleting a specific product from `Products` and the store catalog).
- **Team & Operations Actions:**
  - Schedules `Google Calendar` meetings with specific employees by pulling their email from `Employees`.
  - Assigns tasks to employees and writes them directly into `Tasks`, alongside other management operations.
