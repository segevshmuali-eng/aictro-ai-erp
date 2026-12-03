import { BUSINESS_INFO, getAppSettings } from '../config/appConfig';
import { formatILS, isCurrentMonthIL, isTodayIL } from '../utils/formatters';

function normalizeRecord(rec) {
  if (!rec || typeof rec !== 'object') return rec;
  const fields = rec.fields && typeof rec.fields === 'object' ? rec.fields : rec;
  const clean = { ...fields };
  delete clean['Attachment Summary'];
  return {
    id: rec.id || clean.id || '',
    createdTime: rec.createdTime || clean.Created || '',
    ...clean,
  };
}

async function postWebhook(body, customUrl) {
  const { webhookUrl } = getAppSettings();
  const targetUrl = customUrl || webhookUrl;
  if (!targetUrl) {
    throw new Error('כתובת ה-Webhook אינה מוגדרת בהגדרות המערכת');
  }

  const res = await fetch(targetUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  const text = await res.text();
  let data = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { raw: text };
  }

  if (!res.ok || data.ok === false) {
    throw new Error(data.error || data.message || `שגיאת שרת (${res.status})`);
  }

  return data;
}

export async function listTable(table, filterByFormula = '') {
  const data = await postWebhook({
    action: 'list',
    table,
    ...(filterByFormula ? { filterByFormula } : {}),
  });
  const records = Array.isArray(data.records) ? data.records : [];
  return records.map(normalizeRecord);
}

export async function createRecord(table, payload) {
  const cleanPayload = { ...payload };
  delete cleanPayload.id;
  delete cleanPayload.createdTime;
  delete cleanPayload.Created;
  const data = await postWebhook({
    action: 'create',
    table,
    payload: cleanPayload,
  });
  return normalizeRecord(data.record || data);
}

export async function updateRecord(table, recordId, payload) {
  const cleanPayload = { ...payload };
  delete cleanPayload.id;
  delete cleanPayload.createdTime;
  delete cleanPayload.Created;
  const data = await postWebhook({
    action: 'update',
    table,
    recordId,
    payload: cleanPayload,
  });
  return normalizeRecord(data.record || data);
}

export async function deleteRecord(table, recordId) {
  return postWebhook({
    action: 'delete',
    table,
    recordId,
  });
}

export async function sendOtp(phone) {
  return postWebhook({
    action: 'send_otp',
    phone,
  });
}

export async function verifyOtp(phone, code) {
  return postWebhook({
    action: 'verify_otp',
    phone,
    code,
  });
}

export async function sendManagerChat(message, sessionId = 'manager-portal') {
  const data = await postWebhook({
    action: 'chat',
    role: 'manager',
    message,
    sessionId,
  });
  return data.reply || data.output || 'לא התקבלה תשובה מנטע.';
}

export async function triggerInvoiceVerification() {
  const { verifyInvoicesUrl } = getAppSettings();
  return postWebhook({ trigger: 'manual-portal' }, verifyInvoicesUrl);
}

export async function fetchDashboardData() {
  const [dashRes, ordersRes, invoicesRes, leadsRes] = await Promise.allSettled([
    postWebhook({ action: 'dashboard' }),
    listTable('Orders'),
    listTable('Invoices'),
    listTable('Leads'),
  ]);

  // Brief pause to respect Airtable 5 req/sec rate limit across concurrent n8n calls
  await new Promise((r) => setTimeout(r, 250));

  const [tasksRes, productsRes, expensesRes] = await Promise.allSettled([
    listTable('Tasks'),
    listTable('Products'),
    listTable('Expenses'),
  ]);

  const orders = ordersRes.status === 'fulfilled' ? ordersRes.value : [];
  const invoices = invoicesRes.status === 'fulfilled' ? invoicesRes.value : [];
  const leads = leadsRes.status === 'fulfilled' ? leadsRes.value : [];
  const dashTasks =
    dashRes.status === 'fulfilled' && Array.isArray(dashRes.value.tasks)
      ? dashRes.value.tasks.map(normalizeRecord)
      : [];
  const tasks =
    tasksRes.status === 'fulfilled' && tasksRes.value.length > 0 ? tasksRes.value : dashTasks;
  const products = productsRes.status === 'fulfilled' ? productsRes.value : [];
  const expenses = expensesRes.status === 'fulfilled' ? expensesRes.value : [];
  const generatedAt =
    dashRes.status === 'fulfilled' ? dashRes.value.generatedAt : new Date().toISOString();

  // Compute real-time KPIs
  const totalRevenue = invoices.reduce((sum, inv) => sum + Number(inv.Total || 0), 0);
  const totalOrdersRevenue = orders.reduce((sum, ord) => sum + Number(ord.TotalAmount || 0), 0);
  const effectiveRevenue = totalRevenue > 0 ? totalRevenue : totalOrdersRevenue;

  const monthlyRevenue = invoices
    .filter((inv) => isCurrentMonthIL(inv.Created || inv.createdTime))
    .reduce((sum, inv) => sum + Number(inv.Total || 0), 0);

  const totalExpenses = expenses.reduce((sum, exp) => sum + Number(exp.Total || 0), 0);

  const countOrderItems = (ord) => {
    const summary = String(ord.ItemsSummary || '');
    const matches = [...summary.matchAll(/(\d+)\s*[xX×]/g)];
    if (matches.length > 0) {
      return matches.reduce((s, m) => s + Number(m[1] || 1), 0);
    }
    const ids = String(ord.ProductIds || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    return ids.length || 1;
  };

  const soldTodayCount = orders
    .filter((ord) => isTodayIL(ord.Created || ord.createdTime))
    .reduce((sum, ord) => sum + countOrderItems(ord), 0);

  const soldMonthCount = orders
    .filter((ord) => isCurrentMonthIL(ord.Created || ord.createdTime))
    .reduce((sum, ord) => sum + countOrderItems(ord), 0);

  const openInvoices = invoices.filter((inv) => {
    const st = String(inv.Status || '').toLowerCase();
    return (
      !inv.PdfUrl ||
      st.includes('pending') ||
      st.includes('unpaid') ||
      st.includes('open') ||
      st.includes('ממתין') ||
      st.includes('פתוח')
    );
  });

  const openInvoicesTotal = openInvoices.reduce((sum, inv) => sum + Number(inv.Total || 0), 0);

  // Leads grouped by Status
  const leadsMap = new Map();
  leads.forEach((lead) => {
    const status = lead.Status || 'New';
    leadsMap.set(status, (leadsMap.get(status) || 0) + 1);
  });
  const leadsByStatus = Array.from(leadsMap.entries()).map(([status, count]) => ({
    status,
    count,
  }));

  // Today's & open tasks
  const todayTasks = tasks.filter(
    (t) =>
      isTodayIL(t.DueDate) ||
      (String(t.Status || '').toLowerCase() !== 'done' &&
        String(t.Status || '').toLowerCase() !== 'completed')
  );

  // Risk & anomaly alerts
  const alerts = [];
  const invoiceNumbers = new Map();
  invoices.forEach((inv) => {
    const num = inv.InvoiceNumber;
    if (num) invoiceNumbers.set(num, (invoiceNumbers.get(num) || 0) + 1);
  });
  const duplicateInvoiceNums = Array.from(invoiceNumbers.entries())
    .filter(([, count]) => count > 1)
    .map(([num]) => num);

  if (duplicateInvoiceNums.length > 0) {
    alerts.push({
      severity: 'high',
      title: 'זוהו מספרי חשבוניות כפולים',
      detail: `מספרים כפולים במערכת: ${duplicateInvoiceNums.join(', ')}`,
    });
  }

  const outOfStockProducts = products.filter(
    (p) => !p.InStock || Number(p.StockQuantity || 0) <= 0
  );
  if (outOfStockProducts.length > 0) {
    alerts.push({
      severity: 'medium',
      title: `${outOfStockProducts.length} מוצרים חסרים במלאי מיידי`,
      detail: outOfStockProducts.map((p) => p.Name).join(' • '),
    });
  }

  const unarchivedInvoices = invoices.filter((inv) => !inv.PdfUrl);
  if (unarchivedInvoices.length > 0) {
    alerts.push({
      severity: 'medium',
      title: `${unarchivedInvoices.length} חשבוניות ממתינות להפקת מסמך PdfUrl`,
      detail: `סך כולל בחשבוניות פתוחות: ${formatILS(openInvoicesTotal)}`,
    });
  }

  const highPriorityTasks = tasks.filter(
    (t) =>
      String(t.Priority || '').toLowerCase() === 'high' &&
      String(t.Status || '').toLowerCase() !== 'done'
  );
  if (highPriorityTasks.length > 0) {
    alerts.push({
      severity: 'info',
      title: `${highPriorityTasks.length} משימות בעדיפות גבוהה פתוחות`,
      detail: highPriorityTasks.map((t) => t.Title).join(' • '),
    });
  }

  return {
    generatedAt,
    kpis: {
      soldTodayCount,
      soldMonthCount,
      totalOrders: orders.length,
      totalRevenue: effectiveRevenue,
      monthlyRevenue: monthlyRevenue || effectiveRevenue,
      totalExpenses,
      openInvoicesCount: openInvoices.length,
      openInvoicesTotal,
      totalLeads: leads.length,
      todayTasksCount: todayTasks.length,
      productsCount: products.length,
    },
    leadsByStatus,
    todayTasks,
    openInvoices,
    invoices,
    orders,
    expenses,
    products,
    alerts,
  };
}

export async function sendCustomerChat(message, sessionId = 'storefront-guest', products = []) {
  const { edenChatWebhookUrl } = getAppSettings();
  if (edenChatWebhookUrl) {
    try {
      const data = await postWebhook(
        {
          action: 'chat',
          role: 'customer',
          message,
          sessionId,
        },
        edenChatWebhookUrl
      );
      if (data.reply || data.output) {
        return data.reply || data.output;
      }
    } catch {
      // Fall back to grounded live catalog & policy responder below
    }
  }

  return buildGroundedEdenReply(message, products);
}

function buildGroundedEdenReply(query, products) {
  const q = String(query || '').toLowerCase().trim();

  // 1. Check specific product matches strictly against Name, SKU, and Category first
  const matchedProducts = products.filter((p) => {
    const name = String(p.Name || '').toLowerCase();
    const sku = String(p.SKU || '').toLowerCase();
    const cat = String(p.Category || '').toLowerCase();
    if (sku && q.includes(sku)) return true;
    const words = name.split(/[\s\-+]+/).filter((w) => w.length >= 3);
    const matchedWords = words.filter((w) => q.includes(w));
    if (matchedWords.length >= 1 && !['pro', 'max', 'inch', 'gen', 'air'].includes(matchedWords[0])) {
      return true;
    }
    return cat.length >= 3 && q.includes(cat);
  });

  if (matchedProducts.length > 0) {
    const top = matchedProducts.slice(0, 3);
    const lines = top.map((p) => {
      const stockText =
        p.InStock && Number(p.StockQuantity || 0) > 0
          ? `זמין במלאי מיידי (${p.StockQuantity} יח')`
          : 'זמין בהזמנה מוקדמת (7–10 ימי עסקים)';
      return `• ${p.Name} (${p.SKU || p.id})\n  מחיר: ${formatILS(p.Price)} (כולל מע"מ 18%)\n  מפרט ומידות: ${p.Specs || p.Description || 'מפרט מלא מופיע בכרטיס המוצר'}\n  אחריות: ${p.WarrantyMonths || 12} חודשים יבואן רשמי | מצב מלאי: ${stockText}`;
    });
    return `שלום! בדקתי עבורך בקטלוג החי של AIctro:\n\n${lines.join('\n\n')}\n\nאם תרצה להזמין, ניתן לסמן את המוצרים וללחוץ על כפתור מעבר להזמנה, או להמשיך מולי בטלגרם.`;
  }

  // 2. Check live stock inquiry
  if (q.includes('מלאי') || q.includes('זמינ')) {
    const available = products.filter((p) => p.InStock && Number(p.StockQuantity || 0) > 0);
    const preorder = products.filter((p) => !p.InStock || Number(p.StockQuantity || 0) <= 0);
    const availNames = available.slice(0, 6).map((p) => `• ${p.Name} (${p.StockQuantity} יח') — ${formatILS(p.Price)}`);
    const preNames = preorder.map((p) => `• ${p.Name} (הזמנה מוקדמת 7–10 ימי עסקים) — ${formatILS(p.Price)}`);
    return `מצב המלאי העדכני בחנות:\n\nזמינים למשלוח מיידי:\n${availNames.join('\n')}${
      preNames.length ? `\n\nבהזמנה מוקדמת:\n${preNames.join('\n')}` : ''
    }`;
  }

  // 3. Collect all matching policy sections (handles combined questions like "שעות פעילות ואחריות")
  const sections = [];

  if (q.includes('שעות') || q.includes('פתוח') || q.includes('כתובת') || q.includes('מיקום') || q.includes('טלפון') || q.includes('קשר')) {
    sections.push(
      `שעות פעילות ויצירת קשר (${BUSINESS_INFO.companyLegal}):\n• שעות פעילות: ${BUSINESS_INFO.hours}\n• כתובת: ${BUSINESS_INFO.address}\n• טלפון: ${BUSINESS_INFO.phone}\n• מייל שירות: ${BUSINESS_INFO.supportEmail}`
    );
  }

  if (q.includes('משלוח') || q.includes('אספקה') || q.includes('איסוף') || q.includes('הזמנה')) {
    sections.push(
      `מדיניות משלוחים ואספקה:\n• מוצרים במלאי זמין נשלחים עם שליח עד הבית (2–4 ימי עסקים) או באיסוף עצמי מרחוב הברזל 30 תל אביב.\n• מוצרים בהזמנה מוקדמת מסופקים בתוך 7–10 ימי עסקים.`
    );
  }

  if (q.includes('אחריות') || q.includes('החזר') || q.includes('החלפה') || q.includes('ביטול')) {
    sections.push(
      `אחריות והחזרות:\n• כל המוצרים מקוריים ומגיעים עם אחריות יבואן רשמי בישראל (12 עד 36 חודשים, כמפורט בכרטיס המוצר).\n• ביטול עסקה והחזרת מוצר סגור באריזתו המקורית מתאפשרים עד 14 ימים ממועד הקבלה בהתאם לחוק הגנת הצרכן.`
    );
  }

  if (q.includes('חשבונית') || q.includes('מע"מ') || q.includes('מעמ') || q.includes('תשלום') || q.includes('מחיר')) {
    sections.push(
      `תשלומים ומסמכי מס:\n• כל המחירים בחנות כוללים מע"מ 18% כחוק.\n• עם קליטת ההזמנה במייל המכירות, המערכת מפיקה ומאמתת חשבונית מס / קבלה דיגיטלית רשמית ביישור עברי.`
    );
  }

  if (sections.length > 0) {
    return sections.join('\n\n');
  }

  return `אני עדן, הנציגה הדיגיטלית של ${BUSINESS_INFO.brandName}. אשמח לעזור לך עם:\n• מפרט מלא, משקל ומידות של מוצרים מהקטלוג (כגון iPhone 16 Pro, Samsung S25 Ultra, ThinkPad X1, אוזניות Sony XM5)\n• זמינות מלאי ואחריות יבואן רשמי\n• שעות פעילות (${BUSINESS_INFO.hours}), משלוחים, החזרות וחשבוניות מס.\n\nכתוב לי שם מוצר או שאלה ספציפית, או לחץ על הקישור למעבר ישיר לשיחה איתי בטלגרם.`;
}
