/**
 * Notes & Noir Fragrances — Unified Shared Bridge (nn_shared_bridge.js)
 * =========================================================================
 * This bridge synchronises localStorage across ALL team members' script files
 * so cart, wishlist, and shipping badge stay consistent site-wide.
 *
 * localStorage key strategy (canonical):
 *   notesNoir_cart      → used by i263084 (shared_i263084.js / NNShared)
 *   nn_cart_i263085     → used by i263085 (shared_i263085.js)
 *   We mirror writes so both keys always stay identical.
 *
 * Global namespace:
 *   window.NN           → unified API (addToCart, toggleWishlist, updateBadges…)
 *
 * Loaded BEFORE any member script. Member scripts may call window.NN freely.
 */

'use strict';

(function (global) {

  /* -----------------------------------------------------------------------
     1. CANONICAL KEY DEFINITIONS
  ----------------------------------------------------------------------- */
  const KEYS = {
    // Primary key (i263084 / NNShared)
    CART_PRIMARY:    'notesNoir_cart',
    WISHLIST_PRIMARY:'notesNoir_wishlist',
    // Secondary key (i263085 / NN_i263085)
    CART_ALT:        'nn_cart_i263085',
    WISHLIST_ALT:    'nn_wishlist_i263085',
    // Search key
    SEARCH_QUERY:    'nn_search_query',
  };

  const FREE_SHIPPING_THRESHOLD = 75;

  /* -----------------------------------------------------------------------
     2. SAFE STORAGE HELPERS
  ----------------------------------------------------------------------- */
  function safeRead(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return (parsed !== null && parsed !== undefined) ? parsed : fallback;
    } catch (_) { return fallback; }
  }

  function safeWrite(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (_) {}
  }

  /* -----------------------------------------------------------------------
     3. CART — read from primary, fall back to alt if primary is empty
  ----------------------------------------------------------------------- */
  function getCart() {
    let cart = safeRead(KEYS.CART_PRIMARY, []);
    if (!Array.isArray(cart) || cart.length === 0) {
      const alt = safeRead(KEYS.CART_ALT, []);
      if (Array.isArray(alt) && alt.length > 0) cart = alt;
    }
    return Array.isArray(cart) ? cart : [];
  }

  function saveCart(cart) {
    const data = Array.isArray(cart) ? cart : [];
    safeWrite(KEYS.CART_PRIMARY, data);
    safeWrite(KEYS.CART_ALT,     data);
  }

  function getCartCount(cart) {
    cart = cart || getCart();
    return cart.reduce(function (s, i) { return s + (Number(i.quantity) || 1); }, 0);
  }

  function getCartSubtotal(cart) {
    cart = cart || getCart();
    return cart.reduce(function (s, i) {
      const qty = Number(i.quantity) || 1;
      const price = Number(i.unitPrice || i.price) || 0;
      return s + price * qty;
    }, 0);
  }

  function addToCart(product) {
    if (!product || !product.id) return getCart();
    const cart = getCart();
    const existing = cart.find(function (item) { return item.id === product.id; });
    if (existing) {
      existing.quantity = (Number(existing.quantity) || 1) + 1;
    } else {
      cart.push({
        id:        product.id,
        name:      product.name  || '',
        price:     Number(product.price || product.unitPrice) || 0,
        unitPrice: Number(product.price || product.unitPrice) || 0,
        image:     product.image || '',
        size:      product.size  || '',
        quantity:  1
      });
    }
    saveCart(cart);
    updateBadges();
    document.dispatchEvent(new CustomEvent('nn:cartUpdated', {
      detail: { cart: cart, totalItems: getCartCount(cart), subtotal: getCartSubtotal(cart) }
    }));
    return cart;
  }

  function removeFromCart(productId, size) {
    let cart = getCart();
    if (size) {
      cart = cart.filter(function (i) { return !(i.id === productId && i.size === size); });
    } else {
      cart = cart.filter(function (i) { return i.id !== productId; });
    }
    saveCart(cart);
    updateBadges();
    document.dispatchEvent(new CustomEvent('nn:cartUpdated', {
      detail: { cart: cart, totalItems: getCartCount(cart), subtotal: getCartSubtotal(cart) }
    }));
    return cart;
  }

  /* -----------------------------------------------------------------------
     4. WISHLIST
  ----------------------------------------------------------------------- */
  function getWishlist() {
    let wl = safeRead(KEYS.WISHLIST_PRIMARY, []);
    if (!Array.isArray(wl) || wl.length === 0) {
      const alt = safeRead(KEYS.WISHLIST_ALT, []);
      if (Array.isArray(alt) && alt.length > 0) wl = alt;
    }
    return Array.isArray(wl) ? wl : [];
  }

  function saveWishlist(wl) {
    const data = Array.isArray(wl) ? wl : [];
    safeWrite(KEYS.WISHLIST_PRIMARY, data);
    safeWrite(KEYS.WISHLIST_ALT,     data);
  }

  function toggleWishlist(product) {
    if (!product || !product.id) return getWishlist();
    let wl = getWishlist();
    const idx = wl.findIndex(function (i) { return i.id === product.id; });
    let added;
    if (idx > -1) {
      wl.splice(idx, 1);
      added = false;
    } else {
      wl.push({ id: product.id, name: product.name || '', price: product.price || 0, image: product.image || '' });
      added = true;
    }
    saveWishlist(wl);
    updateBadges();
    document.dispatchEvent(new CustomEvent('nn:wishlistUpdated', {
      detail: { wishlist: wl, added: added, productId: product.id }
    }));
    return wl;
  }

  function isInWishlist(productId) {
    return getWishlist().some(function (i) { return i.id === productId; });
  }

  /* -----------------------------------------------------------------------
     5. BADGE UPDATES (cart count, wishlist count, shipping banner)
  ----------------------------------------------------------------------- */
  function updateBadges() {
    const cart     = getCart();
    const wl       = getWishlist();
    const count    = getCartCount(cart);
    const wlCount  = wl.length;
    const subtotal = getCartSubtotal(cart);

    /* --- Cart count badges: covers all selector variants across all members --- */
    var cartSelectors = [
      '[data-cart-count]',
      '#nn-cart-count',       /* i263085 */
      '.cart-count',
      '#cartCount',           /* i263083 checkout */
      '.badge-cart'
    ];
    cartSelectors.forEach(function (sel) {
      document.querySelectorAll(sel).forEach(function (el) {
        el.textContent = String(count);
      });
    });

    /* --- Wishlist count badges --- */
    var wlSelectors = [
      '[data-wishlist-count]',
      '#nn-wishlist-count',   /* i263085 */
      '.wishlist-count',
      '#wishlistCount'
    ];
    wlSelectors.forEach(function (sel) {
      document.querySelectorAll(sel).forEach(function (el) {
        el.textContent = String(wlCount);
      });
    });

    /* --- Shipping banner --- */
    updateShippingBanner(subtotal);
  }

  function updateShippingBanner(subtotal) {
    var bannerSelectors = [
      '[data-shipping-promo]',
      '#shipping-promo-text',
      '.shipping-promo-text'
    ];
    bannerSelectors.forEach(function (sel) {
      document.querySelectorAll(sel).forEach(function (el) {
        if (subtotal <= 0) {
          el.textContent = 'Free shipping on orders over $75';
        } else if (subtotal >= FREE_SHIPPING_THRESHOLD) {
          el.textContent = 'Free shipping unlocked! (Cart: $' + subtotal.toFixed(2) + ')';
        } else {
          var rem = FREE_SHIPPING_THRESHOLD - subtotal;
          el.textContent = 'Add $' + rem.toFixed(2) + ' more for free shipping';
        }
      });
    });
  }

  /* -----------------------------------------------------------------------
     6. SEARCH — store query and redirect to shop-all with param
  ----------------------------------------------------------------------- */
  function setSearchQuery(q) {
    safeWrite(KEYS.SEARCH_QUERY, q);
  }

  function getSearchQuery() {
    return safeRead(KEYS.SEARCH_QUERY, '');
  }

  function handleSearchSubmit(query, fromPagesFolder) {
    if (!query || !query.trim()) return;
    setSearchQuery(query.trim());
    // Determine path relative to current page
    var inPages = window.location.pathname.replace(/\\/g, '/').includes('/pages/');
    var shopAllPath = inPages ? 'shop-all.html' : 'pages/shop-all.html';
    window.location.href = shopAllPath + '?q=' + encodeURIComponent(query.trim());
  }

  /* -----------------------------------------------------------------------
     7. CROSS-TAB / CROSS-PAGE SYNC via storage events
  ----------------------------------------------------------------------- */
  window.addEventListener('storage', function (e) {
    if (!e.key) return;
    // If one tab writes the primary key, mirror to alt (and vice versa)
    if (e.key === KEYS.CART_PRIMARY && e.newValue !== null) {
      try { localStorage.setItem(KEYS.CART_ALT, e.newValue); } catch (_) {}
    } else if (e.key === KEYS.CART_ALT && e.newValue !== null) {
      try { localStorage.setItem(KEYS.CART_PRIMARY, e.newValue); } catch (_) {}
    } else if (e.key === KEYS.WISHLIST_PRIMARY && e.newValue !== null) {
      try { localStorage.setItem(KEYS.WISHLIST_ALT, e.newValue); } catch (_) {}
    } else if (e.key === KEYS.WISHLIST_ALT && e.newValue !== null) {
      try { localStorage.setItem(KEYS.WISHLIST_PRIMARY, e.newValue); } catch (_) {}
    }
    // Refresh badges any time cart/wishlist changes in another tab
    if ([KEYS.CART_PRIMARY, KEYS.CART_ALT, KEYS.WISHLIST_PRIMARY, KEYS.WISHLIST_ALT].indexOf(e.key) > -1) {
      updateBadges();
    }
  });

  /* -----------------------------------------------------------------------
     8. TOAST NOTIFICATION HELPER
  ----------------------------------------------------------------------- */
  function showToast(message, type) {
    type = type || 'info';
    // Try multiple possible toast element IDs/classes
    var toastEl = document.getElementById('toastBanner')
                || document.getElementById('nn-toast')
                || document.querySelector('.toast-banner')
                || document.querySelector('.nn-toast');
    if (!toastEl) {
      // Create one on the fly
      toastEl = document.createElement('div');
      toastEl.id = 'nn-toast-bridge';
      toastEl.style.cssText = 'position:fixed;bottom:24px;left:50%;transform:translateX(-50%);' +
        'background:#141414;color:#F7F3EE;padding:12px 24px;border-radius:4px;' +
        'font-size:14px;z-index:9999;opacity:0;transition:opacity 0.3s;pointer-events:none;';
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = message;
    toastEl.style.opacity = '1';
    clearTimeout(toastEl._nnTimer);
    toastEl._nnTimer = setTimeout(function () { toastEl.style.opacity = '0'; }, 3000);
  }

  /* -----------------------------------------------------------------------
     9. IMAGE ONERROR FALLBACK
  ----------------------------------------------------------------------- */
  function attachImageFallbacks() {
    document.querySelectorAll('img[src]').forEach(function (img) {
      if (!img.dataset.nnFallback) {
        img.dataset.nnFallback = '1';
        img.addEventListener('error', function () {
          if (!this.dataset.nnFallbackUsed) {
            this.dataset.nnFallbackUsed = '1';
            this.style.objectFit = 'cover';
            this.src = 'data:image/svg+xml,' + encodeURIComponent(
              '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">' +
              '<rect width="400" height="400" fill="#141414"/>' +
              '<text x="50%" y="50%" fill="#D8B480" font-size="18" text-anchor="middle" dy=".3em" font-family="Georgia,serif">Notes &amp; Noir</text>' +
              '</svg>'
            );
          }
        });
      }
    });
  }

  /* -----------------------------------------------------------------------
     10. ACTIVE NAV LINK HIGHLIGHT
  ----------------------------------------------------------------------- */
  function highlightActiveNavLink() {
    var currentPath = window.location.pathname.replace(/\\/g, '/');
    var currentFile = currentPath.split('/').pop() || 'index.html';
    document.querySelectorAll('a.nav-link, a.nn-nav-link, .nav-list a, .nn-nav a').forEach(function (a) {
      var href = (a.getAttribute('href') || '').split('?')[0].split('#')[0];
      var linkFile = href.split('/').pop();
      if (linkFile && linkFile === currentFile) {
        a.classList.add('active');
        a.setAttribute('aria-current', 'page');
      }
    });
  }

  /* -----------------------------------------------------------------------
     11. EXPOSE UNIFIED API
  ----------------------------------------------------------------------- */
  global.NN = {
    KEYS: KEYS,
    FREE_SHIPPING_THRESHOLD: FREE_SHIPPING_THRESHOLD,
    // Cart
    getCart:          getCart,
    saveCart:         saveCart,
    getCartCount:     getCartCount,
    getCartSubtotal:  getCartSubtotal,
    addToCart:        addToCart,
    removeFromCart:   removeFromCart,
    // Wishlist
    getWishlist:      getWishlist,
    saveWishlist:     saveWishlist,
    toggleWishlist:   toggleWishlist,
    isInWishlist:     isInWishlist,
    // UI
    updateBadges:          updateBadges,
    updateShippingBanner:  updateShippingBanner,
    showToast:             showToast,
    attachImageFallbacks:  attachImageFallbacks,
    // Search
    setSearchQuery:    setSearchQuery,
    getSearchQuery:    getSearchQuery,
    handleSearchSubmit: handleSearchSubmit
  };

  /* Backward-compat shim: i263084's NNShared and i263087's updateHeaderCounters */
  global.NNShared = {
    FREE_SHIPPING_THRESHOLD: FREE_SHIPPING_THRESHOLD,
    getCart:          getCart,
    saveCart:         saveCart,
    getWishlist:      getWishlist,
    getCartCount:     getCartCount,
    getCartSubtotal:  getCartSubtotal,
    addToCart:        addToCart,
    updateHeaderCounters: updateBadges,
    updateShippingBanner: updateShippingBanner
  };
  global.updateHeaderCounters = updateBadges;

  /* -----------------------------------------------------------------------
     12. BOOT
  ----------------------------------------------------------------------- */
  document.addEventListener('DOMContentLoaded', function () {
    updateBadges();
    attachImageFallbacks();
    highlightActiveNavLink();

    /* Wire header search forms across all design systems */
    document.querySelectorAll(
      '#headerSearchForm, #nn-search-form, .search-form, [data-nn-search-form]'
    ).forEach(function (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var input = form.querySelector('input[type="search"], input[type="text"], .search-input, #headerSearchInput, #nn-search-input');
        if (input && input.value.trim()) {
          handleSearchSubmit(input.value.trim());
        }
      });
    });

    /* Keyboard search trigger (Enter key on search input in topbar) */
    document.querySelectorAll('.nn-topbar input, .utility-bar input').forEach(function (inp) {
      inp.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && this.value.trim()) {
          handleSearchSubmit(this.value.trim());
        }
      });
    });
  });

}(window));
