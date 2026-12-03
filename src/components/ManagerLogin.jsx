import React, { useState } from 'react';
import { ShieldCheck, ArrowRight, Lock, Mail, Loader2 } from 'lucide-react';
import BrandLogo from './BrandLogo';
import { sendOtp, verifyOtp } from '../services/n8nApi';

export default function ManagerLogin({ onAuthenticated, onBackToStore }) {
  const [step, setStep] = useState('phone'); // 'phone' | 'code'
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [infoMessage, setInfoMessage] = useState('');

  const handleSendOtp = async (e) => {
    e.preventDefault();
    if (!phone.trim()) return;
    setError('');
    setInfoMessage('');
    setLoading(true);
    try {
      const res = await sendOtp(phone.trim());
      setInfoMessage(res.message || 'קוד אימות חד-פעמי נשלח לתיבת המייל המורשית של המנהל.');
      setStep('code');
    } catch (err) {
      setError(err.message || 'שליחת קוד האימות נכשלה. ודאו שהמספר מורשה לגישת מנהל.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (!code.trim()) return;
    setError('');
    setLoading(true);
    try {
      const res = await verifyOtp(phone.trim(), code.trim());
      if (res.authenticated || res.ok) {
        onAuthenticated({
          phone: phone.trim(),
          verifiedAt: res.verifiedAt || new Date().toISOString(),
        });
      } else {
        setError(res.error || 'קוד האימות שגוי או שפג תוקפו.');
      }
    } catch (err) {
      setError(err.message || 'קוד האימות שגוי או שפג תוקפו.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f9f9f7] flex flex-col justify-between" dir="rtl">
      {/* Minimal Header */}
      <header className="bg-white border-b border-[#e6e7e6]">
        <div className="nama-container h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <BrandLogo size="sm" />
            <span className="text-xs font-medium px-3 py-1 border border-[#d5d6d6] text-[#595d5a]">
              פורטל מנהל מאובטח
            </span>
          </div>
          <button type="button" onClick={onBackToStore} className="btn-link-nama text-sm">
            <ArrowRight className="w-4 h-4" />
            <span>חזרה לחנות</span>
          </button>
        </div>
      </header>

      {/* Center 2FA Card */}
      <main className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-white border border-[#e6e7e6] p-8 md:p-10">
          <div className="w-11 h-11 bg-[#f1f8f3] border border-[#bed5ca] flex items-center justify-center text-[#28724f] mb-6">
            <Lock className="w-5 h-5" />
          </div>

          <h1 className="font-editorial text-3xl font-medium text-[#434c4e]">
            כניסה מאובטחת למנהל
          </h1>
          <p className="text-sm text-[#595d5a] mt-2 leading-relaxed">
            הגישה לאזור הניהול מוגנת באימות דו-שלבי (2FA). לאחר אימות מספר הטלפון המורשה, קוד
            אימות חד-פעמי יישלח ישירות לתיבת המייל של בעל העסק.
          </p>

          {error && (
            <div className="mt-5 p-3.5 bg-[#fdf2f4] border border-[#c14e7c]/40 text-xs text-[#9e2f5b]">
              {error}
            </div>
          )}

          {infoMessage && (
            <div className="mt-5 p-3.5 bg-[#f1f8f3] border border-[#bed5ca] text-xs text-[#28724f]">
              {infoMessage}
            </div>
          )}

          {step === 'phone' ? (
            <form onSubmit={handleSendOtp} className="mt-6 space-y-5">
              <div>
                <label className="block text-xs text-[#595d5a] mb-2">
                  מספר נייד מורשה לזיהוי מנהל (הקוד יישלח למייל)
                </label>
                <div className="relative">
                  <input
                    type="tel"
                    required
                    dir="ltr"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="050-0000000"
                    className="w-full bg-[#f9f9f9] border border-[#d5d6d6] px-4 py-3 text-sm text-[#434c4e] text-right focus:outline-none focus:border-[#28724f]"
                  />
                  <Mail className="w-4 h-4 text-[#7a7d7b] absolute left-3.5 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              <button type="submit" disabled={loading || !phone.trim()} className="w-full btn-nama-kale">
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>שולח קוד אימות למייל...</span>
                  </>
                ) : (
                  <span>שליחת קוד אימות למייל</span>
                )}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="mt-6 space-y-5">
              <div>
                <label className="block text-xs text-[#595d5a] mb-2">
                  הזינו את קוד האימות בן 6 הספרות שנשלח אליך
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  dir="ltr"
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                  placeholder="000000"
                  className="w-full bg-[#f9f9f9] border border-[#d5d6d6] px-4 py-3 text-center text-xl tracking-[0.4em] font-mono text-[#434c4e] focus:outline-none focus:border-[#28724f]"
                />
              </div>

              <button type="submit" disabled={loading || code.length < 4} className="w-full btn-nama-kale">
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>מאמת קוד...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    <span>אמת והיכנס לפורטל המנהל</span>
                  </>
                )}
              </button>

              <div className="flex items-center justify-between text-xs pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setStep('phone');
                    setCode('');
                    setError('');
                  }}
                  className="text-[#595d5a] hover:text-[#434c4e] underline cursor-pointer"
                >
                  שינוי מספר טלפון
                </button>
                <button
                  type="button"
                  onClick={handleSendOtp}
                  disabled={loading}
                  className="text-[#28724f] hover:underline cursor-pointer"
                >
                  שליחת קוד חדש
                </button>
              </div>
            </form>
          )}
        </div>
      </main>

      <footer className="py-5 text-center text-xs text-[#7a7d7b]">
        אימות דו-שלבי מאובטח • ללא שמירת מפתחות API או סודות בדפדפן
      </footer>
    </div>
  );
}
