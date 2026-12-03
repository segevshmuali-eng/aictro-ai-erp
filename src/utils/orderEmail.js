import { BUSINESS_INFO } from '../config/appConfig';
import { formatDateIL, formatILS } from './formatters';

export function buildProductLink(product) {
  const base = window.location.origin + window.location.pathname;
  return `${base}#product=${encodeURIComponent(product.id)}`;
}

export function buildOrderEmailData({ customer, items, orderNumber, salesEmail }) {
  const subtotal = items.reduce((sum, item) => sum + Number(item.Price || 0) * item.quantity, 0);
  const beforeVat = Math.round((subtotal / 1.18) * 100) / 100;
  const vat = Math.round((subtotal - beforeVat) * 100) / 100;
  const todayHe = formatDateIL(new Date().toISOString());

  const rowsHtml = items
    .map((item) => {
      const productLink = buildProductLink(item);
      const officialUrl = item.ProductUrl
        ? `${item.ProductUrl}${item.ProductUrl.includes('?') ? '&' : '?'}recordId=${encodeURIComponent(item.id)}`
        : productLink;
      const lineTotal = Number(item.Price || 0) * item.quantity;
      return `
        <tr>
          <td style="padding:12px;border-bottom:1px solid #e6e7e6;text-align:right;">
            <div style="font-weight:600;color:#434c4e;">${escapeHtml(item.Name)}</div>
            <div style="font-size:12px;color:#697071;margin-top:2px;">מזהה רשומה: <span dir="ltr" style="display:inline-block;">${escapeHtml(item.id)}</span> &bull; מק"ט: <span dir="ltr" style="display:inline-block;">${escapeHtml(item.SKU || '-')}</span></div>
            <div style="margin-top:4px;font-size:12px;">
              <a href="${escapeHtml(productLink)}" style="color:#28724f;text-decoration:underline;">קישור למוצר בחנות</a>
              &nbsp;|&nbsp;
              <a href="${escapeHtml(officialUrl)}" style="color:#595d5a;text-decoration:underline;">קישור קטלוג (ID)</a>
            </div>
          </td>
          <td style="padding:12px;border-bottom:1px solid #e6e7e6;text-align:center;">${item.quantity}</td>
          <td style="padding:12px;border-bottom:1px solid #e6e7e6;text-align:left;">${formatILS(item.Price)}</td>
          <td style="padding:12px;border-bottom:1px solid #e6e7e6;text-align:left;font-weight:600;">${formatILS(lineTotal)}</td>
        </tr>`;
    })
    .join('');

  const html = `<!DOCTYPE html>
<html dir="rtl" lang="he">
<head>
  <meta charset="UTF-8" />
  <title>הזמנה חדשה ${escapeHtml(orderNumber)}</title>
</head>
<body style="margin:0;padding:24px;background-color:#f9f9f7;font-family:Arial,Heebo,sans-serif;color:#434c4e;direction:rtl;">
  <div style="max-width:680px;margin:0 auto;background:#ffffff;border:1px solid #e6e7e6;padding:32px;">
    <div style="border-bottom:2px solid #28724f;padding-bottom:16px;margin-bottom:24px;display:flex;justify-content:space-between;">
      <div>
        <div style="font-size:12px;letter-spacing:0.08em;color:#28724f;font-weight:700;">${BUSINESS_INFO.brandName}</div>
        <h1 style="margin:6px 0 0;font-size:24px;font-weight:400;color:#434c4e;">בקשת הזמנה חדשה מהחנות הדיגיטלית</h1>
      </div>
      <div style="text-align:left;font-size:13px;color:#595d5a;">
        <div><strong>מספר הזמנה:</strong> <span dir="ltr">${escapeHtml(orderNumber)}</span></div>
        <div><strong>תאריך:</strong> ${todayHe}</div>
      </div>
    </div>

    <div style="background:#f7f7f7;padding:16px 20px;margin-bottom:24px;">
      <div style="font-size:14px;font-weight:600;margin-bottom:8px;color:#434c4e;">פרטי הלקוח</div>
      <table style="width:100%;font-size:14px;border-collapse:collapse;">
        <tr><td style="padding:3px 0;color:#697071;width:130px;">שם מלא:</td><td style="font-weight:500;">${escapeHtml(customer.fullName)}</td></tr>
        <tr><td style="padding:3px 0;color:#697071;">טלפון:</td><td dir="ltr" style="text-align:right;">${escapeHtml(customer.phone)}</td></tr>
        <tr><td style="padding:3px 0;color:#697071;">דוא"ל:</td><td dir="ltr" style="text-align:right;">${escapeHtml(customer.email)}</td></tr>
        <tr><td style="padding:3px 0;color:#697071;">אופן אספקה:</td><td>${escapeHtml(customer.shippingMethod || 'שליח עד הבית')}</td></tr>
        ${customer.address ? `<tr><td style="padding:3px 0;color:#697071;">כתובת:</td><td>${escapeHtml(customer.address)}</td></tr>` : ''}
      </table>
    </div>

    <table style="width:100%;border-collapse:collapse;font-size:14px;margin-bottom:20px;">
      <thead>
        <tr style="background:#f9f9f9;border-bottom:1px solid #d5d6d6;">
          <th style="padding:10px 12px;text-align:right;font-weight:600;">מוצר וקישור מזהה</th>
          <th style="padding:10px 12px;text-align:center;font-weight:600;">כמות</th>
          <th style="padding:10px 12px;text-align:left;font-weight:600;">מחיר יחידה</th>
          <th style="padding:10px 12px;text-align:left;font-weight:600;">סה"כ</th>
        </tr>
      </thead>
      <tbody>
        ${rowsHtml}
      </tbody>
    </table>

    <div style="border-top:1px solid #d5d6d6;padding-top:14px;text-align:left;font-size:14px;line-height:1.8;">
      <div>סכום לפני מע"מ: <strong>${formatILS(beforeVat)}</strong></div>
      <div>מע"מ (18%): <strong>${formatILS(vat)}</strong></div>
      <div style="font-size:18px;color:#28724f;margin-top:4px;">סה"כ לתשלום: <strong>${formatILS(subtotal)}</strong></div>
    </div>

    <div style="margin-top:28px;padding-top:14px;border-top:1px solid #e6e7e6;font-size:12px;color:#7a7d7b;">
      הודעה זו נוצרה אוטומטית מהחנות הדיגיטלית של ${BUSINESS_INFO.companyLegal}. סוכן המכירות יאשר את ההזמנה וישלח חשבונית מסודרת.
    </div>
  </div>
</body>
</html>`;

  const plainLines = [
    `הזמנה חדשה מהחנות הדיגיטלית — ${BUSINESS_INFO.brandName}`,
    `מספר הזמנה: ${orderNumber}`,
    `תאריך: ${todayHe}`,
    '',
    'פרטי הלקוח:',
    `שם מלא: ${customer.fullName}`,
    `טלפון: ${customer.phone}`,
    `אימייל: ${customer.email}`,
    `אופן אספקה: ${customer.shippingMethod || 'שליח עד הבית'}`,
    customer.address ? `כתובת: ${customer.address}` : '',
    '',
    'פריטים שנבחרו (כולל מזהה ID בטבלת Products):',
    ...items.map(
      (item, idx) =>
        `${idx + 1}. ${item.Name} x${item.quantity} — ${formatILS(Number(item.Price || 0) * item.quantity)}\n   מזהה ID: ${item.id} | מק"ט: ${item.SKU || '-'}\n   קישור מוצר: ${buildProductLink(item)}`
    ),
    '',
    `סה"כ לפני מע"מ: ${formatILS(beforeVat)}`,
    `מע"מ (18%): ${formatILS(vat)}`,
    `סה"כ לתשלום: ${formatILS(subtotal)}`,
  ].filter((line) => line !== undefined);

  const subject = `הזמנה חדשה ${orderNumber} — ${customer.fullName} (${items.length} פריטים)`;
  const plainBody = plainLines.join('\n');
  const mailtoUrl = `mailto:${encodeURIComponent(salesEmail)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(plainBody)}`;
  const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(salesEmail)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(plainBody)}`;

  return {
    subject,
    html,
    plainBody,
    mailtoUrl,
    gmailUrl,
    subtotal,
    beforeVat,
    vat,
  };
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
