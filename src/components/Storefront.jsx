import React, { useMemo, useState } from 'react';
import {
  Search,
  ShoppingBag,
  MessageCircle,
  Lock,
  ArrowLeft,
  ArrowRight,
  Check,
  Plus,
  Star,
  Menu,
  X,
  Instagram,
  Youtube,
  Facebook,
} from 'lucide-react';
import BrandLogo from './BrandLogo';
import ProductVisual from './ProductVisual';
import { BUSINESS_INFO } from '../config/appConfig';
import { formatILS } from '../utils/formatters';

const TESTIMONIALS = [
  {
    quote:
      'השירות של עדן הנציגה הדיגיטלית עזר לנו לבחור 8 מחשבים ניידים מדויקים לצוות ההנדסה תוך דקות, והחשבונית עם מספר ההקצאה הגיעה מסודרת ומוכנה להנהלת החשבונות.',
    author: 'רועי אברהמי',
    product: 'Lenovo ThinkPad X1 Carbon Gen 12',
  },
  {
    quote:
      'חיפשנו מצלמה מקצועית וציוד רשת למשרד בתל אביב. המפרט היה שקוף, המחיר כולל מע"מ ברור, והמשלוח הגיע ארוז בצורה מושלמת תוך יומיים.',
    author: 'מיכל שפירא',
    product: 'Sony Alpha A6700 + Mesh Wi-Fi 6E',
  },
  {
    quote:
      'חוויית קנייה שונה לגמרי מחנויות אלקטרוניקה רגילות — שקטה, נקייה, עם אחריות יבואן רשמי ומענה מיידי לכל שאלה טכנית.',
    author: 'עידו בר-און',
    product: 'Samsung Galaxy S25 Ultra 512GB',
  },
];

export default function Storefront({
  products,
  loadingProducts,
  selectedItems,
  onToggleSelect,
  onOpenDetail,
  onOpenCart,
  onOpenEden,
  onOpenManager,
}) {
  const [activeCategory, setActiveCategory] = useState('הכל');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [testimonialIdx, setTestimonialIdx] = useState(0);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSaved, setNewsletterSaved] = useState(false);

  const categories = useMemo(() => {
    const cats = new Set(products.map((p) => p.Category).filter(Boolean));
    return ['הכל', ...Array.from(cats)];
  }, [products]);

  const selectedIds = useMemo(
    () => new Set(selectedItems.map((i) => i.id)),
    [selectedItems]
  );

  const featuredProducts = useMemo(() => {
    return products.slice(0, 3);
  }, [products]);

  const collectionItems = useMemo(() => {
    const list =
      activeCategory === 'הכל'
        ? products
        : products.filter((p) => p.Category === activeCategory);
    return {
      hero: list[0] || products[0] || null,
      grid: list.slice(1, 5),
    };
  }, [products, activeCategory]);

  const filteredCatalog = useMemo(() => {
    return products.filter((p) => {
      if (activeCategory !== 'הכל' && p.Category !== activeCategory) return false;
      if (onlyInStock && !(p.InStock && Number(p.StockQuantity || 0) > 0)) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay = `${p.Name || ''} ${p.Category || ''} ${p.SKU || ''} ${p.Description || ''} ${p.Specs || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [products, activeCategory, onlyInStock, searchQuery]);

  const totalSelectedCount = selectedItems.reduce((sum, item) => sum + item.quantity, 0);

  const handleNewsletter = (e) => {
    e.preventDefault();
    if (!newsletterEmail.includes('@')) return;
    setNewsletterSaved(true);
    setNewsletterEmail('');
    setTimeout(() => setNewsletterSaved(false), 3500);
  };

  return (
    <div className="min-h-screen bg-white text-[#434c4e] font-normal" dir="rtl">
      {/* 1. Announcement Bar */}
      <div className="bg-white border-b border-[#e6e7e6]/80 h-10 flex items-center justify-center px-4">
        <button
          type="button"
          onClick={() => onOpenEden('')}
          className="text-xs md:text-[13px] font-medium text-[#28724f] flex items-center gap-2 hover:opacity-80 transition-opacity cursor-pointer"
        >
          <span>אחריות יבואן רשמי בישראל וייעוץ אישי בזמן אמת עם עדן הנציגה הדיגיטלית</span>
          <ArrowLeft className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* 2. Sticky Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-[#e6e7e6]/80">
        <div className="nama-container h-[70px] flex items-center justify-between gap-6">
          <div className="flex items-center gap-12">
            <a href="#top" className="shrink-0">
              <BrandLogo />
            </a>

            <nav className="hidden lg:flex items-center gap-8 text-[15px] font-medium text-[#434c4e]">
              <a href="#catalog" className="hover:text-[#28724f] transition-colors">
                לִקְנוֹת
              </a>
              <a href="#collections" className="hover:text-[#28724f] transition-colors">
                קולקציות
              </a>
              <a href="#why-us" className="hover:text-[#28724f] transition-colors">
                יתרונות
              </a>
              <a href="#story" className="hover:text-[#28724f] transition-colors">
                אוֹדוֹת
              </a>
            </nav>
          </div>

          <div className="flex items-center gap-4 md:gap-5">
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              className="p-2 text-[#434c4e] hover:text-[#28724f] transition-colors cursor-pointer"
              aria-label="חיפוש מוצרים"
            >
              <Search className="w-[18px] h-[18px] stroke-[1.8]" />
            </button>

            <button
              type="button"
              onClick={() => onOpenEden('')}
              className="hidden sm:inline-flex items-center gap-1.5 text-sm font-medium text-[#434c4e] hover:text-[#28724f] transition-colors cursor-pointer"
            >
              <MessageCircle className="w-[18px] h-[18px] stroke-[1.8]" />
              <span>עדן</span>
            </button>

            <button
              type="button"
              onClick={onOpenManager}
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium px-3.5 py-2 border border-[#434c4e] text-[#434c4e] hover:bg-[#28724f] hover:border-[#28724f] hover:text-white transition-colors cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>אזור מנהל</span>
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              className="relative inline-flex items-center gap-2 text-sm font-medium text-[#434c4e] hover:text-[#28724f] transition-colors cursor-pointer"
              aria-label="רשימת הזמנה"
            >
              <ShoppingBag className="w-[19px] h-[19px] stroke-[1.8]" />
              {totalSelectedCount > 0 && (
                <span className="min-w-5 h-5 px-1.5 bg-[#28724f] text-white text-[11px] font-medium flex items-center justify-center tabular-nums-il">
                  {totalSelectedCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden p-1.5 text-[#434c4e]"
              aria-label="תפריט"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Search Drawer */}
        {searchOpen && (
          <div className="border-t border-[#e6e7e6] bg-[#f9f9f7] py-4">
            <div className="nama-container flex items-center gap-3">
              <Search className="w-4 h-4 text-[#7a7d7b]" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="חיפוש לפי שם מוצר, קטגוריה, מק״ט או מפרט..."
                className="flex-1 bg-transparent text-sm font-medium text-[#434c4e] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="text-xs font-medium text-[#697071] hover:text-[#434c4e] cursor-pointer"
                >
                  נקה
                </button>
              )}
              <a href="#catalog" onClick={() => setSearchOpen(false)} className="btn-link-nama text-xs">
                <span>לקטלוג</span>
                <ArrowLeft className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        )}

        {/* Mobile Nav */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-[#e6e7e6] bg-white px-6 py-5 space-y-4 text-base font-medium">
            <a
              href="#catalog"
              onClick={() => setMobileMenuOpen(false)}
              className="block text-[#434c4e]"
            >
              לִקְנוֹת
            </a>
            <a
              href="#collections"
              onClick={() => setMobileMenuOpen(false)}
              className="block text-[#434c4e]"
            >
              קולקציות
            </a>
            <a
              href="#why-us"
              onClick={() => setMobileMenuOpen(false)}
              className="block text-[#434c4e]"
            >
              יתרונות
            </a>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenEden('');
              }}
              className="block text-[#28724f]"
            >
              שיחה עם עדן הנציגה
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenManager();
              }}
              className="block text-[#595d5a]"
            >
              כניסה לאזור המנהל (2FA)
            </button>
          </div>
        )}
      </header>

      {/* 3. Hero Section (Namawell style: lifestyle studio background + sharp showcase + Headline & Sharp CTA below) */}
      <section id="top" className="pt-4 md:pt-6 pb-24 md:pb-40">
        <div className="nama-container">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-4">
            {/* Main Store Architectural Lifestyle Background */}
            <div className="md:col-span-7 relative h-[360px] md:h-[540px] bg-[#f9f9f7] overflow-hidden group">
              <img
                src="./images/hero-bg.jpg"
                alt="סביבת העבודה והעיצוב של AIctro"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent" />
              <div className="absolute top-5 right-6 bg-white/90 px-3.5 py-1.5 text-xs font-medium text-[#434c4e] border border-[#e6e7e6]">
                AIctro Studio Collection
              </div>
            </div>

            {/* 2 Featured Studio Product Cards alongside Hero Background */}
            <div className="md:col-span-5 grid grid-cols-2 md:grid-cols-1 md:grid-rows-2 gap-3 md:gap-4 h-auto md:h-[540px]">
              {[featuredProducts[0], featuredProducts[1]].map((item, idx) => (
                <div
                  key={item?.id || idx}
                  onClick={() => item && onOpenDetail(item)}
                  className="bg-[#f7f7f7] h-[220px] md:h-full relative overflow-hidden group cursor-pointer"
                >
                  {loadingProducts ? (
                    <div className="w-full h-full animate-pulse bg-[#f2f2f2]" />
                  ) : item ? (
                    <>
                      <ProductVisual product={item} className="w-full h-full" />
                      <div className="absolute top-4 right-4 bg-white/90 px-3 py-1 text-xs font-medium text-[#434c4e]">
                        {item.Name}
                      </div>
                    </>
                  ) : null}
                </div>
              ))}
            </div>
          </div>

          {/* Nama Signature Hero Caption & Sharp CTA BELOW the media frame */}
          <div className="mt-8 md:mt-10 grid grid-cols-1 md:grid-cols-[1fr_auto] items-end gap-6">
            <h1 className="font-editorial text-[42px] md:text-[58px] font-medium leading-[1.06] tracking-[-0.02em] text-[#434c4e] max-w-3xl">
              טכנולוגיה מתקדמת, מעוצבת בפשטות לחיי היום-יום.
            </h1>
            <a href="#catalog" className="btn-nama shrink-0">
              <span>לרכישה בקטלוג</span>
              <ArrowLeft className="w-4 h-4" />
            </a>
          </div>
        </div>
      </section>

      {/* 4. Brand Intro + Trust Bar + 3-Column Featured Showcase */}
      <section id="why-us" className="pb-28 md:pb-40">
        <div className="nama-container">
          <div className="max-w-2xl mx-auto text-center">
            <h2 className="font-editorial text-[42px] md:text-[62px] font-medium leading-[1.06] tracking-[-0.02em] text-[#434c4e]">
              אלקטרוניקה מדויקת. בלי רעש מיותר.
            </h2>
            <p className="mt-5 text-[#595d5a] text-base md:text-lg font-normal leading-relaxed">
              כל מכשיר בקולקציה של AIctro נבחר בקפידה עם אחריות יבואן רשמי בישראל, שקיפות מלאה
              במחיר כולל מע"מ וליווי אישי של עדן לכל שאלה.
            </p>
          </div>

          {/* Inline Trust Strip with 1px #bed5ca dividers */}
          <div className="mt-10 flex flex-wrap items-center justify-center gap-y-3 text-xs md:text-sm font-medium text-[#28724f]">
            <span className="px-5">אחריות יבואן רשמי בישראל</span>
            <span className="hidden sm:inline-block h-4 w-px bg-[#bed5ca]" />
            <span className="px-5">מחירים שקופים כולל 18% מע"מ</span>
            <span className="hidden sm:inline-block h-4 w-px bg-[#bed5ca]" />
            <span className="px-5">משלוח מהיר או איסוף מתל אביב</span>
            <span className="hidden sm:inline-block h-4 w-px bg-[#bed5ca]" />
            <span className="px-5">ייעוץ חי עם עדן 24/7</span>
          </div>

          {/* 3-Up Featured Product Cards */}
          <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-7">
            {featuredProducts.map((product, idx) => {
              const isSelected = selectedIds.has(product.id);
              const badgeColor =
                idx === 0
                  ? 'text-[#28724f]'
                  : idx === 1
                  ? 'text-[#c14e7c]'
                  : 'text-[#b4532a]';
              const badgeText =
                idx === 0 ? 'הנמכר ביותר' : idx === 1 ? 'דגם דגל' : 'מהדורה עסקית';

              return (
                <div key={product.id} className="group flex flex-col">
                  <div
                    onClick={() => onOpenDetail(product)}
                    className="aspect-[576/695] bg-[#f7f7f7] cursor-pointer overflow-hidden"
                  >
                    <ProductVisual product={product} className="w-full h-full" showBadge />
                  </div>

                  <div className="pt-5 flex items-start justify-between gap-4">
                    <div>
                      <span className={`text-xs font-semibold ${badgeColor}`}>{badgeText}</span>
                      <h3
                        onClick={() => onOpenDetail(product)}
                        className="font-editorial text-2xl md:text-3xl font-medium text-[#434c4e] mt-1 cursor-pointer group-hover:text-[#28724f] transition-colors"
                      >
                        {product.Name}
                      </h3>
                      <p className="text-sm text-[#595d5a] mt-1.5 line-clamp-2">
                        {product.Description}
                      </p>
                    </div>
                    <div className="text-left shrink-0 pt-5">
                      <div className="text-base font-medium text-[#434c4e] tabular-nums-il">
                        {formatILS(product.Price)}
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center gap-4">
                    <button
                      type="button"
                      onClick={() => onToggleSelect(product)}
                      className={
                        isSelected
                          ? 'btn-nama-kale py-2.5 px-5 text-xs'
                          : 'btn-nama py-2.5 px-5 text-xs'
                      }
                    >
                      {isSelected ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>נבחר להזמנה</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5" />
                          <span>בחר להזמנה</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenDetail(product)}
                      className="btn-link-nama text-xs"
                    >
                      <span>מפרט מלא</span>
                      <ArrowLeft className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. Asymmetric 12-Col Editorial Feature Split with Real Store Editorial Background */}
      <section className="pb-28 md:pb-40">
        <div className="nama-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {/* 6-col editorial lifestyle image */}
            <div className="lg:col-span-6 relative bg-[#f7f7f7] aspect-[4/5] overflow-hidden group">
              <img
                src="./images/editorial-bg.jpg"
                alt="סביבת שירות ומוצרי AIctro"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
              />
              <div className="absolute inset-x-0 bottom-0 p-6 bg-gradient-to-t from-black/45 to-transparent text-white flex items-center justify-between text-xs font-medium">
                <span>כל המידות, המשקלים ותנאי האחריות זמינים לשאלה</span>
                <span>מאומת מול המלאי</span>
              </div>
            </div>

            {/* 5-col editorial copy stack */}
            <div className="lg:col-span-5 lg:col-start-8 space-y-6">
              <span className="inline-block px-4 py-1.5 border border-[#434c4e] text-xs font-medium text-[#434c4e]">
                התאמה אישית ומדיניות שקופה
              </span>

              <h2 className="font-editorial text-[42px] md:text-[64px] font-medium leading-[1.06] tracking-[-0.02em] text-[#434c4e]">
                דברו עם עדן לפני שתקנו.
              </h2>

              <p className="text-[#595d5a] text-base md:text-lg font-normal leading-relaxed">
                צריכים לדעת משקל מדויק, נפח אחסון, סוג חיבורים או זמינות להזמנה מוקדמת? עדן —
                הנציגה הדיגיטלית שלנו — עונה מיד מתוך קטלוג המוצרים ומדיניות העסק, ללא ניחושים.
              </p>

              <div className="flex flex-wrap items-center gap-8 pt-2">
                <button
                  type="button"
                  onClick={() => onOpenEden('')}
                  className="btn-link-nama text-sm"
                >
                  <span>פתיחת צ׳אט עם עדן</span>
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <a href="#catalog" className="btn-link-nama text-sm text-[#595d5a]">
                  <span>לכל הקטלוג</span>
                  <ArrowLeft className="w-4 h-4" />
                </a>
              </div>

              {/* Secondary 3:2 inset preview */}
              <div className="pt-8">
                <div className="bg-[#f9f9f7] border border-[#e6e7e6] p-6 grid grid-cols-3 gap-4 items-center">
                  <div className="col-span-2">
                    <div className="text-xs font-semibold text-[#28724f]">הזמנה חכמה דרך Gmail</div>
                    <div className="font-editorial text-xl font-medium text-[#434c4e] mt-1">
                      בחרו מוצרים ועברו ישירות להזמנה מוכנה ב-Gmail
                    </div>
                  </div>
                  <div className="text-left">
                    <button
                      type="button"
                      onClick={onOpenCart}
                      className="btn-nama py-2.5 px-4 text-xs"
                    >
                      סל ({totalSelectedCount})
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Interactive Collection Showcase (Sharp Filter Tabs + 7-col Hero + 5-col 2x2 Square Grid) */}
      <section id="collections" className="pb-28 md:pb-40">
        <div className="nama-container">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="font-editorial text-[38px] md:text-[56px] font-medium leading-[1.06] text-[#434c4e]">
              סדרות וקולקציות נבחרות
            </h2>
            <p className="text-[#595d5a] text-sm md:text-base mt-3">
              סננו לפי קטגוריה כדי לגלות את דגם הדגל ואת האביזרים המשלימים.
            </p>
          </div>

          {/* Sharp 46px-tall Filter Tabs */}
          <div className="mt-8 flex items-center justify-center gap-2.5 flex-wrap">
            {categories.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`h-[46px] px-6 text-sm font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#28724f] text-white border border-[#28724f]'
                      : 'bg-transparent text-[#434c4e] border border-[#d5d6d6] hover:border-[#28724f] hover:text-[#28724f]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {collectionItems.hero && (
            <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* 7-col Hero Product */}
              <div className="lg:col-span-7 group">
                <div
                  onClick={() => onOpenDetail(collectionItems.hero)}
                  className="bg-[#f7f7f7] aspect-[937/760] cursor-pointer overflow-hidden"
                >
                  <ProductVisual product={collectionItems.hero} className="w-full h-full" showBadge />
                </div>
                <div className="pt-5 text-center max-w-lg mx-auto">
                  <h3 className="font-editorial text-2xl md:text-3xl font-medium text-[#434c4e]">
                    {collectionItems.hero.Name}
                  </h3>
                  <p className="text-sm text-[#595d5a] mt-1.5">
                    {collectionItems.hero.Description}
                  </p>
                  <div className="mt-3 flex items-center justify-center gap-6">
                    <span className="text-base font-medium tabular-nums-il text-[#434c4e]">
                      {formatILS(collectionItems.hero.Price)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onOpenDetail(collectionItems.hero)}
                      className="btn-link-nama text-sm"
                    >
                      <span>למפרט והזמנה</span>
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* 5-col Complete Your Setup 2x2 Square Grid */}
              <div className="lg:col-span-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-editorial text-2xl font-medium text-[#434c4e]">
                    השלימו את המערכת
                  </h3>
                  <a href="#catalog" className="btn-link-nama text-xs text-[#595d5a]">
                    <span>הכל</span>
                    <ArrowLeft className="w-3.5 h-3.5" />
                  </a>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  {(collectionItems.grid.length > 0 ? collectionItems.grid : products.slice(0, 4)).map(
                    (item) => {
                      const isSel = selectedIds.has(item.id);
                      return (
                        <div key={item.id} className="group">
                          <div
                            onClick={() => onOpenDetail(item)}
                            className="aspect-square bg-[#f7f7f7] cursor-pointer overflow-hidden"
                          >
                            <ProductVisual product={item} className="w-full h-full" />
                          </div>
                          <div className="pt-2.5 flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div
                                onClick={() => onOpenDetail(item)}
                                className="text-sm md:text-base font-medium text-[#434c4e] truncate cursor-pointer group-hover:text-[#28724f]"
                              >
                                {item.Name}
                              </div>
                              <div className="text-xs font-medium text-[#697071] tabular-nums-il mt-0.5">
                                {formatILS(item.Price)}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => onToggleSelect(item)}
                              className={`w-8 h-8 border flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                                isSel
                                  ? 'bg-[#28724f] border-[#28724f] text-white'
                                  : 'border-[#434c4e] text-[#434c4e] hover:bg-[#28724f] hover:border-[#28724f] hover:text-white'
                              }`}
                              aria-label="בחר מוצר"
                            >
                              {isSel ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                            </button>
                          </div>
                        </div>
                      );
                    }
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 7. Full Searchable Store Catalog & Multi-Select Order Section */}
      <section id="catalog" className="pb-28 md:pb-44 pt-10 border-t border-[#e6e7e6]">
        <div className="nama-container">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <span className="text-xs text-[#28724f] font-semibold">קטלוג החנות החי</span>
              <h2 className="font-editorial text-[36px] md:text-[52px] font-medium leading-[1.06] text-[#434c4e] mt-1">
                כל מוצרי AIctro
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="סינון חופשי..."
                  className="bg-[#f9f9f9] border border-[#d5d6d6] px-4 py-2 text-sm font-medium text-[#434c4e] w-52 focus:outline-none focus:border-[#28724f]"
                />
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-medium text-[#595d5a] cursor-pointer px-3.5 py-2.5 border border-[#d5d6d6]">
                <input
                  type="checkbox"
                  checked={onlyInStock}
                  onChange={(e) => setOnlyInStock(e.target.checked)}
                  className="accent-[#28724f]"
                />
                <span>במלאי מיידי בלבד</span>
              </label>

              {totalSelectedCount > 0 && (
                <button type="button" onClick={onOpenCart} className="btn-nama-kale py-2.5 px-6 text-sm">
                  <span>מעבר להזמנה ({totalSelectedCount})</span>
                  <ArrowLeft className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {loadingProducts ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3].map((n) => (
                <div key={n} className="space-y-4 animate-pulse">
                  <div className="aspect-square bg-[#f7f7f7]" />
                  <div className="h-6 bg-[#f2f2f2] w-2/3" />
                  <div className="h-4 bg-[#f2f2f2] w-full" />
                </div>
              ))}
            </div>
          ) : filteredCatalog.length === 0 ? (
            <div className="py-16 text-center bg-[#f9f9f7] border border-[#e6e7e6]">
              <p className="font-editorial text-2xl text-[#434c4e]">לא נמצאו מוצרים תואמים</p>
              <button
                type="button"
                onClick={() => {
                  setActiveCategory('הכל');
                  setSearchQuery('');
                  setOnlyInStock(false);
                }}
                className="btn-nama mt-4 py-2 px-5 text-xs"
              >
                הצג את כל המוצרים
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-12">
              {filteredCatalog.map((product) => {
                const isSelected = selectedIds.has(product.id);
                const inStock = Boolean(product.InStock) && Number(product.StockQuantity || 0) > 0;

                return (
                  <article key={product.id} className="group flex flex-col justify-between">
                    <div>
                      <div
                        onClick={() => onOpenDetail(product)}
                        className="aspect-square bg-[#f7f7f7] cursor-pointer overflow-hidden relative"
                      >
                        <ProductVisual product={product} className="w-full h-full" showBadge />
                        <span
                          className={`absolute top-4 right-4 text-[11px] font-medium px-3 py-1 bg-white/95 border ${
                            inStock
                              ? 'border-[#28724f] text-[#28724f]'
                              : 'border-[#d5d6d6] text-[#697071]'
                          }`}
                        >
                          {inStock ? 'במלאי מיידי' : 'הזמנה מוקדמת'}
                        </span>
                      </div>

                      <div className="pt-4">
                        <div className="flex items-center justify-between text-xs font-medium text-[#697071]">
                          <span>{product.Category}</span>
                          <span>אחריות {product.WarrantyMonths || 12} חודשים</span>
                        </div>

                        <h3
                          onClick={() => onOpenDetail(product)}
                          className="font-editorial text-2xl font-medium text-[#434c4e] mt-1.5 cursor-pointer group-hover:text-[#28724f] transition-colors"
                        >
                          {product.Name}
                        </h3>

                        <p className="text-sm text-[#595d5a] mt-2 line-clamp-2 leading-relaxed">
                          {product.Description}
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 pt-4 border-t border-[#e6e7e6] flex items-center justify-between gap-3">
                      <div className="text-lg font-semibold text-[#434c4e] tabular-nums-il">
                        {formatILS(product.Price)}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onOpenDetail(product)}
                          className="text-xs font-medium text-[#595d5a] hover:text-[#28724f] px-2.5 py-2 cursor-pointer"
                        >
                          פרטים
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleSelect(product)}
                          className={
                            isSelected
                              ? 'btn-nama-kale py-2 px-4 text-xs'
                              : 'btn-nama py-2 px-4 text-xs'
                          }
                        >
                          {isSelected ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              <span>נבחר</span>
                            </>
                          ) : (
                            <>
                              <Plus className="w-3.5 h-3.5" />
                              <span>בחר להזמנה</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* 8. Testimonials Carousel */}
      <section className="pb-28 md:pb-40">
        <div className="nama-container">
          <div className="flex items-center gap-3 text-xs font-medium text-[#28724f]">
            <div className="flex items-center gap-0.5">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star key={s} className="w-3.5 h-3.5 fill-[#28724f] text-[#28724f]" />
              ))}
            </div>
            <span className="text-[#595d5a]">4.8 מתוך 5 דירוג לקוחות עסקיים ופרטיים</span>
          </div>

          <h2 className="font-editorial text-[40px] md:text-[58px] font-medium leading-[1.06] text-[#434c4e] mt-3 max-w-2xl">
            אנשים שבוחרים באיכות שקטה.
          </h2>

          <div className="mt-10 pt-10 border-t border-[#d5d6d6]">
            <blockquote className="font-editorial text-2xl md:text-[38px] font-medium leading-[1.35] text-[#434c4e] max-w-4xl">
              “{TESTIMONIALS[testimonialIdx].quote}”
            </blockquote>

            <div className="mt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="text-sm font-semibold text-[#434c4e]">
                  {TESTIMONIALS[testimonialIdx].author}
                </div>
                <div className="text-xs text-[#697071] mt-0.5 ltr-isolate">
                  {TESTIMONIALS[testimonialIdx].product}
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  {TESTIMONIALS.map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setTestimonialIdx(i)}
                      className={`h-2 transition-all cursor-pointer ${
                        i === testimonialIdx ? 'w-6 bg-[#28724f]' : 'w-2 bg-[#d5d6d6]'
                      }`}
                      aria-label={`המלצה ${i + 1}`}
                    />
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setTestimonialIdx((i) => (i - 1 + TESTIMONIALS.length) % TESTIMONIALS.length)
                    }
                    className="w-9 h-9 border border-[#434c4e] flex items-center justify-center text-[#434c4e] hover:bg-[#28724f] hover:border-[#28724f] hover:text-white cursor-pointer transition-colors"
                    aria-label="הקודם"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setTestimonialIdx((i) => (i + 1) % TESTIMONIALS.length)}
                    className="w-9 h-9 border border-[#434c4e] flex items-center justify-center text-[#434c4e] hover:bg-[#28724f] hover:border-[#28724f] hover:text-white cursor-pointer transition-colors"
                    aria-label="הבא"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 9. Brand Story Split with Store Background Photography */}
      <section id="story" className="pb-28 md:pb-40">
        <div className="nama-container">
          <h2 className="font-editorial text-[40px] md:text-[58px] font-medium leading-[1.06] text-[#434c4e] max-w-2xl mb-12">
            טכנולוגיה שמכבדת את הזמן שלך.
          </h2>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 grid grid-cols-12 gap-4 items-end">
              <div className="col-span-8 bg-[#f7f7f7] aspect-[4/3] overflow-hidden">
                <img
                  src="./images/hero-bg.jpg"
                  alt="אולם התצוגה של AIctro"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="col-span-4 bg-[#f9f9f7] aspect-[3/4] overflow-hidden">
                <img
                  src="./images/editorial-bg.jpg"
                  alt="עיצוב מוקפד ב-AIctro"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-5 space-y-6">
              <p className="text-[#595d5a] text-base md:text-lg font-normal leading-relaxed">
                מאולם התצוגה של AIctro ברחוב הברזל 30 בתל אביב ועד למערכת הניהול והשירות החכמה,
                בנינו חוויית אלקטרוניקה שבה כל הזמנה, חשבונית מס ואחריות מטופלות בדיוק מירבי.
              </p>
              <div className="flex flex-wrap gap-3">
                <button type="button" onClick={() => onOpenEden('')} className="btn-nama">
                  <span>שיחה עם עדן הנציגה</span>
                  <ArrowLeft className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 10. 3-Tier Hairline Footer */}
      <footer className="bg-white border-t border-[#434c4e]/15">
        <div className="nama-container py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-3">
            <BrandLogo size="lg" showSubtitle />
          </div>
          <div className="lg:col-span-4">
            <h3 className="font-editorial text-2xl font-medium text-[#434c4e]">
              הישארו מעודכנים בהשקות חדשות
            </h3>
            <p className="text-xs text-[#697071] mt-1">
              השקות מוצרים, עדכוני מלאי ומבצעים ללקוחות AIctro. בלי דואר זבל.
            </p>
          </div>
          <div className="lg:col-span-5">
            <form onSubmit={handleNewsletter} className="flex items-center gap-3">
              <input
                type="email"
                required
                dir="ltr"
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="כתובת הדוא״ל שלך"
                className="flex-1 bg-[#f9f9f9] border border-[#d5d6d6] px-5 py-3 text-sm text-[#434c4e] text-right focus:outline-none focus:border-[#28724f]"
              />
              <button type="submit" className="btn-nama py-3 px-7 text-sm shrink-0">
                הירשם
              </button>
            </form>
            {newsletterSaved && (
              <div className="text-xs font-medium text-[#28724f] mt-2">
                תודה! כתובתך נרשמה בהצלחה.
              </div>
            )}
          </div>
        </div>

        {/* Directory */}
        <div className="border-t border-[#434c4e]/10">
          <div className="nama-container py-14 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-8 text-sm">
            <div>
              <div className="font-semibold text-[#434c4e] mb-4">לִקְנוֹת</div>
              <ul className="space-y-2.5 text-[#595d5a] text-xs font-medium">
                <li>
                  <a href="#catalog" onClick={() => setActiveCategory('הכל')} className="hover:text-[#28724f]">
                    כל המוצרים
                  </a>
                </li>
                <li>
                  <a href="#catalog" onClick={() => setActiveCategory('סמארטפונים')} className="hover:text-[#28724f]">
                    סמארטפונים
                  </a>
                </li>
                <li>
                  <a href="#catalog" onClick={() => setActiveCategory('מחשבים ניידים')} className="hover:text-[#28724f]">
                    מחשבים ניידים
                  </a>
                </li>
                <li>
                  <a href="#catalog" onClick={() => setActiveCategory('אודיו')} className="hover:text-[#28724f]">
                    אודיו ואוזניות
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <div className="font-semibold text-[#434c4e] mb-4">אוספים</div>
              <ul className="space-y-2.5 text-[#595d5a] text-xs font-medium">
                <li>
                  <a href="#collections" onClick={() => setActiveCategory('טאבלטים')} className="hover:text-[#28724f]">
                    טאבלטים
                  </a>
                </li>
                <li>
                  <a href="#collections" onClick={() => setActiveCategory('מצלמות')} className="hover:text-[#28724f]">
                    מצלמות
                  </a>
                </li>
                <li>
                  <a href="#collections" onClick={() => setActiveCategory('גיימינג')} className="hover:text-[#28724f]">
                    גיימינג נייד
                  </a>
                </li>
                <li>
                  <a href="#collections" onClick={() => setActiveCategory('שעונים חכמים')} className="hover:text-[#28724f]">
                    שעונים חכמים
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <div className="font-semibold text-[#434c4e] mb-4">שירות לקוחות</div>
              <ul className="space-y-2.5 text-[#595d5a] text-xs font-medium">
                <li>
                  <button type="button" onClick={() => onOpenEden('')} className="hover:text-[#28724f] cursor-pointer">
                    צ׳אט עם עדן הנציגה
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onOpenEden('אחריות')} className="hover:text-[#28724f] cursor-pointer">
                    אחריות יבואן רשמי
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onOpenEden('משלוחים')} className="hover:text-[#28724f] cursor-pointer">
                    מדיניות משלוחים והחזרות
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <div className="font-semibold text-[#434c4e] mb-4">החנות בתל אביב</div>
              <ul className="space-y-2.5 text-[#595d5a] text-xs font-medium">
                <li>{BUSINESS_INFO.address}</li>
                <li>{BUSINESS_INFO.hours}</li>
                <li className="ltr-isolate text-right">{BUSINESS_INFO.phone}</li>
              </ul>
            </div>

            <div>
              <div className="font-semibold text-[#434c4e] mb-4">ניהול ומערכת</div>
              <ul className="space-y-2.5 text-[#595d5a] text-xs font-medium">
                <li>
                  <button type="button" onClick={onOpenManager} className="hover:text-[#28724f] cursor-pointer">
                    כניסה לפורטל מנהל (2FA)
                  </button>
                </li>
                <li>
                  <button type="button" onClick={onOpenCart} className="hover:text-[#28724f] cursor-pointer">
                    מעבר להזמנה ב-Gmail
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <div className="font-semibold text-[#434c4e] mb-4">פרטי תאגיד</div>
              <ul className="space-y-2.5 text-[#595d5a] text-xs font-medium">
                <li>{BUSINESS_INFO.companyLegal}</li>
                <li>ח.פ. {BUSINESS_INFO.businessId}</li>
                <li className="ltr-isolate text-right">{BUSINESS_INFO.supportEmail}</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-[#434c4e]/10">
          <div className="nama-container py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-medium text-[#697071]">
            <div className="flex items-center gap-3">
              {[Instagram, Facebook, Youtube].map((Icon, i) => (
                <a
                  key={i}
                  href="#top"
                  className="w-10 h-10 border border-[#434c4e]/50 flex items-center justify-center text-[#434c4e] hover:bg-[#28724f] hover:border-[#28724f] hover:text-white transition-colors"
                  aria-label="רשת חברתית"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>

            <div className="flex items-center gap-6">
              <span>₪ ILS • ישראל</span>
              <span>© {new Date().getFullYear()} {BUSINESS_INFO.companyLegal}</span>
            </div>
          </div>
        </div>
      </footer>

      {/* Floating Selected Items Order Bar */}
      {totalSelectedCount > 0 && (
        <div className="fixed bottom-6 right-6 z-40">
          <button
            type="button"
            onClick={onOpenCart}
            className="btn-nama-kale shadow-sm py-3.5 px-6 text-sm"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>מעבר להזמנה ({totalSelectedCount} מוצרים)</span>
            <ArrowLeft className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
