import React, { useMemo, useState } from 'react';
import {
  X,
  Mail,
  Copy,
  Check,
  Trash2,
  Plus,
  Minus,
  ArrowLeft,
} from 'lucide-react';
import ProductVisual from './ProductVisual';
import { getAppSettings } from '../config/appConfig';
import { formatILS, generateOrderNumber } from '../utils/formatters';
import { buildOrderEmailData } from '../utils/orderEmail';

export default function OrderCheckoutModal({
  isOpen,
  onClose,
  selectedItems,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}) {
  const settings = getAppSettings();
  const [orderNumber] = useState(() => generateOrderNumber());
  const [customer, setCustomer] = useState({
    fullName: '',
    phone: '',
    email: '',
    shippingMethod: 'שליח עד הבית',
    address: '',
  });
  const [showHtmlPreview, setShowHtmlPreview] = useState(false);
  const [copiedHtml, setCopiedHtml] = useState(false);
  const [submittedNotice, setSubmittedNotice] = useState(false);

  const emailData = useMemo(() => {
    return buildOrderEmailData({
      customer: {
        ...customer,
        fullName: customer.fullName || 'לקוח/ה',
        phone: customer.phone || 'לא צוין',
        email: customer.email || 'לא צוין',
      },
      items: selectedItems,
      orderNumber,
      salesEmail: settings.salesEmail,
    });
  }, [customer, selectedItems, orderNumber, settings.salesEmail]);

  if (!isOpen) return null;

  const isFormValid =
    selectedItems.length > 0 &&
    customer.fullName.trim().length >= 2 &&
    customer.phone.trim().length >= 7 &&
    customer.email.includes('@');

  const handleOpenGmailOrder = (e) => {
    e.preventDefault();
    if (!isFormValid) return;
    setSubmittedNotice(true);
    window.open(emailData.gmailUrl, '_blank', 'noopener,noreferrer');
  };

  const handleCopyRichHtml = async () => {
    try {
      if (navigator.clipboard && window.ClipboardItem) {
        const htmlBlob = new Blob([emailData.html], { type: 'text/html' });
        const textBlob = new Blob([emailData.plainBody], { type: 'text/plain' });
        await navigator.clipboard.write([
          new window.ClipboardItem({ 'text/html': htmlBlob, 'text/plain': textBlob }),
        ]);
      } else {
        await navigator.clipboard.writeText(emailData.html);
      }
      setCopiedHtml(true);
      setTimeout(() => setCopiedHtml(false), 2500);
    } catch {
      setCopiedHtml(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="סיכום והזמנה ב-Gmail"
      className="fixed inset-0 z-50 bg-black/35 flex justify-start"
      onClick={onClose}
      dir="rtl"
    >
      <div
        className="w-full max-w-2xl bg-white h-full overflow-y-auto border-l border-[#e6e7e6] flex flex-col justify-between"
        onClick={(e) => e.stopPropagation()}
      >
        <div>
          <div className="px-6 md:px-8 py-5 border-b border-[#e6e7e6] flex items-center justify-between sticky top-0 bg-white z-10">
            <div>
              <h2 className="font-editorial text-2xl md:text-3xl font-medium text-[#434c4e]">
                סיכום והזמנה דרך Gmail
              </h2>
              <p className="text-xs text-[#697071] mt-0.5 font-medium">
                מספר הזמנה זמני:{' '}
                <span className="ltr-isolate font-mono text-[#434c4e]">{orderNumber}</span>
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 border border-[#d5d6d6] flex items-center justify-center text-[#595d5a] hover:text-[#434c4e] hover:border-[#434c4e] cursor-pointer"
              aria-label="סגור סל הזמנה"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-6 md:p-8 space-y-8">
            {selectedItems.length === 0 ? (
              <div className="py-16 text-center bg-[#f9f9f7] border border-[#e6e7e6] p-8">
                <p className="font-editorial text-2xl text-[#434c4e]">רשימת ההזמנה ריקה כרגע</p>
                <p className="text-sm text-[#697071] mt-2">
                  סמנו מוצר אחד או יותר מהקטלוג כדי לעבור ישירות להזמנה ב-Gmail מול מחלקת המכירות.
                </p>
                <button type="button" onClick={onClose} className="btn-nama mt-6">
                  <span>חזרה לקטלוג המוצרים</span>
                  <ArrowLeft className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <>
                {/* Selected Items List */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-[#434c4e]">
                      מוצרים שנבחרו ({selectedItems.length})
                    </h3>
                    <button
                      type="button"
                      onClick={onClearCart}
                      className="text-xs font-medium text-[#7a7d7b] hover:text-[#c14e7c] cursor-pointer"
                    >
                      נקה רשימה
                    </button>
                  </div>

                  <div className="divide-y divide-[#e6e7e6] border-y border-[#e6e7e6]">
                    {selectedItems.map((item) => (
                      <div key={item.id} className="py-4 flex items-center gap-4">
                        <ProductVisual product={item} className="w-20 h-20 shrink-0" />
                        <div className="flex-1 min-w-0">
                          <div className="font-editorial text-lg font-medium text-[#434c4e] truncate">
                            {item.Name}
                          </div>
                          <div className="text-xs text-[#7a7d7b] mt-0.5">
                            מזהה מוצר: <span className="ltr-isolate font-mono">{item.id}</span>
                          </div>
                          <div className="text-sm font-medium text-[#434c4e] mt-1 tabular-nums-il">
                            {formatILS(item.Price)}
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.id, item.quantity - 1)}
                            className="w-7 h-7 border border-[#d5d6d6] flex items-center justify-center text-[#595d5a] hover:border-[#28724f] cursor-pointer"
                            aria-label="הפחת כמות"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-6 text-center text-sm font-medium tabular-nums-il">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.id, item.quantity + 1)}
                            className="w-7 h-7 border border-[#d5d6d6] flex items-center justify-center text-[#595d5a] hover:border-[#28724f] cursor-pointer"
                            aria-label="הוסף כמות"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.id)}
                            className="p-1.5 text-[#7a7d7b] hover:text-[#c14e7c] cursor-pointer mr-1"
                            aria-label="הסר מוצר"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="bg-[#f9f9f7] p-4 flex items-center justify-between text-sm">
                    <span className="text-[#595d5a] font-medium">סה"כ להזמנה (כולל 18% מע"מ):</span>
                    <span className="font-editorial text-2xl font-medium text-[#28724f] tabular-nums-il">
                      {formatILS(emailData.subtotal)}
                    </span>
                  </div>
                </div>

                {/* Customer Details Form */}
                <form id="order-email-form" onSubmit={handleOpenGmailOrder} className="space-y-4">
                  <h3 className="text-sm font-semibold text-[#434c4e]">
                    פרטי לקוח למילוי אוטומטי בהזמנה
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-[#595d5a] mb-1.5">שם מלא *</label>
                      <input
                        type="text"
                        required
                        value={customer.fullName}
                        onChange={(e) => setCustomer((p) => ({ ...p, fullName: e.target.value }))}
                        placeholder="ישראל ישראלי"
                        className="w-full bg-[#f9f9f9] border border-[#d5d6d6] px-4 py-2.5 text-sm text-[#434c4e] focus:outline-none focus:border-[#28724f]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#595d5a] mb-1.5">טלפון נייד *</label>
                      <input
                        type="tel"
                        required
                        dir="ltr"
                        value={customer.phone}
                        onChange={(e) => setCustomer((p) => ({ ...p, phone: e.target.value }))}
                        placeholder="050-0000000"
                        className="w-full bg-[#f9f9f9] border border-[#d5d6d6] px-4 py-2.5 text-sm text-[#434c4e] text-right focus:outline-none focus:border-[#28724f]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#595d5a] mb-1.5">כתובת מייל *</label>
                      <input
                        type="email"
                        required
                        dir="ltr"
                        value={customer.email}
                        onChange={(e) => setCustomer((p) => ({ ...p, email: e.target.value }))}
                        placeholder="name@example.com"
                        className="w-full bg-[#f9f9f9] border border-[#d5d6d6] px-4 py-2.5 text-sm text-[#434c4e] text-right focus:outline-none focus:border-[#28724f]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#595d5a] mb-1.5">אופן אספקה</label>
                      <select
                        value={customer.shippingMethod}
                        onChange={(e) =>
                          setCustomer((p) => ({ ...p, shippingMethod: e.target.value }))
                        }
                        className="w-full bg-[#f9f9f9] border border-[#d5d6d6] px-4 py-2.5 text-sm text-[#434c4e] focus:outline-none focus:border-[#28724f]"
                      >
                        <option value="שליח עד הבית">שליח עד הבית</option>
                        <option value="איסוף עצמי - תל אביב">איסוף עצמי (תל אביב)</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#595d5a] mb-1.5">
                      כתובת למשלוח / הערות (אופציונלי)
                    </label>
                    <input
                      type="text"
                      value={customer.address}
                      onChange={(e) => setCustomer((p) => ({ ...p, address: e.target.value }))}
                      placeholder="רחוב, מספר בית, עיר"
                      className="w-full bg-[#f9f9f9] border border-[#d5d6d6] px-4 py-2.5 text-sm text-[#434c4e] focus:outline-none focus:border-[#28724f]"
                    />
                  </div>
                </form>

                {/* HTML Preview Toggle */}
                <div className="border border-[#e6e7e6]">
                  <button
                    type="button"
                    onClick={() => setShowHtmlPreview((v) => !v)}
                    className="w-full px-4 py-3 bg-[#f9f9f9] flex items-center justify-between text-xs font-medium text-[#434c4e] cursor-pointer"
                  >
                    <span>תצוגה מקדימה של גוף המייל המעוצב בפורמט RTL HTML</span>
                    <span className="text-[#28724f] underline">
                      {showHtmlPreview ? 'הסתר תצוגה' : 'הצג תצוגת HTML'}
                    </span>
                  </button>
                  {showHtmlPreview && (
                    <div className="p-4 bg-[#f9f9f7] border-t border-[#e6e7e6]">
                      <div
                        className="bg-white border border-[#e6e7e6] overflow-x-auto"
                        dangerouslySetInnerHTML={{ __html: emailData.html }}
                      />
                    </div>
                  )}
                </div>

                {submittedNotice && (
                  <div className="p-4 bg-[#f1f8f3] border border-[#bed5ca] text-xs font-medium text-[#28724f] leading-relaxed">
                    חלון כתיבת המייל ב-Gmail נפתח עם פרטי ההזמנה לכתובת{' '}
                    <span className="ltr-isolate font-mono">{settings.salesEmail}</span>. ניתן ללחוץ
                    על שלח ב-Gmail לסיום ההזמנה.
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Bottom Action: Single Gmail Default CTA */}
        {selectedItems.length > 0 && (
          <div className="p-6 md:p-8 border-t border-[#e6e7e6] bg-white space-y-3 sticky bottom-0">
            <button
              type="submit"
              form="order-email-form"
              disabled={!isFormValid}
              className="w-full btn-nama-kale"
            >
              <Mail className="w-4 h-4" />
              <span>מעבר להזמנה</span>
              <ArrowLeft className="w-4 h-4" />
            </button>

            <div className="flex items-center justify-between text-xs text-[#697071] pt-1">
              <span>
                מועבר אוטומטית ל-Gmail אל:{' '}
                <span className="ltr-isolate font-medium">{settings.salesEmail}</span>
              </span>
              <button
                type="button"
                onClick={handleCopyRichHtml}
                className="inline-flex items-center gap-1.5 font-medium text-[#434c4e] hover:text-[#28724f] cursor-pointer"
              >
                {copiedHtml ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#28724f]" />
                    <span className="text-[#28724f]">גוף ה-HTML הועתק ללוח</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>העתק תבנית HTML מעוצבת</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
