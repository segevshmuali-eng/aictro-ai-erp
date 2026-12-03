import React from 'react';
import { X, Check, ShieldCheck, Package, MessageCircle, Plus } from 'lucide-react';
import ProductVisual from './ProductVisual';
import { formatILS } from '../utils/formatters';

export default function ProductDetailModal({
  product,
  isSelected,
  onClose,
  onToggleSelect,
  onAskEden,
}) {
  if (!product) return null;

  const inStock = Boolean(product.InStock) && Number(product.StockQuantity || 0) > 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={product.Name}
      className="fixed inset-0 z-50 bg-black/35 flex items-center justify-center p-4"
      onClick={onClose}
      dir="rtl"
    >
      <div
        className="bg-white w-full max-w-4xl border border-[#e6e7e6] grid grid-cols-1 md:grid-cols-2 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative bg-[#f7f7f7] min-h-[300px] md:min-h-[460px] flex items-center justify-center">
          <ProductVisual product={product} className="w-full h-full min-h-[300px]" showBadge />
          <button
            type="button"
            onClick={onClose}
            className="md:hidden absolute top-4 left-4 w-9 h-9 bg-white border border-[#434c4e] flex items-center justify-center text-[#434c4e]"
            aria-label="סגור"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-8 md:p-10 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 border border-[#d5d6d6] text-xs font-medium text-[#595d5a]">
                <span>{product.Category || 'אלקטרוניקה'}</span>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="hidden md:flex w-9 h-9 border border-[#434c4e] items-center justify-center text-[#434c4e] hover:bg-[#28724f] hover:border-[#28724f] hover:text-white transition-colors cursor-pointer"
                aria-label="סגור"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <h2 className="font-editorial text-3xl md:text-4xl font-medium text-[#434c4e] mt-5 leading-tight">
              {product.Name}
            </h2>

            <div className="mt-4 flex items-baseline gap-3">
              <span className="text-2xl font-semibold text-[#434c4e] tabular-nums-il">
                {formatILS(product.Price)}
              </span>
              <span className="text-xs font-medium text-[#697071]">כולל מע"מ (18%)</span>
            </div>

            <p className="mt-5 text-[#595d5a] text-sm md:text-base leading-relaxed">
              {product.Description}
            </p>

            {/* Specs block */}
            <div className="mt-6 pt-5 border-t border-[#e6e7e6] space-y-3 text-sm">
              <div>
                <div className="text-xs text-[#7a7d7b] mb-1">מפרט טכני ומידות</div>
                <p className="text-[#434c4e] leading-relaxed">
                  {product.Specs || 'מפרט יצרן רשמי זמין אצל עדן הנציגה הדיגיטלית.'}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-2">
                <div className="flex items-center gap-2 text-xs text-[#595d5a]">
                  <Package className="w-4 h-4 text-[#28724f]" />
                  <span>
                    {inStock
                      ? `במלאי מיידי (${product.StockQuantity} יח')`
                      : 'הזמנה מוקדמת (7–10 ימי עסקים)'}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs text-[#595d5a]">
                  <ShieldCheck className="w-4 h-4 text-[#28724f]" />
                  <span>אחריות יבואן רשמי: {product.WarrantyMonths || 12} חודשים</span>
                </div>
              </div>

              <div className="text-[11px] text-[#7a7d7b] pt-1">
                מזהה רשומה בקטלוג:{' '}
                <span className="ltr-isolate font-mono">{product.id}</span>
                {product.SKU ? (
                  <>
                    {' '}
                    • מק"ט: <span className="ltr-isolate font-mono">{product.SKU}</span>
                  </>
                ) : null}
              </div>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-[#e6e7e6] flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={() => onToggleSelect(product)}
              className={`flex-1 ${isSelected ? 'btn-nama-kale' : 'btn-nama'}`}
            >
              {isSelected ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>נבחר להזמנה</span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  <span>הוסף לרשימת ההזמנה</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onAskEden(product.Name);
              }}
              className="btn-nama px-6"
            >
              <MessageCircle className="w-4 h-4" />
              <span>שאל את עדן</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
