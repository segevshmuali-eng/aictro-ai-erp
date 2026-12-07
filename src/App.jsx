import React, { useEffect, useState } from 'react';
import Storefront from './components/Storefront';
import ProductDetailModal from './components/ProductDetailModal';
import OrderCheckoutModal from './components/OrderCheckoutModal';
import EdenChatWidget from './components/EdenChatWidget';
import ManagerLogin from './components/ManagerLogin';
import ManagerPortal from './components/ManagerPortal';
import { listTable } from './services/n8nApi';
import { FALLBACK_PRODUCTS } from './config/catalogFallback';

const MANAGER_SESSION_KEY = 'ai_el_manager_2fa_session';

export default function App() {
  const [view, setView] = useState(() =>
    window.location.hash === '#/admin' ? 'admin' : 'store'
  );
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [selectedItems, setSelectedItems] = useState([]);
  const [activeProduct, setActiveProduct] = useState(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [edenOpen, setEdenOpen] = useState(false);
  const [edenTopic, setEdenTopic] = useState('');

  const [authSession, setAuthSession] = useState(() => {
    try {
      const raw = window.sessionStorage.getItem(MANAGER_SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  // Load live Products catalog from n8n -> Airtable (graceful fallback if n8n quota/network fails)
  useEffect(() => {
    let active = true;
    const applyCatalogRows = (rows) => {
      if (!active) return;
      const effectiveRows = Array.isArray(rows) && rows.length > 0 ? rows : FALLBACK_PRODUCTS;
      setProducts(effectiveRows);
      // Check deep-link product ID from order emails (#product=rec...)
      const match = window.location.hash.match(/^#product=(.+)$/);
      if (match) {
        const target = effectiveRows.find((r) => r.id === decodeURIComponent(match[1]));
        if (target) setActiveProduct(target);
      }
    };

    setLoadingProducts(true);
    listTable('Products')
      .then((rows) => {
        applyCatalogRows(rows);
      })
      .catch(() => {
        applyCatalogRows(FALLBACK_PRODUCTS);
      })
      .finally(() => {
        if (active) setLoadingProducts(false);
      });

    return () => {
      active = false;
    };
  }, []);

  // Sync hash navigation (#/admin vs storefront)
  useEffect(() => {
    const onHashChange = () => {
      if (window.location.hash === '#/admin') {
        setView('admin');
      } else {
        setView('store');
      }
      const match = window.location.hash.match(/^#product=(.+)$/);
      if (match && products.length > 0) {
        const target = products.find((r) => r.id === decodeURIComponent(match[1]));
        if (target) setActiveProduct(target);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [products]);

  const handleToggleSelect = (product) => {
    setSelectedItems((prev) => {
      const exists = prev.find((item) => item.id === product.id);
      if (exists) {
        return prev.filter((item) => item.id !== product.id);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const handleUpdateQty = (id, qty) => {
    if (qty <= 0) {
      setSelectedItems((prev) => prev.filter((i) => i.id !== id));
      return;
    }
    setSelectedItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, quantity: qty } : i))
    );
  };

  const handleRemoveItem = (id) => {
    setSelectedItems((prev) => prev.filter((i) => i.id !== id));
  };

  const handleOpenManager = () => {
    window.location.hash = '#/admin';
    setView('admin');
  };

  const handleBackToStore = () => {
    window.location.hash = '';
    setView('store');
  };

  const handleAuthenticated = (sessionData) => {
    setAuthSession(sessionData);
    try {
      window.sessionStorage.setItem(MANAGER_SESSION_KEY, JSON.stringify(sessionData));
    } catch {
      // ignore storage errors
    }
  };

  const handleLogout = () => {
    setAuthSession(null);
    try {
      window.sessionStorage.removeItem(MANAGER_SESSION_KEY);
    } catch {
      // ignore
    }
    handleBackToStore();
  };

  if (view === 'admin') {
    if (!authSession) {
      return (
        <ManagerLogin
          onAuthenticated={handleAuthenticated}
          onBackToStore={handleBackToStore}
        />
      );
    }

    return (
      <ManagerPortal
        authSession={authSession}
        onLogout={handleLogout}
        onBackToStore={handleBackToStore}
        onProductsChanged={setProducts}
      />
    );
  }

  return (
    <>
      <Storefront
        products={products}
        loadingProducts={loadingProducts}
        selectedItems={selectedItems}
        onToggleSelect={handleToggleSelect}
        onOpenDetail={(p) => setActiveProduct(p)}
        onOpenCart={() => setCartOpen(true)}
        onOpenEden={(topic) => {
          setEdenTopic(topic || '');
          setEdenOpen(true);
        }}
        onOpenManager={handleOpenManager}
      />

      <ProductDetailModal
        product={activeProduct}
        isSelected={Boolean(activeProduct && selectedItems.some((i) => i.id === activeProduct.id))}
        onClose={() => setActiveProduct(null)}
        onToggleSelect={handleToggleSelect}
        onAskEden={(topic) => {
          setEdenTopic(topic);
          setEdenOpen(true);
        }}
      />

      <OrderCheckoutModal
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        selectedItems={selectedItems}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={() => setSelectedItems([])}
      />

      <EdenChatWidget
        isOpen={edenOpen}
        onToggle={() => setEdenOpen((v) => !v)}
        products={products}
        initialTopic={edenTopic}
      />
    </>
  );
}
