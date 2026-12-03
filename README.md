# AIctro — מערכת AI-ERP מלאה לחנות אלקטרוניקה וניהול עסקי

אפליקציית **AIctro** היא מערכת מסחר וניהול עסקית מלאה בעברית מלאה וביישור RTL, המחברת ממשק **React + Tailwind CSS** בהשראת העיצוב הנקי של Namawell אל שכבת אוטומציות חכמה ב-**n8n** ומסד נתונים מרכזי ב-**Airtable**.

---

## קישורים חיים (Live Demo)

- **חנות לקוחות ציבורית:** https://segevshmuali-eng.github.io/aictro-ai-erp/
- **פורטל מנהל מאובטח (2FA):** https://segevshmuali-eng.github.io/aictro-ai-erp/#/admin
- **מאגר הקוד:** https://github.com/segevshmuali-eng/aictro-ai-erp

---

## ארכיטקטורת 3 השכבות

1. **שכבת הנתונים (`Airtable`)** — בסיס נתונים יחיד בענן הכולל 11 טבלאות:
   `Products`, `Orders`, `Invoices`, `Tax Invoices`, `Receipts`, `Quotes`, `Leads`, `Customers`, `Expenses`, `Employees`, `Tasks`.
2. **שכבת הלוגיקה והאוטומציות (`n8n`)** — 8 תהליכי אוטומציה פעילים המנהלים סוכני AI, סנכרון RAG ב-Qdrant, קליטת לידים ממיילים, הפקת חשבוניות PDF ב-Google Drive ואימות דו-שלבי (2FA):
   - `AI Electronics — 0. Error Alert Handler`
   - `AI Electronics — 1A. Policy Upload to RAG`
   - `AI Electronics — 1B. Products Catalog Sync to RAG`
   - `AI Electronics — 2. Eden Customer Service Bot (Telegram RAG)`
   - `AI Electronics — 3. Autonomous Sales & Lead Intake Agent`
   - `AI Electronics — 4. Invoice Verification & Tax Document Pipeline`
   - `AI Electronics — 5. Neta Manager Bot (Telegram + App Chat)`
   - `AI Electronics — 6. Unified App API Webhook & 2FA SMS Auth`
3. **שכבת הממשק (`React` + `Vite` + `Tailwind CSS`)** — חנות RTL עם תמונות סטודיו, כפתורים מחודדים, פאנל הזמנה ישיר ל-Gmail, צ'אט שירות לקוחות ופורטל ניהול מלא.

---

## יכולות עיקריות

### אזור הלקוחות (Storefront)
- **קטלוג חי ומסונן:** הצגת מוצרים, קטגוריות, מחירים בשקלים כולל 18% מע"מ, מצב מלאי, משך אחריות יבואן רשמי ומפרט טכני מלא.
- **בחירה מרובה ומעבר להזמנה ב-Gmail:** סימון מוצר אחד או יותר, איסוף פרטי הלקוח, הפקת תבנית HTML RTL מסודרת הכוללת קישורים מזהים לכל מוצר לפי ה-Record ID בטבלת `Products`, ומעבר ישיר לחלון כתיבת מייל ב-Gmail אל כתובת המכירות.
- **עדן — הנציגה הדיגיטלית:** ווידג'ט צ'אט מבוסס קטלוג חי ומדיניות העסק לצד קישור ישיר לבוט הטלגרם.

### אזור המנהל (Manager Portal)
- **אימות דו-שלבי (2FA):** כניסה חסומה למספר המנהל המורשה בלבד עם שליחת קוד חד-פעמי בן 6 ספרות ישירות למייל המורשה ואימות מול ה-Webhook לפני פתיחת אזור הניהול (ללא שמירת סודות או מפתחות API בדפדפן).
- **לוח בקרה חי (Dashboard):** מעקב אחר הכנסות והוצאות, מכירות היום והחודש, חשבוניות פתוחות, פילוח לידים לפי סטטוס, משימות להיום, התרעות סיכון וכפתור להרצת אימות והפקת חשבוניות PDF.
- **ניהול מלא של כל 11 הטבלאות (CRUD):** חיפוש, סינון, יצירה, עריכה, מחיקה וקישור ישיר לצפייה במסמכי החשבוניות והמס (`PdfUrl`) שהופקו ונשמרו ב-Google Drive לפי תיקיות `Year/Month`.
- **נטע — היועצת העסקית:** פאנל צ'אט מובנה המחובר ל-Webhook של המנהל לצורך תחקור נתונים, יצירת משימות לעובדים, תיאום פגישות ב-Google Calendar ועדכון הקטלוג.

---

## מבנה הפרויקט

```text
├── index.html
├── vite.config.js
├── package.json
├── .env.example
├── public/
│   └── images/
│       ├── aictro-logo.jpg
│       ├── hero-bg.jpg
│       ├── editorial-bg.jpg
│       └── products/
└── src/
    ├── App.jsx
    ├── index.css
    ├── config/
    │   ├── appConfig.js
    │   └── tablesSchema.js
    ├── services/
    │   └── n8nApi.js
    ├── utils/
    │   ├── formatters.js
    │   └── orderEmail.js
    └── components/
        ├── BrandLogo.jsx
        ├── Storefront.jsx
        ├── ProductVisual.jsx
        ├── ProductDetailModal.jsx
        ├── OrderCheckoutModal.jsx
        ├── EdenChatWidget.jsx
        ├── ManagerLogin.jsx
        └── ManagerPortal.jsx
```

---

## הרצה מקומית

1. שכפול המאגר והתקנת תלויות:
   ```bash
   git clone https://github.com/segevshmuali-eng/aictro-ai-erp.git
   cd aictro-ai-erp
   npm install
   ```
2. יצירת קובץ `.env` על בסיס `.env.example`:
   ```bash
   cp .env.example .env
   ```
   הגדירו בקובץ את כתובת ה-Webhook של `n8n` ואת כתובת מייל המכירות.
3. הפעלת שרת הפיתוח:
   ```bash
   npm run dev
   ```
4. בנייה לפרודקשן:
   ```bash
   npm run build
   ```
