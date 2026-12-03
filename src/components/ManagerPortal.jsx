import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  LayoutDashboard,
  Table2,
  Bot,
  Settings,
  LogOut,
  RefreshCw,
  ArrowRight,
  Plus,
  Pencil,
  Trash2,
  ExternalLink,
  AlertTriangle,
  CheckCircle2,
  Send,
  FileText,
  X,
  Search,
  Sparkles,
  Loader2,
} from 'lucide-react';
import BrandLogo from './BrandLogo';
import { TABLES_SCHEMA, getTableSchema } from '../config/tablesSchema';
import { getAppSettings, saveAppSettings } from '../config/appConfig';
import {
  createRecord,
  deleteRecord,
  fetchDashboardData,
  listTable,
  sendManagerChat,
  triggerInvoiceVerification,
  updateRecord,
} from '../services/n8nApi';
import { formatDateIL, formatILS } from '../utils/formatters';

const NETA_PROMPTS = [
  'תני לי סיכום מכירות, הכנסות וחשבוניות פתוחות להיום',
  'השווי הכנסות מול הוצאות ודווחי על חריגות',
  'צרי משימה חדשה לדנה לוי לבדוק מלאי אביזרים עד מחר',
  'הציגי את כל ההזמנות והלידים הפתוחים השבוע',
];

export default function ManagerPortal({
  authSession,
  onLogout,
  onBackToStore,
  onProductsChanged,
}) {
  const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard' | 'tables' | 'neta'
  const [dashboard, setDashboard] = useState(null);
  const [dashLoading, setDashLoading] = useState(true);
  const [dashError, setDashError] = useState('');

  // Table CRUD state
  const [selectedTableKey, setSelectedTableKey] = useState('Products');
  const [records, setRecords] = useState([]);
  const [tableLoading, setTableLoading] = useState(false);
  const [tableError, setTableError] = useState('');
  const [tableSearch, setTableSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('הכל');
  const [formModal, setFormModal] = useState({ open: false, mode: 'create', record: null });
  const [formValues, setFormValues] = useState({});
  const [savingRecord, setSavingRecord] = useState(false);
  const [verifyingInvoices, setVerifyingInvoices] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  // Neta Chat state
  const [chatMessages, setChatMessages] = useState([
    {
      id: 'neta-welcome',
      sender: 'neta',
      text: 'שלום! אני נטע, היועצת העסקית שלך. אפשר לשאול אותי על הכנסות, חשבוניות פתוחות, ביצועי מכירות וסיכונים, או לתת פקודות ניהול כמו מחיקת מוצר, הוספת משימה לעובד או תיאום פגישה ביומן.',
    },
  ]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const chatEndRef = useRef(null);

  // Settings Modal
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settingsDraft, setSettingsDraft] = useState(() => getAppSettings());

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 4000);
  };

  const loadDashboard = async () => {
    setDashLoading(true);
    setDashError('');
    try {
      const data = await fetchDashboardData();
      setDashboard(data);
    } catch (err) {
      setDashError(err.message || 'שגיאה בטעינת נתוני לוח הבקרה');
    } finally {
      setDashLoading(false);
    }
  };

  const loadTable = async (tableKey = selectedTableKey) => {
    setTableLoading(true);
    setTableError('');
    try {
      const rows = await listTable(tableKey);
      setRecords(rows);
      if (tableKey === 'Products' && onProductsChanged) {
        onProductsChanged(rows);
      }
    } catch (err) {
      setTableError(err.message || `שגיאה בטעינת טבלת ${tableKey}`);
    } finally {
      setTableLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  useEffect(() => {
    if (activeTab === 'tables') {
      loadTable(selectedTableKey);
      setStatusFilter('הכל');
      setTableSearch('');
    }
  }, [activeTab, selectedTableKey]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, activeTab]);

  const currentSchema = useMemo(() => getTableSchema(selectedTableKey), [selectedTableKey]);

  const availableStatuses = useMemo(() => {
    if (!currentSchema.statusField) return [];
    const set = new Set(
      records.map((r) => r[currentSchema.statusField]).filter(Boolean)
    );
    return ['הכל', ...Array.from(set)];
  }, [records, currentSchema]);

  const filteredRecords = useMemo(() => {
    return records.filter((rec) => {
      if (
        statusFilter !== 'הכל' &&
        currentSchema.statusField &&
        rec[currentSchema.statusField] !== statusFilter
      ) {
        return false;
      }
      if (tableSearch.trim()) {
        const q = tableSearch.toLowerCase();
        const combined = Object.values(rec).join(' ').toLowerCase();
        if (!combined.includes(q)) return false;
      }
      return true;
    });
  }, [records, statusFilter, tableSearch, currentSchema]);

  const openCreateModal = () => {
    const initial = {};
    currentSchema.columns.forEach((col) => {
      initial[col.key] = col.type === 'boolean' ? true : '';
    });
    setFormValues(initial);
    setFormModal({ open: true, mode: 'create', record: null });
  };

  const openEditModal = (rec) => {
    const initial = {};
    currentSchema.columns.forEach((col) => {
      initial[col.key] = rec[col.key] ?? (col.type === 'boolean' ? false : '');
    });
    setFormValues(initial);
    setFormModal({ open: true, mode: 'edit', record: rec });
  };

  const handleSaveRecord = async (e) => {
    e.preventDefault();
    setSavingRecord(true);
    try {
      const payload = {};
      currentSchema.columns.forEach((col) => {
        const val = formValues[col.key];
        if (col.type === 'number') {
          if (val !== '' && val !== null && val !== undefined) {
            payload[col.key] = Number(val);
          }
        } else if (col.type === 'boolean') {
          payload[col.key] = Boolean(val);
        } else if (val !== '' && val !== undefined) {
          payload[col.key] = val;
        }
      });

      if (formModal.mode === 'create') {
        await createRecord(selectedTableKey, payload);
        showToast(`רשומה חדשה נוספה בהצלחה לטבלת ${currentSchema.shortLabel}`);
      } else {
        await updateRecord(selectedTableKey, formModal.record.id, payload);
        showToast(`הרשומה עודכנה בהצלחה בטבלת ${currentSchema.shortLabel}`);
      }
      setFormModal({ open: false, mode: 'create', record: null });
      await Promise.all([loadTable(selectedTableKey), loadDashboard()]);
    } catch (err) {
      alert(err.message || 'שגיאה בשמירת הרשומה');
    } finally {
      setSavingRecord(false);
    }
  };

  const handleDeleteRecord = async (rec) => {
    const title = rec[currentSchema.primaryField] || rec.id;
    if (!window.confirm(`למחוק את "${title}" מטבלת ${currentSchema.shortLabel}?`)) return;
    try {
      await deleteRecord(selectedTableKey, rec.id);
      showToast(`הרשומה "${title}" נמחקה בהצלחה`);
      await Promise.all([loadTable(selectedTableKey), loadDashboard()]);
    } catch (err) {
      alert(err.message || 'שגיאה במחיקת הרשומה');
    }
  };

  const handleRunInvoiceVerification = async () => {
    setVerifyingInvoices(true);
    try {
      await triggerInvoiceVerification();
      showToast('תהליך אימות והפקת חשבוניות הורץ בהצלחה');
      await loadDashboard();
      if (activeTab === 'tables') await loadTable(selectedTableKey);
    } catch (err) {
      showToast(`שגיאה בהרצת אימות חשבוניות: ${err.message}`);
    } finally {
      setVerifyingInvoices(false);
    }
  };

  const handleSendNeta = async (customText) => {
    const text = (customText ?? chatInput).trim();
    if (!text || chatLoading) return;

    setChatMessages((prev) => [...prev, { id: `m-${Date.now()}`, sender: 'manager', text }]);
    if (!customText) setChatInput('');
    setChatLoading(true);

    try {
      const reply = await sendManagerChat(text, `portal-${authSession?.phone || 'owner'}`);
      setChatMessages((prev) => [
        ...prev,
        { id: `n-${Date.now()}`, sender: 'neta', text: reply },
      ]);
      // Refresh live business data after Neta executes actions
      loadDashboard();
      if (activeTab === 'tables') loadTable(selectedTableKey);
      listTable('Products')
        .then((prods) => onProductsChanged && onProductsChanged(prods))
        .catch(() => {});
    } catch (err) {
      setChatMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          sender: 'neta',
          text: `שגיאה בתקשורת עם נטע: ${err.message}`,
        },
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  const handleSaveSettings = (e) => {
    e.preventDefault();
    saveAppSettings(settingsDraft);
    setSettingsOpen(false);
    showToast('הגדרות החיבור נשמרו');
    loadDashboard();
  };

  const maxLeadCount = Math.max(
    1,
    ...(dashboard?.leadsByStatus?.map((l) => l.count) || [1])
  );

  return (
    <div className="min-h-screen bg-[#f9f9f7] text-[#434c4e] flex flex-col" dir="rtl">
      {/* Top Admin Header */}
      <header className="bg-white border-b border-[#e6e7e6] sticky top-0 z-30">
        <div className="nama-container h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-3">
              <BrandLogo size="sm" />
              <span className="text-[11px] font-medium px-2.5 py-0.5 bg-[#f1f8f3] border border-[#bed5ca] text-[#28724f]">
                ניהול מאובטח 2FA
              </span>
            </div>

            <nav className="hidden md:flex items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveTab('dashboard')}
                className={`px-4 py-2 text-sm font-medium inline-flex items-center gap-2 cursor-pointer transition-colors ${
                  activeTab === 'dashboard'
                    ? 'bg-[#28724f] text-white'
                    : 'text-[#595d5a] hover:bg-[#f7f7f7]'
                }`}
              >
                <LayoutDashboard className="w-4 h-4" />
                <span>לוח בקרה חי</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('tables')}
                className={`px-4 py-2 text-sm font-medium inline-flex items-center gap-2 cursor-pointer transition-colors ${
                  activeTab === 'tables'
                    ? 'bg-[#28724f] text-white'
                    : 'text-[#595d5a] hover:bg-[#f7f7f7]'
                }`}
              >
                <Table2 className="w-4 h-4" />
                <span>טבלאות וניהול</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('neta')}
                className={`px-4 py-2 text-sm font-medium inline-flex items-center gap-2 cursor-pointer transition-colors ${
                  activeTab === 'neta'
                    ? 'bg-[#28724f] text-white'
                    : 'text-[#595d5a] hover:bg-[#f7f7f7]'
                }`}
              >
                <Bot className="w-4 h-4" />
                <span>נטע • יועצת עסקית</span>
              </button>
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                loadDashboard();
                if (activeTab === 'tables') loadTable(selectedTableKey);
              }}
              className="p-2 border border-[#e6e7e6] text-[#595d5a] hover:border-[#28724f] hover:text-[#28724f] cursor-pointer"
              title="רענן נתונים"
            >
              <RefreshCw className={`w-4 h-4 ${dashLoading || tableLoading ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={() => {
                setSettingsDraft(getAppSettings());
                setSettingsOpen(true);
              }}
              className="p-2 border border-[#e6e7e6] text-[#595d5a] hover:border-[#28724f] hover:text-[#28724f] cursor-pointer"
              title="הגדרות Webhook וקישורים"
            >
              <Settings className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onBackToStore}
              className="btn-nama py-1.5 px-4 text-xs"
            >
              <ArrowRight className="w-3.5 h-3.5" />
              <span>לחנות</span>
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="p-2 text-[#7a7d7b] hover:text-[#c14e7c] cursor-pointer"
              title="יציאה"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Mobile Tabs */}
        <div className="md:hidden border-t border-[#e6e7e6] px-4 py-2 flex gap-2 overflow-x-auto">
          {[
            { id: 'dashboard', label: 'לוח בקרה' },
            { id: 'tables', label: 'טבלאות' },
            { id: 'neta', label: 'צ׳אט נטע' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-1.5 rounded-full text-xs shrink-0 ${
                activeTab === tab.id ? 'bg-[#28724f] text-white' : 'bg-[#f7f7f7] text-[#595d5a]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </header>

      {toastMsg && (
        <div className="fixed bottom-6 left-6 z-50 bg-[#28724f] text-white px-5 py-3 text-sm flex items-center gap-2 shadow-sm">
          <CheckCircle2 className="w-4 h-4" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 nama-container py-8 w-full">
        {/* TAB 1: LIVE DASHBOARD */}
        {activeTab === 'dashboard' && (
          <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <span className="text-xs text-[#28724f]">תמונת מצב עסקית בזמן אמת</span>
                <h1 className="font-editorial text-3xl md:text-4xl font-light text-[#434c4e] mt-1">
                  לוח בקרה למנהל
                </h1>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleRunInvoiceVerification}
                  disabled={verifyingInvoices}
                  className="btn-nama py-2.5 px-5 text-xs"
                >
                  {verifyingInvoices ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <FileText className="w-3.5 h-3.5" />
                  )}
                  <span>הרץ אימות והפקת חשבוניות</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('neta')}
                  className="btn-nama-kale py-2.5 px-5 text-xs"
                >
                  <Bot className="w-3.5 h-3.5" />
                  <span>התייעצות עם נטע</span>
                </button>
              </div>
            </div>

            {dashError && (
              <div className="p-4 bg-[#fdf2f4] border border-[#c14e7c]/40 text-sm text-[#9e2f5b]">
                {dashError}
              </div>
            )}

            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <KpiCard
                label="הכנסות החודש / כולל"
                value={formatILS(dashboard?.kpis?.totalRevenue ?? 0)}
                sub={`הוצאות מדווחות: ${formatILS(dashboard?.kpis?.totalExpenses ?? 0)}`}
                accent="kale"
              />
              <KpiCard
                label="מוצרים שנמכרו (היום / החודש)"
                value={`${dashboard?.kpis?.soldTodayCount ?? 0} / ${dashboard?.kpis?.soldMonthCount ?? 0}`}
                sub={`מתוך ${dashboard?.kpis?.totalOrders ?? 0} הזמנות במערכת`}
              />
              <KpiCard
                label="חשבוניות פתוחות / לא מאומתות"
                value={String(dashboard?.kpis?.openInvoicesCount ?? 0)}
                sub={`סך כולל פתוח: ${formatILS(dashboard?.kpis?.openInvoicesTotal ?? 0)}`}
                accent={(dashboard?.kpis?.openInvoicesCount ?? 0) > 0 ? 'berry' : 'default'}
              />
              <KpiCard
                label="משימות פתוחות להיום"
                value={String(dashboard?.kpis?.todayTasksCount ?? 0)}
                sub={`סה״כ לידים במערכת: ${dashboard?.kpis?.totalLeads ?? 0}`}
              />
            </div>

            {/* Middle Split: Leads Chart + Alerts + Neta Quick Widget */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Leads by Status & Revenue vs Expenses */}
              <div className="lg:col-span-7 space-y-6">
                <div className="bg-white border border-[#e6e7e6] p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="font-editorial text-2xl font-light text-[#434c4e]">
                      פילוח לידים לפי סטטוס
                    </h2>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedTableKey('Leads');
                        setActiveTab('tables');
                      }}
                      className="text-xs text-[#28724f] hover:underline cursor-pointer"
                    >
                      צפייה בכל הלידים
                    </button>
                  </div>

                  {dashboard?.leadsByStatus?.length ? (
                    <div className="space-y-4">
                      {dashboard.leadsByStatus.map((item) => (
                        <div key={item.status} className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-[#434c4e] font-medium">{item.status}</span>
                            <span className="text-[#697071] tabular-nums-il">{item.count}</span>
                          </div>
                          <div className="h-2.5 bg-[#f2f2f2] overflow-hidden">
                            <div
                              className="h-full bg-[#28724f] transition-all duration-500"
                              style={{ width: `${(item.count / maxLeadCount) * 100}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-sm text-[#697071]">אין נתוני לידים להצגה כרגע.</div>
                  )}
                </div>

                {/* Open Invoices & Document Links */}
                <div className="bg-white border border-[#e6e7e6] p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-editorial text-2xl font-light text-[#434c4e]">
                      חשבוניות אחרונות ומסמכים
                    </h2>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedTableKey('Invoices');
                        setActiveTab('tables');
                      }}
                      className="text-xs text-[#28724f] hover:underline cursor-pointer"
                    >
                      ניהול חשבוניות
                    </button>
                  </div>

                  <div className="divide-y divide-[#e6e7e6]">
                    {(dashboard?.invoices || []).slice(0, 5).map((inv) => (
                      <div key={inv.id} className="py-3 flex items-center justify-between gap-4 text-sm">
                        <div>
                          <div className="font-medium text-[#434c4e]">
                            <span className="ltr-isolate font-mono">{inv.InvoiceNumber}</span> —{' '}
                            {inv.CustomerName}
                          </div>
                          <div className="text-xs text-[#697071] mt-0.5">
                            {inv.DocumentType} • {inv.Status} • {formatDateIL(inv.Created)}
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="tabular-nums-il font-medium">{formatILS(inv.Total)}</span>
                          {inv.PdfUrl ? (
                            <a
                              href={inv.PdfUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-xs px-3 py-1 rounded-full bg-[#f1f8f3] text-[#28724f] border border-[#bed5ca]"
                            >
                              <span>מסמך</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          ) : (
                            <span className="text-[11px] px-2.5 py-1 rounded-full bg-[#f7f7f7] text-[#7a7d7b]">
                              ממתין ל-PDF
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Column: Risk Alerts + Today's Tasks */}
              <div className="lg:col-span-5 space-y-6">
                <div className="bg-white border border-[#e6e7e6] p-6">
                  <h2 className="font-editorial text-2xl font-light text-[#434c4e] mb-4">
                    התרעות סיכון וחריגות
                  </h2>
                  {dashboard?.alerts?.length ? (
                    <div className="space-y-3">
                      {dashboard.alerts.map((al, idx) => (
                        <div
                          key={idx}
                          className={`p-3.5 border text-xs leading-relaxed ${
                            al.severity === 'high'
                              ? 'bg-[#fdf2f4] border-[#c14e7c]/40 text-[#9e2f5b]'
                              : al.severity === 'medium'
                              ? 'bg-[#fff9f2] border-[#b4532a]/35 text-[#8a3e1d]'
                              : 'bg-[#f1f8f3] border-[#bed5ca] text-[#28724f]'
                          }`}
                        >
                          <div className="font-medium flex items-center gap-2">
                            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                            <span>{al.title}</span>
                          </div>
                          <div className="mt-1 opacity-90">{al.detail}</div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-4 bg-[#f1f8f3] border border-[#bed5ca] text-xs text-[#28724f]">
                      לא זוהו חריגות או סיכונים פתוחים במערכת.
                    </div>
                  )}
                </div>

                <div className="bg-white border border-[#e6e7e6] p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-editorial text-2xl font-light text-[#434c4e]">
                      משימות להיום ולביצוע
                    </h2>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedTableKey('Tasks');
                        setActiveTab('tables');
                      }}
                      className="text-xs text-[#28724f] hover:underline cursor-pointer"
                    >
                      כל המשימות
                    </button>
                  </div>
                  <div className="divide-y divide-[#e6e7e6]">
                    {(dashboard?.todayTasks || []).slice(0, 5).map((task) => (
                      <div key={task.id} className="py-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-medium text-[#434c4e]">{task.Title}</span>
                          <span
                            className={`text-[11px] px-2.5 py-0.5 rounded-full border ${
                              task.Priority === 'High'
                                ? 'border-[#c14e7c]/40 text-[#c14e7c]'
                                : 'border-[#d5d6d6] text-[#595d5a]'
                            }`}
                          >
                            {task.Priority || 'Normal'}
                          </span>
                        </div>
                        <div className="text-xs text-[#697071] mt-1">
                          אחראי: {task.AssignedTo || 'לא שויך'} • יעד:{' '}
                          {formatDateIL(task.DueDate)} • סטטוס: {task.Status}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: 11 TABLES CRUD */}
        {activeTab === 'tables' && (
          <div className="space-y-6">
            {/* Table Selector Pills */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
              {TABLES_SCHEMA.map((tbl) => {
                const active = selectedTableKey === tbl.key;
                return (
                  <button
                    key={tbl.key}
                    type="button"
                    onClick={() => setSelectedTableKey(tbl.key)}
                    className={`px-4 py-2 text-xs font-medium shrink-0 transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#28724f] text-white border border-[#28724f]'
                        : 'bg-white text-[#595d5a] border border-[#d5d6d6] hover:border-[#28724f]'
                    }`}
                  >
                    {tbl.heLabel}
                  </button>
                );
              })}
            </div>

            {/* Table Toolbar */}
            <div className="bg-white border border-[#e6e7e6] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="font-editorial text-2xl font-light text-[#434c4e]">
                  {currentSchema.heLabel}
                </h2>
                <p className="text-xs text-[#697071] mt-0.5">
                  מציג {filteredRecords.length} מתוך {records.length} רשומות
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-[#7a7d7b] absolute right-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={tableSearch}
                    onChange={(e) => setTableSearch(e.target.value)}
                    placeholder="חיפוש בטבלה..."
                    className="bg-[#f9f9f9] border border-[#d5d6d6] rounded-full pr-9 pl-4 py-2 text-xs text-[#434c4e] focus:outline-none focus:border-[#28724f]"
                  />
                </div>

                {availableStatuses.length > 1 && (
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="bg-[#f9f9f9] border border-[#d5d6d6] rounded-full px-4 py-2 text-xs text-[#434c4e] focus:outline-none focus:border-[#28724f]"
                  >
                    {availableStatuses.map((st) => (
                      <option key={st} value={st}>
                        סטטוס: {st}
                      </option>
                    ))}
                  </select>
                )}

                <button
                  type="button"
                  onClick={openCreateModal}
                  className="btn-nama-kale py-2 px-5 text-xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>הוספת רשומה</span>
                </button>
              </div>
            </div>

            {tableError && (
              <div className="p-4 bg-[#fdf2f4] border border-[#c14e7c]/40 text-xs text-[#9e2f5b]">
                {tableError}
              </div>
            )}

            {/* Data Table */}
            <div className="bg-white border border-[#e6e7e6] overflow-x-auto">
              <table className="w-full text-right text-xs md:text-sm border-collapse">
                <thead>
                  <tr className="bg-[#f9f9f9] border-b border-[#e6e7e6] text-[#595d5a]">
                    {currentSchema.tableColumns.map((colKey) => (
                      <th key={colKey} className="py-3.5 px-4 font-medium whitespace-nowrap">
                        <span className="ltr-isolate">{colKey}</span>
                      </th>
                    ))}
                    <th className="py-3.5 px-4 font-medium text-left">פעולות</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e6e7e6]">
                  {tableLoading ? (
                    <tr>
                      <td
                        colSpan={currentSchema.tableColumns.length + 1}
                        className="py-12 text-center text-[#697071]"
                      >
                        טוען נתונים מהמערכת...
                      </td>
                    </tr>
                  ) : filteredRecords.length === 0 ? (
                    <tr>
                      <td
                        colSpan={currentSchema.tableColumns.length + 1}
                        className="py-12 text-center text-[#697071]"
                      >
                        לא נמצאו רשומות תואמות.
                      </td>
                    </tr>
                  ) : (
                    filteredRecords.map((rec) => (
                      <tr key={rec.id} className="hover:bg-[#f9f9f7] transition-colors">
                        {currentSchema.tableColumns.map((colKey) => {
                          const colMeta = currentSchema.columns.find((c) => c.key === colKey);
                          const val = rec[colKey];

                          if (colKey === 'PdfUrl') {
                            return (
                              <td key={colKey} className="py-3.5 px-4 whitespace-nowrap">
                                {val ? (
                                  <a
                                    href={val}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#f1f8f3] text-[#28724f] border border-[#bed5ca] text-xs"
                                  >
                                    <span>פתיחת מסמך</span>
                                    <ExternalLink className="w-3 h-3" />
                                  </a>
                                ) : (
                                  <span className="text-[#7a7d7b]">—</span>
                                )}
                              </td>
                            );
                          }

                          if (colMeta?.type === 'boolean') {
                            return (
                              <td key={colKey} className="py-3.5 px-4 whitespace-nowrap">
                                <span
                                  className={`px-2.5 py-0.5 rounded-full text-xs ${
                                    val
                                      ? 'bg-[#f1f8f3] text-[#28724f]'
                                      : 'bg-[#f2f2f2] text-[#697071]'
                                  }`}
                                >
                                  {val ? 'כן' : 'לא'}
                                </span>
                              </td>
                            );
                          }

                          if (colMeta?.currency) {
                            return (
                              <td key={colKey} className="py-3.5 px-4 whitespace-nowrap tabular-nums-il">
                                {val !== undefined && val !== null ? formatILS(val) : '—'}
                              </td>
                            );
                          }

                          if (colKey === 'Created' || colMeta?.type === 'date') {
                            return (
                              <td key={colKey} className="py-3.5 px-4 whitespace-nowrap tabular-nums-il">
                                {formatDateIL(val)}
                              </td>
                            );
                          }

                          return (
                            <td key={colKey} className="py-3.5 px-4 max-w-[240px] truncate">
                              <span className={colMeta?.dir === 'ltr' ? 'ltr-isolate' : ''}>
                                {val !== undefined && val !== null && val !== '' ? String(val) : '—'}
                              </span>
                            </td>
                          );
                        })}

                        <td className="py-3.5 px-4 whitespace-nowrap text-left">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openEditModal(rec)}
                              className="p-1.5 text-[#595d5a] hover:text-[#28724f] cursor-pointer"
                              title="עריכה"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteRecord(rec)}
                              className="p-1.5 text-[#595d5a] hover:text-[#c14e7c] cursor-pointer"
                              title="מחיקה"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: NETA MANAGER AI CHAT */}
        {activeTab === 'neta' && (
          <div className="max-w-4xl mx-auto bg-white border border-[#e6e7e6] flex flex-col h-[calc(100vh-11rem)] min-h-[520px]">
            <div className="px-6 py-4 border-b border-[#e6e7e6] bg-[#f9f9f7] flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#28724f]" />
                  <h2 className="font-editorial text-2xl font-light text-[#434c4e]">
                    נטע — היועצת העסקית
                  </h2>
                </div>
                <p className="text-xs text-[#697071] mt-0.5">
                  מחוברת ל-Webhook של המנהל • מבצעת אנליטיקה, עריכת מוצרים, משימות ופגישות ביומן
                </p>
              </div>
              <a
                href={getAppSettings().netaTelegramUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-nama py-1.5 px-4 text-xs"
              >
                <span>טלגרם נטע</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {chatMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.sender === 'manager' ? 'justify-start' : 'justify-end'}`}
                >
                  <div
                    className={`max-w-[82%] px-5 py-3.5 text-sm whitespace-pre-line leading-relaxed ${
                      msg.sender === 'manager'
                        ? 'bg-[#28724f] text-white'
                        : 'bg-[#f7f7f7] text-[#434c4e] border border-[#e6e7e6]'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
              {chatLoading && (
                <div className="flex justify-end">
                  <div className="bg-[#f7f7f7] border border-[#e6e7e6] px-4 py-3 text-xs text-[#697071] flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#28724f] animate-pulse" />
                    <span>נטע מנתחת נתונים ומבצעת את הבקשה...</span>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            <div className="px-6 py-2.5 border-t border-[#e6e7e6] bg-[#f9f9f9] flex gap-2 overflow-x-auto no-scrollbar">
              {NETA_PROMPTS.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => handleSendNeta(p)}
                  className="shrink-0 text-xs px-3.5 py-1.5 rounded-full bg-white border border-[#d5d6d6] text-[#595d5a] hover:border-[#28724f] hover:text-[#28724f] cursor-pointer"
                >
                  {p}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendNeta();
              }}
              className="p-4 border-t border-[#e6e7e6] flex items-center gap-3"
            >
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="הקלידו שאלה עסקית או פקודת ביצוע לנטע (לדוגמה: מחקי מוצר / הקצי משימה / קבעי פגישה)..."
                className="flex-1 bg-[#f9f9f9] border border-[#d5d6d6] px-5 py-3 text-sm text-[#434c4e] focus:outline-none focus:border-[#28724f]"
              />
              <button
                type="submit"
                disabled={!chatInput.trim() || chatLoading}
                className="btn-nama-kale px-6 py-3 text-sm"
              >
                <Send className="w-4 h-4" />
                <span>שליחה</span>
              </button>
            </form>
          </div>
        )}
      </main>

      {/* Create / Edit Record Modal */}
      {formModal.open && (
        <div
          className="fixed inset-0 z-50 bg-black/35 flex items-center justify-center p-4"
          onClick={() => setFormModal({ open: false, mode: 'create', record: null })}
        >
          <div
            className="bg-white border border-[#e6e7e6] w-full max-w-xl max-h-[88vh] overflow-y-auto p-6 md:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-[#e6e7e6]">
              <h3 className="font-editorial text-2xl font-light text-[#434c4e]">
                {formModal.mode === 'create' ? 'הוספת רשומה חדשה' : 'עריכת רשומה'} —{' '}
                {currentSchema.shortLabel}
              </h3>
              <button
                type="button"
                onClick={() => setFormModal({ open: false, mode: 'create', record: null })}
                className="p-1 text-[#595d5a] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveRecord} className="mt-5 space-y-4">
              {currentSchema.columns.map((col) => (
                <div key={col.key}>
                  <label className="block text-xs text-[#595d5a] mb-1">
                    <span className="ltr-isolate font-mono">{col.label}</span>
                    {col.required ? ' *' : ''}
                  </label>
                  {col.type === 'boolean' ? (
                    <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(formValues[col.key])}
                        onChange={(e) =>
                          setFormValues((p) => ({ ...p, [col.key]: e.target.checked }))
                        }
                        className="accent-[#28724f]"
                      />
                      <span>פעיל / זמין</span>
                    </label>
                  ) : col.type === 'textarea' ? (
                    <textarea
                      rows={3}
                      required={col.required}
                      value={formValues[col.key] ?? ''}
                      onChange={(e) =>
                        setFormValues((p) => ({ ...p, [col.key]: e.target.value }))
                      }
                      className="w-full bg-[#f9f9f9] border border-[#d5d6d6] px-3.5 py-2 text-sm focus:outline-none focus:border-[#28724f]"
                    />
                  ) : (
                    <input
                      type={col.type === 'number' ? 'number' : col.type === 'date' ? 'date' : 'text'}
                      step={col.type === 'number' ? 'any' : undefined}
                      required={col.required}
                      dir={col.dir || 'rtl'}
                      value={formValues[col.key] ?? ''}
                      onChange={(e) =>
                        setFormValues((p) => ({ ...p, [col.key]: e.target.value }))
                      }
                      className="w-full bg-[#f9f9f9] border border-[#d5d6d6] px-3.5 py-2 text-sm text-right focus:outline-none focus:border-[#28724f]"
                    />
                  )}
                </div>
              ))}

              <div className="pt-4 border-t border-[#e6e7e6] flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setFormModal({ open: false, mode: 'create', record: null })}
                  className="btn-nama py-2.5 px-6 text-xs"
                >
                  ביטול
                </button>
                <button
                  type="submit"
                  disabled={savingRecord}
                  className="btn-nama-kale py-2.5 px-6 text-xs"
                >
                  {savingRecord ? 'שומר...' : 'שמירה במערכת'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Webhook & Links Settings Modal */}
      {settingsOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/35 flex items-center justify-center p-4"
          onClick={() => setSettingsOpen(false)}
        >
          <div
            className="bg-white border border-[#e6e7e6] w-full max-w-lg p-6 md:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-[#e6e7e6]">
              <h3 className="font-editorial text-2xl font-light text-[#434c4e]">
                הגדרות חיבור ו-Webhooks
              </h3>
              <button
                type="button"
                onClick={() => setSettingsOpen(false)}
                className="p-1 text-[#595d5a] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveSettings} className="mt-5 space-y-4 text-xs">
              <div>
                <label className="block text-[#595d5a] mb-1">כתובת Webhook ראשית (Unified API)</label>
                <input
                  type="url"
                  dir="ltr"
                  value={settingsDraft.webhookUrl}
                  onChange={(e) => setSettingsDraft((p) => ({ ...p, webhookUrl: e.target.value }))}
                  className="w-full bg-[#f9f9f9] border border-[#d5d6d6] px-3 py-2 text-left"
                />
              </div>
              <div>
                <label className="block text-[#595d5a] mb-1">כתובת Webhook לאימות חשבוניות</label>
                <input
                  type="url"
                  dir="ltr"
                  value={settingsDraft.verifyInvoicesUrl}
                  onChange={(e) =>
                    setSettingsDraft((p) => ({ ...p, verifyInvoicesUrl: e.target.value }))
                  }
                  className="w-full bg-[#f9f9f9] border border-[#d5d6d6] px-3 py-2 text-left"
                />
              </div>
              <div>
                <label className="block text-[#595d5a] mb-1">כתובת מייל המכירות של העסק</label>
                <input
                  type="email"
                  dir="ltr"
                  value={settingsDraft.salesEmail}
                  onChange={(e) => setSettingsDraft((p) => ({ ...p, salesEmail: e.target.value }))}
                  className="w-full bg-[#f9f9f9] border border-[#d5d6d6] px-3 py-2 text-left"
                />
              </div>
              <div>
                <label className="block text-[#595d5a] mb-1">קישור בוט טלגרם — עדן (שירות לקוחות)</label>
                <input
                  type="url"
                  dir="ltr"
                  value={settingsDraft.edenTelegramUrl}
                  onChange={(e) =>
                    setSettingsDraft((p) => ({ ...p, edenTelegramUrl: e.target.value }))
                  }
                  className="w-full bg-[#f9f9f9] border border-[#d5d6d6] px-3 py-2 text-left"
                />
              </div>
              <div>
                <label className="block text-[#595d5a] mb-1">קישור בוט טלגרם — נטע (מנהל)</label>
                <input
                  type="url"
                  dir="ltr"
                  value={settingsDraft.netaTelegramUrl}
                  onChange={(e) =>
                    setSettingsDraft((p) => ({ ...p, netaTelegramUrl: e.target.value }))
                  }
                  className="w-full bg-[#f9f9f9] border border-[#d5d6d6] px-3 py-2 text-left"
                />
              </div>
              <div className="pt-3 flex justify-end gap-3">
                <button type="button" onClick={() => setSettingsOpen(false)} className="btn-nama py-2 px-5">
                  ביטול
                </button>
                <button type="submit" className="btn-nama-kale py-2 px-5">
                  שמור הגדרות
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function KpiCard({ label, value, sub, accent = 'default' }) {
  return (
    <div className="bg-white border border-[#e6e7e6] p-6">
      <div className="text-xs text-[#697071]">{label}</div>
      <div
        className={`font-editorial text-3xl md:text-4xl font-light mt-2 tabular-nums-il ${
          accent === 'kale'
            ? 'text-[#28724f]'
            : accent === 'berry'
            ? 'text-[#c14e7c]'
            : 'text-[#434c4e]'
        }`}
      >
        {value}
      </div>
      <div className="text-xs text-[#7a7d7b] mt-2">{sub}</div>
    </div>
  );
}
