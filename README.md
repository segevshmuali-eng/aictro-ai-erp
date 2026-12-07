<div dir="rtl" align="center">

<img src="./public/images/aictro-logo.jpg" alt="AIctro Logo" width="84" />

# מערכת AI-ERP וחנות אלקטרוניקה דיגיטלית מבית AIctro

**מערכת מסחר וניהול עסקית מלאה בעברית מלאה וביישור מימין לשמאל**, המשלבת חנות לקוחות מתקדמת בסביבת React, מנוע אוטומציות וסוכני בינה מלאכותית בפלטפורמת n8n ומסד נתונים מרכזי בענן של Airtable לתפעול העסק מקצה לקצה.

![React](https://img.shields.io/badge/React-18.3-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-6.0-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.0-0F172A?style=flat-square&logo=tailwind-css&logoColor=38BDF8)
![n8n](https://img.shields.io/badge/n8n-8_Workflows-EA4B71?style=flat-square&logo=n8n&logoColor=white)
![Airtable](https://img.shields.io/badge/Airtable-11_Tables-18BFFF?style=flat-square&logo=airtable&logoColor=white)
![RTL](https://img.shields.io/badge/UI-Hebrew_RTL-1B5E3A?style=flat-square)

[קישורים חיים](#-קישורים-חיים-live-demo) · [הצצה לממשק](#-הצצה-לממשק) · [ארכיטקטורה](#️-ארכיטקטורת-3-השכבות) · [תהליכי האוטומציה](#-תהליכי-האוטומציה-ב-n8n) · [מסד הנתונים](#️-מבנה-מסד-הנתונים-airtable--11-טבלאות) · [חוזה API](#-חוזה-ה-api-המאוחד-unified-webhook) · [אבטחה](#-אבטחת-מידע-והפרדת-הרשאות) · [הרצה מקומית](#-הרצה-מקומית)

</div>

---

## 🌐 קישורים חיים (Live Demo)

| רכיב | תיאור | קישור |
| :--- | :--- | :--- |
| **חנות הלקוחות (Storefront)** | קטלוג מוצרים חי, בחירה מרובה, הזמנה דרך Gmail וצ'אט עם עדן | https://segevshmuali-eng.github.io/aictro-ai-erp/ |
| **פורטל המנהל המאובטח (2FA)** | כניסה עם אימות דו-שלבי, לוח בקרה חי, CRUD מלא וצ'אט עם נטע | https://segevshmuali-eng.github.io/aictro-ai-erp/#/admin |
| **מאגר הקוד (GitHub)** | קוד המקור של צד הלקוח, מדיניות החנות ותיעוד המערכת | https://github.com/segevshmuali-eng/aictro-ai-erp |

---

## 💡 סקירה כללית

פרויקט **AIctro** מדגים מערכת ארגונית שלמה מקצה לקצה לעסק אלקטרוניקה בישראל — החל מחוויית רכישה מינימליסטית ללקוח הקצה ועד ניהול פיננסי, לידים, משימות וחשבוניות מס כחוק:

- **מקור אמת יחיד (Single Source of Truth):** בסיס הנתונים ב-**Airtable** הוא היחיד במערכת; הן האתר הציבורי, הן פורטל המנהל והן בוטים של טלגרם פועלים מול אותם נתונים בזמן אמת.
- **תאימות לרגולציה ישראלית:** מחירים ב-₪ כולל **18% מע"מ**, תאריכים בפורמט `dd/mm/yyyy`, מספור רציף וללא כפילויות (`ORD-100x`, `INV-100x`, `CUST-000x`), והפקת חשבוניות PDF מעוצבות בעברית RTL מתוך תבנית HTML דרך Google Docs אל Google Drive.
- **עבודה עם סוכני AI מאומתים (Grounded AI):** עדן (שירות לקוחות) ונטע (יועצת עסקית) פועלות על בסיס קטלוג המוצרים, מדיניות העסק הרשמית (`ai-electronics-faq-policy.txt`) ונתוני האמת ב-Airtable, ללא המצאת מידע.

---

## 📸 הצצה לממשק

<div dir="rtl">

| חנות הלקוחות (`Storefront`) | כניסה מאובטחת לפורטל המנהל (`2FA Email OTP`) |
| :---: | :---: |
| <img src="./docs/screenshots/storefront-hero.png" alt="AIctro Storefront Preview" width="480" /> | <img src="./docs/screenshots/manager-2fa-login.png" alt="AIctro Manager 2FA Login" width="480" /> |

</div>

---

## 🏗️ ארכיטקטורת 3 השכבות

המערכת בנויה בהפרדה ברורה בין תצוגה, אוטומציה ונתונים כך שאף מפתח API או סוד אינו נחשף בדפדפן:

```mermaid
flowchart LR
    subgraph UI["שכבת הממשק — React + Vite + Tailwind CSS"]
        Store["חנות לקוחות RTL"]
        Admin["פורטל מנהל 2FA"]
    end

    subgraph N8N["שכבת הלוגיקה והאוטומציות — n8n Cloud"]
        API["Unified Webhook API & 2FA OTP"]
        Sales["סוכן מכירות וקליטת לידים"]
        Invoice["מנוע אימות והפקת חשבוניות PDF"]
        Eden["עדן — בוט שירות לקוחות RAG"]
        Neta["נטע — בוט יועצת עסקית CRUD"]
    end

    subgraph Data["שכבת הנתונים והשירותים"]
        AT["Airtable — 11 טבלאות"]
        VS["Vector Store — מדיניות וקטלוג"]
        GSuite["Gmail + Google Docs / Drive + Calendar"]
        TG["Telegram Bots"]
    end

    Store -->|"POST JSON"| API
    Admin -->|"POST JSON + OTP"| API
    API --> AT
    API --> Neta
    API --> Invoice
    Sales -->|"כל 30 דקות"| GSuite
    Sales -->|"Batch 1 + 10s Wait"| AT
    Invoice -->|"18% VAT + Aggregate"| GSuite
    Invoice -->|"עדכון PdfUrl"| AT
    Eden --> VS
    Eden --> AT
    TG <--> Eden
    TG <--> Neta
    Neta --> AT
    Neta --> GSuite
```

---

## ⚙️ תהליכי האוטומציה ב-n8n

שכבת הענן מריצה **8 תהליכים מרכזיים** עם הגנות מפני תנאי מרוץ, כפילויות ושגיאות שקטות:

| מס׳ | שם התהליך ב-n8n | טריגר וסטטוס | תפקיד ויכולות מרכזיות |
| :---: | :--- | :--- | :--- |
| **0** | `Error Alert Handler` | Error Trigger (פעיל) | ניטור מרכזי השולח התרעת טלגרם מיידית לבעל העסק בעת כשל בכל תהליך במערכת |
| **1A** | `Policy Upload to RAG` | Form Trigger (ידני לפי צורך) | העלאת מסמך מדיניות העסק אל Vector Store של OpenAI והפעלת סנכרון קטלוג אוטומטי |
| **1B** | `Products Catalog Sync to RAG` | Schedule שעתי + Webhook (פעיל) | טעינה וסנכרון רציף של טבלת `Products` ל-Vector Store כדי שעדן תמיד תכיר מלאי, מפרט ומחיר |
| **2** | `Eden Customer Service Bot` | Telegram Trigger (פעיל 24/7) | בוט שירות לקוחות (`עדן`) העונה אך ורק על בסיס ה-RAG ומלאי Airtable החי, כולל טיפול ב-RMA והסלמות |
| **3** | `Autonomous Sales & Lead Intake Agent` | Schedule כל 30 דקות (פעיל) | סורק מיילים נכנסים ב-Gmail, מסנן ומנכה כפילויות ב-`Leads`, ממספר לקוחות/הזמנות/חשבוניות ברצף (`Loop` בגודל מנה 1 + המתנה של 10 שניות) ושולח מייל אישור HTML מעוצב ללקוח |
| **4** | `Invoice Verification & Tax Document Pipeline` | Webhook + Schedule (פעיל) | מבדיל בין `Invoice` / `Tax Invoices` / `Receipts`, מחשב **18% מע"מ**, מאתר כפילויות באמצעות `Summarize`, מסכם הכנסות ב-`Aggregate`, מפיק מסמך בעברית דרך Google Docs, מייצא כ-**PDF אמיתי** ל-Google Drive בתיקיית `Year/Month` ומעדכן את `PdfUrl` ב-Airtable |
| **5** | `Neta Manager Bot` | Telegram + Sub-workflow Webhook (פעיל) | יועצת עסקית (`נטע`) המוגבלת ל-`Chat ID` של הבעלים ולצ'אט פורטל המנהל; מבצעת ניתוח KPIs, CRUD מלא על טבלאות, הקצאת משימות ב-`Tasks` וקביעת פגישות ב-Google Calendar לפי טבלת `Employees` |
| **6** | `Unified App API Webhook & 2FA Auth` | POST Webhook (פעיל) | שער ה-API המרכזי של אפליקציית React: טיפול ב-`list` / `create` / `update` / `delete` בכל 11 הטבלאות, נתוני Dashboard, צ'אט מנהל ואימות **2FA OTP** הנשלח ישירות ל-Gmail של המנהל |

---

## 🧩 יכולות המערכת

### 1. אזור הלקוחות (`Storefront`)
- **קטלוג חי וממוקד מותג:** הצגת מוצרים מ-Airtable עם סינון לפי קטגוריות, צפייה במלאי זמין מול הזמנה מוקדמת (7–10 ימי עסקים), מחיר כולל מע"מ ומשך אחריות יבואן רשמי.
- **כרטיס מוצר וקישור עמוק (`Deep Link`):** פתיחת מפרט מלא בלחיצה וגישה ישירה דרך `#product=<RecordID>` מתוך מיילי הזמנה.
- **בחירה מרובה והזמנה חכמה ל-Gmail:** סימון מוצר אחד או יותר, איסוף פרטי לקוח והרכבת טיוטת מייל HTML RTL מסודרת הכוללת קישורים מזהים לכל מוצר לפי ה-Record ID שלו, הנפתחת ישירות בחלון ההרכבה של Gmail אל כתובת המכירות.
- **עדן — הנציגה הדיגיטלית:** ווידג'ט צ'אט מובנה בחנות העונה מתוך הקטלוג החי ומדיניות העסק (`ai-electronics-faq-policy.txt`), עם מעבר מהיר להמשך שיחה בבוט הטלגרם.

### 2. פורטל המנהל (`Manager Portal` — `#/admin`)
- **אימות דו-שלבי (2FA Email OTP):** בדיקת מספר טלפון מורשה ושליחת קוד אימות חד-פעמי בן 6 ספרות ישירות למייל המנהל לפני פתיחת אזור הניהול.
- **לוח בקרה חי (Dashboard):** תצוגת מדדי אמת (מכירות היום והחודש, הכנסות החודש וסה"כ, הוצאות, חשבוניות פתוחות, לידים לפי סטטוס, משימות להיום), כרטיס **סיכון וחריגות** אוטומטי (כפילויות מספור, מלאי חסר, חשבוניות ללא `PdfUrl`, משימות דחופות) וכפתור להפעלה ידנית של הפקת חשבוניות PDF.
- **ניהול טבלאות מלא (CRUD):** חיפוש, סינון לפי סטטוס, יצירה, עריכה ומחיקה בכל 11 הטבלאות עם פתיחה ישירה של קובצי ה-`PdfUrl` בדפדפן.
- **נטע — היועצת העסקית:** צ'אט אינטראקטיבי עם הצעות שאילתות מוכנות לניתוח רווחיות, תפעול והפקודות השוטפות בעסק.

---

## 🗄️ מבנה מסד הנתונים (`Airtable` — 11 טבלאות)

| טבלה | מזהה ראשי | תפקיד במערכת |
| :--- | :--- | :--- |
| `Products` | `SKU` / `Name` | קטלוג המוצרים, מחירים, מלאי, אחריות, מפרט טכני ותמונות |
| `Orders` | `OrderNumber` | הזמנות לקוחות כולל חישוב סכום לפני מע"מ, 18% מע"מ וסה"כ |
| `Invoices` | `InvoiceNumber` | חשבוניות עסקה ומעקב תשלומים כולל קישור `PdfUrl` |
| `Tax Invoices` | `TaxInvoiceNumber` | חשבוניות מס עם ח.פ. עוסק ומספר הקצאה |
| `Receipts` | `ReceiptNumber` | קבלות תשלום מקושרות לחשבונית, שיטת תשלום ותאריך |
| `Quotes` | `QuoteNumber` | הצעות מחיר ותוקף ללקוחות עסקיים ופרטיים |
| `Leads` | `Name` / `Created` | לידים שנקלטו ממיילים או טפסים עם סטטוס טיפול מנוהל |
| `Customers` | `CustomerId` (`CUST-xxxx`) | מאגר לקוחות עם מזהה רציף לקישור אמין בין טבלאות |
| `Expenses` | `ExpenseId` | הוצאות תפעול וספקים כולל מע"מ לתחשיב רווחיות |
| `Employees` | `EmployeeId` | פרטי צוות, תפקידים וכתובות מייל לצורך תיאום פגישות ומשימות |
| `Tasks` | `Title` / `DueDate` | משימות צוות עם עדיפות, תאריך יעד ושיוך לעובד |

> **עיקרון טכני:** כל שדות ה-`Status` מוגדרים כטקסט פשוט (Plain Text) כדי לאפשר עדכון דינמי מ-`n8n` ללא שגיאות סכימה, וטבלאות טריגר מבוססות על שדה `Created` מסוג `Created time`.

---

## 🔌 חוזה ה-API המאוחד (`Unified Webhook`)

כל התקשורת בין צד הלקוח לשרת עוברת בבקשות `POST` אל ה-Webhook המרכזי של `n8n` במבנה JSON אחיד:

<div dir="ltr">

```json
// Fetch table records (optional: filterByFormula)
{ "action": "list", "table": "Products" }

// Create or update a record
{ "action": "create", "table": "Tasks", "payload": { "Title": "Inventory check", "Priority": "High" } }
{ "action": "update", "table": "Products", "recordId": "recXXXX", "payload": { "StockQuantity": 12 } }

// Delete a record
{ "action": "delete", "table": "Products", "recordId": "recXXXX" }

// 2FA Email OTP & Neta Manager Chat
{ "action": "send_otp", "phone": "050-0000000" }
{ "action": "verify_otp", "phone": "050-0000000", "code": "123456" }
{ "action": "chat", "role": "manager", "message": "What are the open invoices this month?", "sessionId": "manager-portal" }
```

</div>

---

## 🔒 אבטחת מידע והפרדת הרשאות

- **אפס סודות בצד הלקוח:** לא נשמרים בקוד או בדפדפן מפתחות API של Airtable, OpenAI, Gmail או Telegram. כל האימותים מוגדרים ב-Credentials של `n8n` בלבד.
- **שמירה על ניקיון מאגר הקוד:** קובץ `.gitignore` חוסם העלאה של `.env`, `.env.local` וקובצי תצורה מקומיים (`mcp_config.json`), והמאגר הציבורי נסרק לאימות היעדר טוקנים או סיסמאות.
- **בקרת גישה למנהל:** אזור `#/admin` חסום ללא אימות OTP בן 6 ספרות, ובוט `נטע` בטלגרם פתוח בלעדית ל-`Chat ID` המאושר של בעל העסק.

---

## 📁 מבנה הפרויקט

```text
├── index.html                        # הגדרות RTL, שפה עברית וטעינת גופני התצוגה
├── package.json                      # תלויות React, Vite, Tailwind CSS ו-lucide-react
├── vite.config.js                    # תצורת build עם נתיבים יחסיים ל-GitHub Pages
├── .env.example                      # תבנית משתני סביבה (ללא סודות)
├── ai-electronics-faq-policy.txt     # בסיס הידע והמדיניות הרשמית של החנות (RAG)
├── AGENTS.md                         # הנחיות ארכיטקטורה ועקרונות טכניים של המערכת
├── docs/
│   └── screenshots/                  # צילומי מסך חיים לתיעוד הממשק
├── public/
│   └── images/                       # לוגו AIctro, רקעים ותמונות סטודיו ל-9 מוצרים
└── src/
    ├── App.jsx                       # ניתוב החנות מול פורטל המנהל וקישור עמוק למוצרים
    ├── index.css                     # משתני עיצוב, טיפוגרפיה גיאומטרית ומחלקות RTL
    ├── config/
    │   ├── appConfig.js              # טעינת כתובות Webhook ופרטי העסק
    │   └── tablesSchema.js           # הגדרות סכימה ל-11 טבלאות Airtable
    ├── services/
    │   └── n8nApi.js                 # שכבת התקשורת עם n8n, חישוב KPIs ומענה עדן
    ├── utils/
    │   ├── formatters.js             # עיצוב מטבע ₪, תאריכי dd/mm/yyyy וחישוב מע"מ
    │   └── orderEmail.js             # מחולל תבנית HTML RTL וקישור שליחה ל-Gmail
    └── components/
        ├── BrandLogo.jsx             # לוגו וסימן המותג AIctro
        ├── Storefront.jsx            # עמוד החנות הראשי וקטלוג המוצרים
        ├── ProductVisual.jsx         # תצוגת תמונת מוצר ואינדיקטור בחירה
        ├── ProductDetailModal.jsx    # חלון מפרט מלא, אחריות ומצב מלאי
        ├── OrderCheckoutModal.jsx    # סיכום הזמנה ומעבר ישיר ל-Gmail
        ├── EdenChatWidget.jsx        # צ'אט הלקוחות עם עדן וחיבור לטלגרם
        ├── ManagerLogin.jsx          # מסך כניסה מאובטח עם אימות דו-שלבי (2FA)
        └── ManagerPortal.jsx         # לוח הבקרה, טבלאות ה-CRUD והצ'אט עם נטע
```

---

## 💻 הרצה מקומית

1. **שכפול המאגר והתקנת תלויות:**
   ```bash
   git clone https://github.com/segevshmuali-eng/aictro-ai-erp.git
   cd aictro-ai-erp
   npm install
   ```

2. **הגדרת משתני סביבה מקומיים מתוך קובץ הדוגמה:**
   ```bash
   cp .env.example .env
   ```
   עדכנו את כתובת ה-Webhook של סביבת ה-`n8n` ואת כתובת מייל המכירות.

3. **הפעלת שרת הפיתוח המקומי:**
   ```bash
   npm run dev
   ```

4. **בנייה לפרודקשן:**
   ```bash
   npm run build
   ```
