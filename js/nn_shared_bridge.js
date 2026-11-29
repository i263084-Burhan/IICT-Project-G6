/**
 * Notes & Noir Fragrances — Master Unified Bridge (nn_shared_bridge.js)
 * =========================================================================
 * Connects and synchronizes all JavaScript files across the entire website
 * so that all buttons, carts, drawers, wishlists, and search functions
 * operate as one unified, seamless system.
 *
 * Connected JS files:
 *   - main_i263087.js (index, home, shop-all, mens, discover)
 *   - shared_i263085.js, data_i263085.js, shop_i263085.js, shopping-bag_i263085.js,
 *     product-details_i263085.js, scent-finder_i263085.js, blog_i263085.js, contact_i263085.js
 *   - shared_i263084.js, bestsellers_i263084.js, new-arrivals_i263084.js, notes_i263084.js
 *   - checkout_i263083.js, about_i263083.js
 *   - unisex_i263086.js, gift-quiz_i263086.js
 */

'use strict';

(function (global) {

  /* -----------------------------------------------------------------------
     1. Universal Storage Keys
  ----------------------------------------------------------------------- */
  const ALL_CART_KEYS = [
    'notesNoir_cart',            // i263084 canonical
    'nn_cart_i263085',           // i263085
    'nn_cart_items_i263087',     // i263087
    'notesAndNoir_cart'          // i263083
  ];

  const ALL_WISHLIST_KEYS = [
    'notesNoir_wishlist',        // i263084
    'nn_wishlist_i263085',       // i263085
    'notesAndNoir_wishlist'      // i263083
  ];

  const CART_COUNT_KEYS = [
    'nn_cart_count_i263087'
  ];

  const FREE_SHIPPING_THRESHOLD = 75;

  let isSyncing = false;

  /* -----------------------------------------------------------------------
     2. Safe JSON Storage Helpers
  ----------------------------------------------------------------------- */
  function safeRead(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return (parsed !== null && parsed !== undefined) ? parsed : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function safeWrite(key, value) {
    try {
      origSetItem.call(localStorage, key, JSON.stringify(value));
    } catch (_) {}
  }

  /* -----------------------------------------------------------------------
     2.1 Transparent LocalStorage Interception (Auto-mirrors all teammate writes)
  ----------------------------------------------------------------------- */
  const origSetItem = Storage.prototype.setItem;
  const origRemoveItem = Storage.prototype.removeItem;
  const origClear = Storage.prototype.clear;

  Storage.prototype.setItem = function (key, val) {
    origSetItem.apply(this, arguments);
    if (!isSyncing && (ALL_CART_KEYS.indexOf(key) > -1 || ALL_WISHLIST_KEYS.indexOf(key) > -1)) {
      isSyncing = true;
      try {
        if (ALL_CART_KEYS.indexOf(key) > -1) {
          let parsed = [];
          try { parsed = JSON.parse(val); } catch (_) {}
          if (Array.isArray(parsed)) {
            const list = parsed.map(normalizeItem).filter(Boolean);
            ALL_CART_KEYS.forEach(function (k) {
              if (k !== key) {
                try { origSetItem.call(localStorage, k, JSON.stringify(list)); } catch (_) {}
              }
            });
            const totalCount = list.reduce(function (sum, item) {
              return sum + (Number(item.quantity || item.qty) || 1);
            }, 0);
            CART_COUNT_KEYS.forEach(function (k) {
              try { origSetItem.call(localStorage, k, String(totalCount)); } catch (_) {}
            });
            updateBadges();
            broadcastCartUpdates(list);
          }
        } else if (ALL_WISHLIST_KEYS.indexOf(key) > -1) {
          let parsed = [];
          try { parsed = JSON.parse(val); } catch (_) {}
          if (Array.isArray(parsed)) {
            ALL_WISHLIST_KEYS.forEach(function (k) {
              if (k !== key) {
                try { origSetItem.call(localStorage, k, JSON.stringify(parsed)); } catch (_) {}
              }
            });
            updateBadges();
          }
        }
      } catch (_) {
      } finally {
        isSyncing = false;
      }
    }
  };

  Storage.prototype.removeItem = function (key) {
    origRemoveItem.apply(this, arguments);
    if (!isSyncing && (ALL_CART_KEYS.indexOf(key) > -1 || ALL_WISHLIST_KEYS.indexOf(key) > -1)) {
      isSyncing = true;
      try {
        if (ALL_CART_KEYS.indexOf(key) > -1) {
          ALL_CART_KEYS.forEach(function (k) {
            if (k !== key) {
              try { origSetItem.call(localStorage, k, '[]'); } catch (_) {}
            }
          });
          CART_COUNT_KEYS.forEach(function (k) {
            try { origSetItem.call(localStorage, k, '0'); } catch (_) {}
          });
          updateBadges();
          broadcastCartUpdates([]);
        } else if (ALL_WISHLIST_KEYS.indexOf(key) > -1) {
          ALL_WISHLIST_KEYS.forEach(function (k) {
            if (k !== key) {
              try { origSetItem.call(localStorage, k, '[]'); } catch (_) {}
            }
          });
          updateBadges();
        }
      } catch (_) {
      } finally {
        isSyncing = false;
      }
    }
  };

  Storage.prototype.clear = function () {
    origClear.apply(this, arguments);
    if (!isSyncing) {
      updateBadges();
      broadcastCartUpdates([]);
    }
  };

  /* -----------------------------------------------------------------------
     3. Item Normalization (Handles USD & PKR cleanly)
  ----------------------------------------------------------------------- */
  function normalizeItem(item) {
    if (!item) return null;
    const id = item.id || (item.name ? String(item.name).toLowerCase().replace(/[^a-z0-9]/g, '-') : 'item-' + Date.now());
    const name = item.name || item.title || item.product || 'Extrait de Parfum';
    let rawPrice = item.price !== undefined ? item.price : (item.unitPrice !== undefined ? item.unitPrice : 0);
    let price = Number(rawPrice) || 0;

    // Normalize test/PKR figures (>= 400) to clean luxury USD prices
    if (price >= 400) {
      if (price >= 6000) price = 65;
      else if (price >= 5000) price = 55;
      else if (price >= 4000) price = 45;
      else price = Math.round(price / 100);
    }
    if (price <= 0) price = 45;

    const quantity = Number(item.quantity || item.qty || 1) || 1;
    let image = item.image || item.imageSrc || item.thumbnail || '';
    const inPages = window.location.pathname.replace(/\\/g, '/').includes('/pages/');

    if (image && !image.startsWith('http') && !image.startsWith('data:')) {
      if (inPages && !image.startsWith('../')) {
        image = '../' + image.replace(/^(\.\/|\/)/, '');
      } else if (!inPages && image.startsWith('../')) {
        image = image.replace(/^\.\.\//, './');
      }
    }

    const size = item.size || '50 ml';
    const scentFamily = item.scentFamily || item.type || '';

    return {
      id: id,
      name: name,
      title: name,
      product: name,
      price: price,
      unitPrice: price,
      quantity: quantity,
      qty: quantity,
      image: image,
      imageSrc: image,
      size: size,
      scentFamily: scentFamily,
      type: scentFamily
    };
  }

  /* -----------------------------------------------------------------------
     4. Unified Cart State
  ----------------------------------------------------------------------- */
  function getCart() {
    for (let i = 0; i < ALL_CART_KEYS.length; i++) {
      const stored = safeRead(ALL_CART_KEYS[i], []);
      if (Array.isArray(stored) && stored.length > 0) {
        return stored.map(normalizeItem).filter(Boolean);
      }
    }
    return [];
  }

  function saveCart(cart) {
    if (isSyncing) return;
    isSyncing = true;
    try {
      const list = Array.isArray(cart) ? cart.map(normalizeItem).filter(Boolean) : [];

      // Write to every member's cart key simultaneously
      ALL_CART_KEYS.forEach(function (k) {
        safeWrite(k, list);
      });

      const totalCount = list.reduce(function (sum, item) {
        return sum + (Number(item.quantity || item.qty) || 1);
      }, 0);

      CART_COUNT_KEYS.forEach(function (k) {
        try { localStorage.setItem(k, String(totalCount)); } catch (_) {}
      });

      updateBadges();
      broadcastCartUpdates(list);
    } finally {
      isSyncing = false;
    }
  }

  function getCartCount(cart) {
    cart = cart || getCart();
    return cart.reduce(function (sum, i) {
      return sum + (Number(i.quantity || i.qty) || 1);
    }, 0);
  }

  function getCartSubtotal(cart) {
    cart = cart || getCart();
    return cart.reduce(function (sum, i) {
      const q = Number(i.quantity || i.qty) || 1;
      const p = Number(i.price || i.unitPrice) || 0;
      return sum + (p * q);
    }, 0);
  }

  function addToCart(product) {
    if (!product) return getCart();
    const item = normalizeItem(product);
    if (!item) return getCart();

    const cart = getCart();
    const existing = cart.find(function (it) {
      return it.id === item.id || (it.name.toLowerCase() === item.name.toLowerCase() && it.size === item.size);
    });

    if (existing) {
      existing.quantity = (Number(existing.quantity || existing.qty) || 1) + item.quantity;
      existing.qty = existing.quantity;
    } else {
      cart.push(item);
    }

    saveCart(cart);
    showToast('Added ' + item.name + ' to your fragrance bag.');
    return cart;
  }

  function removeFromCart(productId, size) {
    let cart = getCart();
    cart = cart.filter(function (it) {
      if (size) return !(it.id === productId && it.size === size);
      return it.id !== productId;
    });
    saveCart(cart);
    return cart;
  }

  function clearCart() {
    saveCart([]);
    showToast('Your fragrance bag has been cleared.');
  }

  /* -----------------------------------------------------------------------
     5. Unified Wishlist State
  ----------------------------------------------------------------------- */
  function getWishlist() {
    for (let i = 0; i < ALL_WISHLIST_KEYS.length; i++) {
      const items = safeRead(ALL_WISHLIST_KEYS[i], []);
      if (Array.isArray(items) && items.length > 0) return items;
    }
    return [];
  }

  function saveWishlist(wl) {
    const list = Array.isArray(wl) ? wl : [];
    ALL_WISHLIST_KEYS.forEach(function (k) {
      safeWrite(k, list);
    });
    updateBadges();
    document.dispatchEvent(new CustomEvent('nn:wishlistUpdated', {
      detail: { wishlist: list, count: list.length }
    }));
  }

  function toggleWishlist(product) {
    if (!product || !product.id) return getWishlist();
    let wl = getWishlist();
    const idx = wl.findIndex(function (i) {
      return (typeof i === 'string' ? i : i.id) === product.id;
    });

    if (idx > -1) {
      wl.splice(idx, 1);
      showToast('Removed from wishlist.');
    } else {
      wl.push({
        id: product.id,
        name: product.name || product.title || 'Fragrance',
        price: Number(product.price || product.unitPrice) || 45,
        image: product.image || ''
      });
      showToast('Saved to wishlist.');
    }
    saveWishlist(wl);
    return wl;
  }

  /* -----------------------------------------------------------------------
     6. Badge & Counter Sync Across All Layouts
  ----------------------------------------------------------------------- */
  function updateBadges() {
    const cart = getCart();
    const wl = getWishlist();
    const count = getCartCount(cart);
    const wlCount = wl.length;
    const subtotal = getCartSubtotal(cart);

    // Cart counters
    const cartSelectors = [
      '[data-cart-count]',
      '#nn-cart-count',
      '#cartBadgeCount',
      '#discCartBadge',
      '#cartCount',
      '#header-cart-count',
      '.cart-badge',
      '.cart-count',
      '.disc-cart-badge',
      '.badge-cart'
    ];
    cartSelectors.forEach(function (sel) {
      document.querySelectorAll(sel).forEach(function (el) {
        el.textContent = String(count);
      });
    });

    // Wishlist counters
    const wlSelectors = [
      '[data-wishlist-count]',
      '#nn-wishlist-count',
      '#wishlistCount',
      '#header-wishlist-count',
      '.wishlist-count'
    ];
    wlSelectors.forEach(function (sel) {
      document.querySelectorAll(sel).forEach(function (el) {
        el.textContent = String(wlCount);
      });
    });

    // Shipping promotion banner
    updateShippingBanner(subtotal);
  }

  function updateShippingBanner(subtotal) {
    const bannerSelectors = [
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
          const rem = FREE_SHIPPING_THRESHOLD - subtotal;
          el.textContent = 'Add $' + rem.toFixed(2) + ' more for free shipping';
        }
      });
    });
  }

  /* -----------------------------------------------------------------------
     7. Cross-File Broadcasts & Re-render Triggers
  ----------------------------------------------------------------------- */
  function broadcastCartUpdates(cart) {
    const totalCount = getCartCount(cart);
    const subtotal = getCartSubtotal(cart);

    // 1. Dispatch custom events for standard listeners
    document.dispatchEvent(new CustomEvent('nn:cartUpdated', {
      detail: { cart: cart, totalItems: totalCount, subtotal: subtotal }
    }));
    document.dispatchEvent(new CustomEvent('cart:updated', {
      detail: { cart: cart, count: totalCount, subtotal: subtotal }
    }));

    // 2. Trigger i263087 drawer re-render if loaded
    if (global.NotesAndNoir && typeof global.NotesAndNoir.renderCartDrawer === 'function') {
      try { global.NotesAndNoir.renderCartDrawer(); } catch (_) {}
    }

    // 3. Trigger i263085 offcanvas drawer re-render if loaded
    if (global.NNStore && typeof global.NNStore.updateHeaderBadges === 'function') {
      try { global.NNStore.updateHeaderBadges(); } catch (_) {}
    }

    // 4. Trigger shopping-bag page recalculation if present
    const shoppingBagTable = document.getElementById('nn-bag-items-body');
    if (shoppingBagTable && typeof global.location !== 'undefined') {
      // Re-trigger initializeCartData if on shopping-bag page
      if (global.NNShoppingBag && typeof global.NNShoppingBag.calculateSummary === 'function') {
        try { global.NNShoppingBag.calculateSummary(); } catch (_) {}
      }
    }

    // 5. Trigger i263086 unisex modal re-render
    const cartItemsContainer = document.getElementById('cartItemsContainer');
    const cartTotalAmount = document.getElementById('cartTotalAmount');
    if (cartItemsContainer) {
      if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p class="cart-empty-text">Your bag is currently empty.</p>';
      } else {
        cartItemsContainer.innerHTML = cart.map(function (it, idx) {
          return '<div class="cart-item-row">' +
            '<div><div class="cart-item-name">' + it.name + '</div>' +
            '<div class="cart-item-meta">$' + it.price.toFixed(2) + ' &times; ' + (it.quantity || 1) + '</div></div>' +
            '<button type="button" class="cart-remove-btn" data-nn-remove-id="' + it.id + '">Remove</button>' +
            '</div>';
        }).join('');
      }
      if (cartTotalAmount) {
        cartTotalAmount.textContent = '$' + subtotal.toFixed(2);
      }
    }
  }

  /* -----------------------------------------------------------------------
     8. Luxury Toast Notifications
  ----------------------------------------------------------------------- */
  function showToast(message) {
    let toast = document.getElementById('nn-toast-bridge')
             || document.getElementById('toastBanner')
             || document.getElementById('nn-toast');

    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'nn-toast-bridge';
      toast.style.cssText = 'position:fixed;bottom:24px;left:50%;transform:translateX(-50%);' +
        'background:#141414;color:#F7F3EE;padding:12px 24px;border-radius:4px;border:1px solid #D8B480;' +
        'font-size:14px;z-index:999999;opacity:0;transition:opacity 0.3s ease;pointer-events:none;box-shadow:0 8px 30px rgba(0,0,0,0.5);';
      document.body.appendChild(toast);
    }

    toast.textContent = message;
    toast.style.opacity = '1';
    clearTimeout(toast._nnTimer);
    toast._nnTimer = setTimeout(function () {
      toast.style.opacity = '0';
    }, 3000);
  }

  /* -----------------------------------------------------------------------
     9. Search & Filter Routing
  ----------------------------------------------------------------------- */
  function handleSearchSubmit(query) {
    if (!query || !query.trim()) return;
    const q = query.trim();
    const inPages = window.location.pathname.replace(/\\/g, '/').includes('/pages/');
    const target = inPages ? 'shop-all.html?q=' : 'pages/shop-all.html?q=';
    window.location.href = target + encodeURIComponent(q);
  }

  /* -----------------------------------------------------------------------
     10. Global Button Interceptor & Action Wireup
     ----------------------------------------------------------------------- */
  function wireAllButtons() {
    let preClickCartSnapshot = '';
    let preClickWishlistSnapshot = '';

    // Capture cart & wishlist state before page-specific click handlers run
    document.addEventListener('click', function () {
      preClickCartSnapshot = JSON.stringify(getCart());
      preClickWishlistSnapshot = JSON.stringify(getWishlist());
    }, true);

    document.addEventListener('click', function (e) {
      // 1. Add to Cart Clicks (only act if page-specific handler did not already add)
      const addBtn = e.target.closest('.card-btn, .btn-add-cart, .nn-add-cart-btn, .nn-na-add-btn, [data-add-to-cart], #modal-add-to-cart-btn, #genAddBagBtn, .nn-btn-add, .add-to-cart-btn, .btn-primary[data-id]');
      if (addBtn) {
        if (addBtn.dataset.nnManaged === 'true' || JSON.stringify(getCart()) !== preClickCartSnapshot) {
          return;
        }
        const card = addBtn.closest('.product-card, .mens-card, .catalog-card, .nn-product-card, .nn-na-card, .bestseller-card, .na-card, .card, article');
        let id = addBtn.getAttribute('data-id') || (card && (card.getAttribute('data-id') || card.getAttribute('data-product-id')));
        let name = addBtn.getAttribute('data-product') || addBtn.getAttribute('data-name') || (card && card.getAttribute('data-name'));
        let price = addBtn.getAttribute('data-price') || (card && card.getAttribute('data-price'));
        let image = addBtn.getAttribute('data-image') || '';

        if (!name && card) {
          const t = card.querySelector('.product-title, .mens-card-title, .card-title, .nn-product-title, .nn-na-title, .bestseller-title, .na-title, h2, h3, h4');
          if (t) name = t.textContent.trim();
        }
        if (!price && card) {
          const pEl = card.querySelector('.product-price, .price, .mens-card-price, .nn-product-price, .nn-na-price, .bestseller-price, .na-price');
          if (pEl) {
            const m = pEl.textContent.replace(/,/g, '').match(/\d+(\.\d+)?/);
            if (m) price = m[0];
          }
        }
        if (!image && card) {
          const imgEl = card.querySelector('img');
          if (imgEl) image = imgEl.getAttribute('src') || '';
        }

        if (name) {
          addToCart({
            id: id || name.toLowerCase().replace(/[^a-z0-9]/g, '-'),
            name: name,
            price: price || 45,
            image: image
          });

          const orig = addBtn.innerHTML;
          addBtn.innerHTML = 'Added &#10003;';
          addBtn.classList.add('added');
          setTimeout(function () {
            addBtn.innerHTML = orig;
            addBtn.classList.remove('added');
          }, 1200);
        }
        return;
      }

      // 1.1 Wishlist Toggle Clicks (only act if page-specific handler did not already toggle)
      const wlBtn = e.target.closest('.wishlist-btn, .btn-wishlist, [data-wishlist-toggle], .card-wishlist');
      if (wlBtn) {
        if (JSON.stringify(getWishlist()) !== preClickWishlistSnapshot) {
          return;
        }
        e.preventDefault();
        const card = wlBtn.closest('.product-card, .mens-card, .catalog-card, .nn-product-card, .bestseller-card, .na-card, .card, article');
        let id = wlBtn.getAttribute('data-id') || (card && card.getAttribute('data-id'));
        let name = wlBtn.getAttribute('data-product') || wlBtn.getAttribute('data-name') || (card && card.getAttribute('data-name'));
        let price = wlBtn.getAttribute('data-price') || (card && card.getAttribute('data-price'));
        let image = wlBtn.getAttribute('data-image') || '';

        if (!name && card) {
          const t = card.querySelector('.product-title, .mens-card-title, .card-title, .nn-product-title, .bestseller-title, .na-title, h2, h3, h4');
          if (t) name = t.textContent.trim();
        }

        if (name || id) {
          toggleWishlist({
            id: id || (name ? name.toLowerCase().replace(/[^a-z0-9]/g, '-') : 'fragrance-' + Date.now()),
            name: name || 'Artisan Fragrance',
            price: price || 45,
            image: image
          });
          wlBtn.classList.toggle('active');
        }
        return;
      }

      // 2. Remove item click in unisex cart modal & bag
      const removeBtn = e.target.closest('[data-nn-remove-id], .cart-remove-btn, .bag-item-remove');
      if (removeBtn) {
        if (removeBtn.hasAttribute('data-remove-index')) return;
        const remId = removeBtn.getAttribute('data-nn-remove-id') || removeBtn.getAttribute('data-id');
        if (remId) {
          removeFromCart(remId);
        }
        return;
      }

      // 3. Clear Cart Click in modals
      const clearBtn = e.target.closest('#clearCartBtn, #cartClearBtn, #nn-clear-bag-btn');
      if (clearBtn) {
        clearCart();
        return;
      }

      // 4. Cart Open Buttons
      const cartOpenBtn = e.target.closest('#headerCartBtn, #discCartBtn, #cartBtn, [data-bs-target="#nn-cart-offcanvas"], .cart-toggle-btn');
      if (cartOpenBtn) {
        // If on i263087 page, open drawer
        if (global.NotesAndNoir && typeof global.NotesAndNoir.openCartDrawer === 'function') {
          e.preventDefault();
          global.NotesAndNoir.openCartDrawer();
        }
      }
    });

    // 5. Custom Event Listener for Quiz & Unisex
    document.addEventListener('notesnoir:add-to-cart', function (e) {
      const d = e.detail || {};
      if (d.name) {
        addToCart({
          id: d.id || d.name.toLowerCase().replace(/[^a-z0-9]/g, '-'),
          name: d.name,
          price: d.price || 55,
          scentFamily: d.type || ''
        });
      }
    });

    // 6. Search Forms Wireup
    document.querySelectorAll('#searchForm, #headerSearchForm, .search-bar, [role="search"]').forEach(function (form) {
      form.addEventListener('submit', function (ev) {
        const input = form.querySelector('input[type="search"], input[type="text"], input[name="q"]');
        if (input && input.value.trim()) {
          ev.preventDefault();
          handleSearchSubmit(input.value);
        }
      });
    });
  }

  /* -----------------------------------------------------------------------
     11. Image Fallback Injection
  ----------------------------------------------------------------------- */
  function attachImageFallbacks() {
    document.querySelectorAll('img').forEach(function (img) {
      if (!img.dataset.nnFallbackBound) {
        img.dataset.nnFallbackBound = '1';
        img.addEventListener('error', function () {
          if (!this.dataset.nnFallbackUsed) {
            this.dataset.nnFallbackUsed = '1';
            this.style.objectFit = 'cover';
            this.src = 'data:image/svg+xml,' + encodeURIComponent(
              '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="500" viewBox="0 0 400 500">' +
              '<rect width="400" height="500" fill="#141414"/>' +
              '<circle cx="200" cy="220" r="70" fill="none" stroke="#D8B480" stroke-width="1.5" stroke-dasharray="4 4"/>' +
              '<text x="50%" y="225" fill="#D8B480" font-size="28" text-anchor="middle" font-family="Georgia,serif">N&amp;N</text>' +
              '<text x="50%" y="360" fill="#F7F3EE" font-size="14" letter-spacing="3" text-anchor="middle" font-family="sans-serif">NOTES &amp; NOIR</text>' +
              '<text x="50%" y="385" fill="#D8B480" font-size="10" letter-spacing="2" text-anchor="middle" font-family="sans-serif">EXTRAIT DE PARFUM</text>' +
              '</svg>'
            );
          }
        });
      }
    });
  }

  /* -----------------------------------------------------------------------
     12. Cross-Tab Storage Event Synchronization
  ----------------------------------------------------------------------- */
  window.addEventListener('storage', function (e) {
    if (!e.key) return;
    if (ALL_CART_KEYS.indexOf(e.key) > -1 || ALL_WISHLIST_KEYS.indexOf(e.key) > -1) {
      updateBadges();
      const currentCart = getCart();
      broadcastCartUpdates(currentCart);
    }
  });

  /* -----------------------------------------------------------------------
     13. Expose Unified API and Backward-Compatibility Bridges
  ----------------------------------------------------------------------- */
  global.NN = {
    getCart: getCart,
    saveCart: saveCart,
    addToCart: addToCart,
    removeFromCart: removeFromCart,
    clearCart: clearCart,
    getCartCount: getCartCount,
    getCartSubtotal: getCartSubtotal,
    getWishlist: getWishlist,
    saveWishlist: saveWishlist,
    toggleWishlist: toggleWishlist,
    updateBadges: updateBadges,
    updateShippingBanner: updateShippingBanner,
    showToast: showToast,
    handleSearchSubmit: handleSearchSubmit
  };

  // i263084 compatibility bridge
  global.NNShared = {
    FREE_SHIPPING_THRESHOLD: FREE_SHIPPING_THRESHOLD,
    getCart: getCart,
    saveCart: saveCart,
    getWishlist: getWishlist,
    getCartCount: getCartCount,
    getCartSubtotal: getCartSubtotal,
    addToCart: addToCart,
    updateHeaderCounters: updateBadges,
    updateShippingBanner: updateShippingBanner
  };
  global.updateHeaderCounters = updateBadges;

  /* -----------------------------------------------------------------------
     14. Initialize Everything on DOM Ready
  ----------------------------------------------------------------------- */
  document.addEventListener('DOMContentLoaded', function () {
    // Sync cart across keys initially to ensure consistent state
    const currentCart = getCart();
    if (currentCart.length > 0) {
      saveCart(currentCart);
    }
    updateBadges();
    attachImageFallbacks();
    wireAllButtons();
  });

})(window);
