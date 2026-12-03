const STORAGE_KEYS = {
  WEBHOOK_URL: 'ai_el_webhook_url',
  VERIFY_INVOICES_URL: 'ai_el_verify_invoices_url',
  SALES_EMAIL: 'ai_el_sales_email',
  EDEN_TELEGRAM_URL: 'ai_el_eden_telegram_url',
  NETA_TELEGRAM_URL: 'ai_el_neta_telegram_url',
  EDEN_CHAT_WEBHOOK_URL: 'ai_el_eden_chat_webhook_url',
};

const safeGetStorage = (key, fallback = '') => {
  try {
    const val = window.localStorage.getItem(key);
    return val !== null && val.trim() !== '' ? val.trim() : fallback;
  } catch {
    return fallback;
  }
};

export function getAppSettings() {
  return {
    webhookUrl: safeGetStorage(
      STORAGE_KEYS.WEBHOOK_URL,
      import.meta.env.VITE_N8N_WEBHOOK_URL ||
        'https://segevshmueli1.app.n8n.cloud/webhook/ai-electronics/api'
    ),
    verifyInvoicesUrl: safeGetStorage(
      STORAGE_KEYS.VERIFY_INVOICES_URL,
      import.meta.env.VITE_N8N_VERIFY_INVOICES_URL ||
        'https://segevshmueli1.app.n8n.cloud/webhook/ai-electronics/verify-invoices'
    ),
    salesEmail: safeGetStorage(
      STORAGE_KEYS.SALES_EMAIL,
      import.meta.env.VITE_SALES_EMAIL || 'segevshmuali@gmail.com'
    ),
    edenTelegramUrl: safeGetStorage(
      STORAGE_KEYS.EDEN_TELEGRAM_URL,
      import.meta.env.VITE_EDEN_TELEGRAM_URL || 'https://t.me/'
    ),
    netaTelegramUrl: safeGetStorage(
      STORAGE_KEYS.NETA_TELEGRAM_URL,
      import.meta.env.VITE_NETA_TELEGRAM_URL || 'https://t.me/'
    ),
    edenChatWebhookUrl: safeGetStorage(
      STORAGE_KEYS.EDEN_CHAT_WEBHOOK_URL,
      import.meta.env.VITE_EDEN_CHAT_WEBHOOK_URL || ''
    ),
  };
}

export function saveAppSettings(next) {
  try {
    if (next.webhookUrl !== undefined) window.localStorage.setItem(STORAGE_KEYS.WEBHOOK_URL, next.webhookUrl.trim());
    if (next.verifyInvoicesUrl !== undefined)
      window.localStorage.setItem(STORAGE_KEYS.VERIFY_INVOICES_URL, next.verifyInvoicesUrl.trim());
    if (next.salesEmail !== undefined) window.localStorage.setItem(STORAGE_KEYS.SALES_EMAIL, next.salesEmail.trim());
    if (next.edenTelegramUrl !== undefined)
      window.localStorage.setItem(STORAGE_KEYS.EDEN_TELEGRAM_URL, next.edenTelegramUrl.trim());
    if (next.netaTelegramUrl !== undefined)
      window.localStorage.setItem(STORAGE_KEYS.NETA_TELEGRAM_URL, next.netaTelegramUrl.trim());
    if (next.edenChatWebhookUrl !== undefined)
      window.localStorage.setItem(STORAGE_KEYS.EDEN_CHAT_WEBHOOK_URL, next.edenChatWebhookUrl.trim());
  } catch {
    // ignore storage errors
  }
}

export const BUSINESS_INFO = {
  brandName: 'AIctro',
  brandEn: 'AIctro',
  companyLegal: 'AIctro אלקטרוניקה בע"מ',
  businessId: '515-678-923',
  address: 'רחוב הברזל 30, תל אביב',
  phone: '03-555-1234',
  supportEmail: 'support@ai-electronics.co.il',
  billingEmail: 'billing@ai-electronics.co.il',
  hours: 'א׳–ה׳ 09:00–18:00, ו׳ 09:00–13:00',
};
