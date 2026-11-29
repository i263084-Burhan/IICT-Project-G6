/**
 * Notes & Noir Fragrances — Master Controller (script_i263084.js)
 * Roll Number: i263084
 * Pages Controlled:
 *   1. Bestsellers (pages/bestsellers.html)
 *   2. New Arrivals (pages/new-arrivals.html)
 *   3. Shop by Fragrance Notes (pages/shop-by-notes.html)
 *
 * Implements all 6 Rubric Categories:
 *   1. Data & Display (Dynamic rendering of Bestsellers, New Arrivals & 9 Notes + Live Search)
 *   2. State & Memory (localStorage synchronization with teammates for cart, wishlist, and active note)
 *   3. Logic & Calculation ($75 free-shipping real-time calculation & live progress banner)
 *   4. Interaction (Quick-View modal with note pyramids, dynamic 50ml/100ml price recalculation, Add to Cart & Wishlist)
 *   5. Forms & Input (Live validation for "Find Your Signature Scent / Get Note Alerts" modal)
 *   6. Responsive & Accessible (Keyboard Enter/Space on cards, ARIA live regions, focus-visible outlines)
 */

'use strict';

(function (global) {

  /* =========================================================================
     1. SHARED DATA ARRAYS & CATALOG OBJECTS
     ========================================================================= */

  const FRAGRANCE_NOTES = [
    {
      id: 'citrus',
      name: 'Citrus',
      image: '../images/notes/citrus.jpg',
      alt: 'Close-up macro photograph of fresh sliced citrus oranges and lemon halves',
      description: 'Zesty Calabrian bergamot, sweet mandarin, and crisp lemon zest.',
      fallbackColors: ['#F9D98C', '#E07A28']
    },
    {
      id: 'floral',
      name: 'Floral',
      image: '../images/notes/floral.jpg',
      alt: 'Close-up macro photograph of soft blush pink roses in full bloom',
      description: 'Velvety Damask rose, white jasmine petals, and luminous iris.',
      fallbackColors: ['#F3D0D7', '#C96B84']
    },
    {
      id: 'woody',
      name: 'Woody',
      image: '../images/notes/woody.jpg',
      alt: 'Close-up macro photograph of rich textured natural wood bark and oud chips',
      description: 'Smoky Indonesian agarwood, Atlas cedarwood, and vetiver root.',
      fallbackColors: ['#B38B67', '#5E3F28']
    },
    {
      id: 'vanilla',
      name: 'Vanilla',
      image: '../images/notes/vanilla.jpg',
      alt: 'Close-up macro photograph of creamy vanilla orchid blossoms beside vanilla bean pods',
      description: 'Bourbon vanilla beans, toasted benzoin, and whipped cream musk.',
      fallbackColors: ['#F4E6CE', '#8B623D']
    },
    {
      id: 'spicy',
      name: 'Spicy',
      image: '../images/notes/spicy.jpg',
      alt: 'Close-up macro photograph of rolled cinnamon sticks and star anise on linen',
      description: 'Crimson saffron, black pepper, cardamom pod, and warm nutmeg.',
      fallbackColors: ['#CD8258', '#75331E']
    },
    {
      id: 'amber',
      name: 'Amber',
      image: '../images/notes/amber.jpg',
      alt: 'Close-up macro photograph of glowing translucent golden amber resin pieces',
      description: 'Golden fossilized amber, labdanum resin, and warm solar balsam.',
      fallbackColors: ['#F0B35B', '#8E4316']
    },
    {
      id: 'musk',
      name: 'Musk',
      image: '../images/notes/musk.jpg',
      alt: 'Close-up macro photograph of soft velvety white fabric texture representing musk',
      description: 'Skin-close cashmere musk, clean white linen, and sheer ambrette.',
      fallbackColors: ['#F6F3EE', '#C7BFB5']
    },
    {
      id: 'fresh',
      name: 'Fresh',
      image: '../images/notes/fresh.jpg',
      alt: 'Close-up macro photograph of crisp dewy green mint and eucalyptus leaves',
      description: 'Dewy marine ozone, crushed spearmint, and morning mountain mist.',
      fallbackColors: ['#C5E2CE', '#3E7B56']
    },
    {
      id: 'gourmand',
      name: 'Gourmand',
      image: '../images/notes/gourmand.jpg',
      alt: 'Close-up macro photograph of rich dark chocolate pralines and golden caramel',
      description: 'Dark roasted cacao, salted caramel, almond praline, and warm tonka.',
      fallbackColors: ['#9A6C4C', '#3F2316']
    }
  ];

  const BESTSELLERS = [
    {
      id: 'midnight-oud',
      name: 'Midnight Oud',
      rating: 4.8,
      reviewCount: '2.4k',
      price: 89.99,
      price100: 89.99,
      price50: 59.99,
      category: 'Oud & Woods',
      topNotes: 'Calabrian Bergamot, Wild Thyme',
      heartNotes: 'Smoky Indonesian Agarwood, Papyrus',
      baseNotes: 'Black Amber, Roasted Tonka Bean',
      image: '../images/bestsellers/midnight-oud.svg',
      alt: 'Midnight Oud luxury dark obsidian square glass perfume bottle surrounded by black oud wood pieces',
      bottleColor: '#1E1D20',
      capColor: '#484440',
      backdropColors: ['#EFE5DA', '#D6C6B4'],
      botanicalType: 'oud'
    },
    {
      id: 'blush-bloom',
      name: 'Blush Bloom',
      rating: 4.7,
      reviewCount: '1.8k',
      price: 79.99,
      price100: 79.99,
      price50: 52.99,
      category: 'Velvet Florals',
      topNotes: 'Pink Pepper, Mandarin Zest',
      heartNotes: 'Damask Rose, Golden Saffron',
      baseNotes: 'Cashmere Musk, Amber Crystal',
      image: '../images/bestsellers/blush-bloom.jpg',
      alt: 'Blush Bloom luxury blush pink glass perfume bottle with crystal cap surrounded by fresh pink roses',
      bottleColor: '#E5B2BC',
      capColor: '#F5EFEF',
      backdropColors: ['#F3E6DF', '#E1C5BC'],
      botanicalType: 'roses'
    },
    {
      id: 'ocean-breeze',
      name: 'Ocean Breeze',
      rating: 4.8,
      reviewCount: '1.6k',
      price: 84.99,
      price100: 84.99,
      price50: 56.99,
      category: 'Fresh Aquatic',
      topNotes: 'Sea Salt, Sicilian Lemon',
      heartNotes: 'Coastal Sage, Aquatic Mint',
      baseNotes: 'Driftwood, White Ambergris',
      image: '../images/bestsellers/ocean-breeze.jpg',
      alt: 'Ocean Breeze luxury deep cobalt blue glass perfume bottle with silver cap beside coastal stones',
      bottleColor: '#1E4C8A',
      capColor: '#CFD5DC',
      backdropColors: ['#EFE6DC', '#D4CFC8'],
      botanicalType: 'stones'
    },
    {
      id: 'amber-touch',
      name: 'Amber Touch',
      rating: 4.7,
      reviewCount: '1.2k',
      price: 82.99,
      price100: 82.99,
      price50: 54.99,
      category: 'Amber & Spice',
      topNotes: 'Bitter Orange, Cardamom Pods',
      heartNotes: 'Golden Amber Resin, Labdanum',
      baseNotes: 'Creamy Sandalwood, Dark Vanilla',
      image: '../images/bestsellers/amber-touch.jpg',
      alt: 'Amber Touch luxury warm golden-amber glass perfume bottle beside glowing amber resin pieces',
      bottleColor: '#C57626',
      capColor: '#4C3320',
      backdropColors: ['#F2E6D6', '#DEC39E'],
      botanicalType: 'amber'
    },
    {
      id: 'velvet-musk',
      name: 'Velvet Musk',
      rating: 4.8,
      reviewCount: '1.1k',
      price: 85.99,
      price100: 85.99,
      price50: 57.99,
      category: 'Floral Musk',
      topNotes: 'White Peach, Bergamot',
      heartNotes: 'Orris Root, Jasmine Petals',
      baseNotes: 'Clean White Musk, Soft Cedar',
      image: '../images/bestsellers/velvet-musk.jpg',
      alt: 'Velvet Musk luxury deep olive-green glass perfume bottle surrounded by white blossoms and forest moss',
      bottleColor: '#455731',
      capColor: '#C5A263',
      backdropColors: ['#EFE6DA', '#D4D6C5'],
      botanicalType: 'moss'
    },
    {
      id: 'royal-essence',
      name: 'Royal Essence',
      rating: 4.7,
      reviewCount: '980',
      price: 87.99,
      price100: 87.99,
      price50: 58.99,
      category: 'Leather & Oud',
      topNotes: 'Black Pepper, Cardamom',
      heartNotes: 'Royal Agarwood, Incense',
      baseNotes: 'Tuscan Leather, Smoked Vetiver',
      image: '../images/bestsellers/royal-essence.jpg',
      alt: 'Royal Essence luxury deep violet glass perfume bottle with bronze cap surrounded by purple flowers',
      bottleColor: '#4B2B6E',
      capColor: '#9E744B',
      backdropColors: ['#EFE5DA', '#D8C7D8'],
      botanicalType: 'violet'
    }
  ];

  const NEW_ARRIVALS = [
    {
      id: 'noir-essence',
      name: 'Noir Essence',
      rating: 4.7,
      reviewCount: '1.1k',
      price: 89.99,
      price100: 89.99,
      price50: 59.99,
      category: 'Oud & Woods',
      topNotes: 'Smoked Birch, Saffron',
      heartNotes: 'Aged Agarwood, Papyrus',
      baseNotes: 'Black Amber, Roasted Tonka',
      image: '../images/bestsellers/midnight-oud.svg',
      alt: 'Noir Essence luxury dark obsidian square glass perfume bottle with dark wood cap — new arrival',
      bottleColor: '#1A1820',
      capColor: '#3B3530',
      backdropColors: ['#EFE5DA', '#D6C6B4'],
      botanicalType: 'oud'
    },
    {
      id: 'rose-bloom',
      name: 'Rosé Bloom',
      rating: 4.6,
      reviewCount: '980',
      price: 79.99,
      price100: 79.99,
      price50: 52.99,
      category: 'Velvet Florals',
      topNotes: 'Lychee, Pink Pepper',
      heartNotes: 'Damask Rose, Peony',
      baseNotes: 'White Cedar, Sheer Musk',
      image: '../images/bestsellers/blush-bloom.jpg',
      alt: 'Rosé Bloom luxury blush pink glass perfume bottle with crystal cap and pink roses — new arrival',
      bottleColor: '#E5B2BC',
      capColor: '#F5EFEF',
      backdropColors: ['#F3E6DF', '#E1C5BC'],
      botanicalType: 'roses'
    },
    {
      id: 'aqua-horizon',
      name: 'Aqua Horizon',
      rating: 4.7,
      reviewCount: '740',
      price: 84.99,
      price100: 84.99,
      price50: 56.99,
      category: 'Fresh Aquatic',
      topNotes: 'Marine Air, Crisp Lime',
      heartNotes: 'Sea Lavender, Ozone',
      baseNotes: 'Smoked Cedar, Ambergris',
      image: '../images/bestsellers/ocean-breeze.jpg',
      alt: 'Aqua Horizon luxury deep cobalt blue glass perfume bottle with black cap and ocean water splash',
      bottleColor: '#1A3A6E',
      capColor: '#1C1C1C',
      backdropColors: ['#EFE6DC', '#C8D4E0'],
      botanicalType: 'ocean'
    },
    {
      id: 'amber-luxe',
      name: 'Amber Luxe',
      rating: 4.6,
      reviewCount: '690',
      price: 82.99,
      price100: 82.99,
      price50: 54.99,
      category: 'Amber & Spice',
      topNotes: 'Cinnamon Bark, Sweet Orange',
      heartNotes: 'Benzoin Tear, Warm Amber',
      baseNotes: 'Vanilla Orchid, Sandalwood',
      image: '../images/bestsellers/amber-touch.jpg',
      alt: 'Amber Luxe luxury warm golden-amber glass perfume bottle with glowing amber resin',
      bottleColor: '#C57626',
      capColor: '#4C3320',
      backdropColors: ['#F2E6D6', '#DEC39E'],
      botanicalType: 'amber'
    },
    {
      id: 'verdant-muse',
      name: 'Verdant Muse',
      rating: 4.7,
      reviewCount: '860',
      price: 85.99,
      price100: 85.99,
      price50: 57.99,
      category: 'Green Herbal',
      topNotes: 'Crushed Basil, Bergamot',
      heartNotes: 'Green Tea, White Lily',
      baseNotes: 'Oakmoss, Vetiver Root',
      image: '../images/bestsellers/velvet-musk.jpg',
      alt: 'Verdant Muse luxury deep olive-green glass perfume bottle with white blossoms',
      bottleColor: '#3D5428',
      capColor: '#C5A263',
      backdropColors: ['#EFE6DA', '#D4D6C5'],
      botanicalType: 'moss'
    },
    {
      id: 'violet-dream',
      name: 'Violet Dream',
      rating: 4.6,
      reviewCount: '720',
      price: 87.99,
      price100: 87.99,
      price50: 58.99,
      category: 'Floral Amber',
      topNotes: 'Black Currant, Mandarin',
      heartNotes: 'Night-blooming Violet, Orris',
      baseNotes: 'Warm Balsam, Cashmere',
      image: '../images/bestsellers/royal-essence.jpg',
      alt: 'Violet Dream luxury deep violet glass perfume bottle with bronze cap and purple flowers',
      bottleColor: '#4B2B6E',
      capColor: '#9E744B',
      backdropColors: ['#EFE5DA', '#D8C7D8'],
      botanicalType: 'violet'
    }
  ];

  // Combined master catalog for searching across all creations
  const ALL_FRAGRANCES = [].concat(BESTSELLERS, NEW_ARRIVALS);

  /* =========================================================================
     2. STATE & MEMORY (SYNCHRONIZED WITH TEAMMATES' LOCALSTORAGE)
     ========================================================================= */

  const CART_KEY = 'notesNoir_cart';
  const WISHLIST_KEY = 'notesNoir_wishlist';
  const NOTE_KEY = 'notesNoir_selectedNote';
  const FREE_SHIPPING_THRESHOLD = 75;

  const buttonTimers = new Map();

  function safeGet(key, fallback) {
    try {
      const val = localStorage.getItem(key);
      if (!val) return fallback;
      const parsed = JSON.parse(val);
      return parsed !== null && parsed !== undefined ? parsed : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function safeSet(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (_) {}
  }

  function getCart() {
    if (global.NN && typeof global.NN.getCart === 'function') {
      return global.NN.getCart();
    }
    return safeGet(CART_KEY, []);
  }

  function getWishlist() {
    if (global.NN && typeof global.NN.getWishlist === 'function') {
      return global.NN.getWishlist();
    }
    return safeGet(WISHLIST_KEY, []);
  }

  function getCartCount() {
    const cart = getCart();
    return cart.reduce(function (sum, item) {
      return sum + (Number(item.quantity || item.qty) || 1);
    }, 0);
  }

  function getCartSubtotal() {
    const cart = getCart();
    return cart.reduce(function (sum, item) {
      const p = Number(item.price || item.unitPrice) || 0;
      const q = Number(item.quantity || item.qty) || 1;
      return sum + (p * q);
    }, 0);
  }

  /* =========================================================================
     3. LOGIC & CALCULATION (FREE SHIPPING REAL-TIME PROGRESS)
     ========================================================================= */

  function updateShippingBanner() {
    const subtotal = getCartSubtotal();
    const promoEls = document.querySelectorAll('[data-shipping-promo], #shipping-promo-text, .shipping-promo');

    promoEls.forEach(function (el) {
      if (subtotal <= 0) {
        el.textContent = 'Free shipping on orders over $75';
      } else if (subtotal >= FREE_SHIPPING_THRESHOLD) {
        el.textContent = "You've unlocked Free Shipping! (Cart: $" + subtotal.toFixed(2) + ")";
      } else {
        const remaining = (FREE_SHIPPING_THRESHOLD - subtotal).toFixed(2);
        el.textContent = 'Add $' + remaining + ' more for free shipping on orders over $75';
      }
    });
  }

  function updateHeaderCounters() {
    const count = getCartCount();
    const wl = getWishlist();
    const wlCount = wl.length;

    document.querySelectorAll('[data-cart-count], #cart-count').forEach(function (el) {
      el.textContent = String(count);
    });

    document.querySelectorAll('[data-wishlist-count], #wishlist-count').forEach(function (el) {
      el.textContent = String(wlCount);
    });

    updateShippingBanner();
  }

  function addItemToCart(product, size) {
    size = size || '100 ml';
    let price = product.price;
    if (size === '50 ml' && product.price50) price = product.price50;
    else if (size === '100 ml' && product.price100) price = product.price100;

    if (global.NN && typeof global.NN.addToCart === 'function') {
      global.NN.addToCart({
        id: product.id + (size === '50 ml' ? '-50' : ''),
        name: product.name,
        price: price,
        image: product.image,
        size: size,
        quantity: 1
      });
    } else {
      let cart = getCart();
      const existing = cart.find(function (item) {
        return item.id === product.id && item.size === size;
      });
      if (existing) {
        existing.quantity = (Number(existing.quantity) || 1) + 1;
      } else {
        cart.push({
          id: product.id,
          name: product.name,
          price: Number(price),
          image: product.image,
          size: size,
          quantity: 1
        });
      }
      safeSet(CART_KEY, cart);
    }

    updateHeaderCounters();
  }

  function toggleWishlistItem(product) {
    if (global.NN && typeof global.NN.toggleWishlist === 'function') {
      global.NN.toggleWishlist({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image
      });
    } else {
      let wl = getWishlist();
      const idx = wl.findIndex(function (it) {
        return (typeof it === 'string' ? it : it.id) === product.id;
      });
      if (idx > -1) {
        wl.splice(idx, 1);
      } else {
        wl.push({
          id: product.id,
          name: product.name,
          price: product.price,
          image: product.image
        });
      }
      safeSet(WISHLIST_KEY, wl);
    }
    updateHeaderCounters();
  }

  /* =========================================================================
     4. SVG FALLBACK IMAGE GENERATION
     ========================================================================= */

  function createProductSvgFallback(product) {
    const bgLight = (product.backdropColors && product.backdropColors[0]) || '#EFE5DA';
    const bgDark = (product.backdropColors && product.backdropColors[1]) || '#D6C6B4';
    const bottleColor = product.bottleColor || '#2A2019';
    const capColor = product.capColor || '#484440';

    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" width="300" height="300">
        <defs>
          <linearGradient id="bg-${product.id}" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="${bgLight}"/>
            <stop offset="100%" stop-color="${bgDark}"/>
          </linearGradient>
        </defs>
        <rect width="300" height="300" fill="url(#bg-${product.id})"/>
        <ellipse cx="150" cy="252" rx="88" ry="14" fill="#3B2F26" opacity="0.18"/>
        <rect x="128" y="48" width="44" height="30" rx="4" fill="${capColor}" stroke="#FFFFFF" stroke-opacity="0.3"/>
        <rect x="138" y="78" width="24" height="10" fill="#B5976E"/>
        <rect x="96" y="88" width="108" height="158" rx="10" fill="${bottleColor}" stroke="#FFFFFF" stroke-opacity="0.28" stroke-width="2"/>
        <rect x="112" y="122" width="76" height="86" rx="4" fill="#FAF6F0" fill-opacity="0.92"/>
        <text x="150" y="158" text-anchor="middle" font-family="Georgia, serif" font-size="11" fill="#1A1A1A">${product.name}</text>
        <text x="150" y="176" text-anchor="middle" font-family="Arial, sans-serif" font-size="7" letter-spacing="1.8" fill="#6E645A">NOTES &amp; NOIR</text>
      </svg>
    `.trim();
    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
  }

  function attachImageFallback(img, fallbackFn) {
    if (!img) return;
    const applyFallback = function () {
      if (img.dataset.fallbackApplied === 'true') return;
      img.dataset.fallbackApplied = 'true';
      img.src = fallbackFn();
    };
    img.addEventListener('error', applyFallback);
    if (img.complete && img.naturalWidth === 0) {
      applyFallback();
    }
  }

  function createCartIconSvg() {
    return `
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <circle cx="9" cy="21" r="1"></circle>
        <circle cx="20" cy="21" r="1"></circle>
        <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
      </svg>
    `.trim();
  }

  /* =========================================================================
     5. DYNAMIC RENDERING: BESTSELLERS & NEW ARRIVALS
     ========================================================================= */

  function renderProductCards(gridId, products, liveStatusId) {
    const grid = document.getElementById(gridId);
    if (!grid) return;

    grid.innerHTML = '';

    products.forEach(function (product) {
      const card = document.createElement('article');
      card.className = 'nn-product-card nn-card-clickable';
      card.setAttribute('role', 'listitem');
      card.setAttribute('tabindex', '0');
      card.setAttribute('aria-label', product.name + ' - View Fragrance Details');
      card.dataset.productId = product.id;

      card.innerHTML = `
        <div class="nn-product-media">
          <img
            src="${product.image}"
            alt="${product.alt}"
            class="nn-product-img"
            loading="lazy"
          />
        </div>
        <div class="nn-product-body">
          <h2 class="nn-product-title">${product.name}</h2>
          <div
            class="nn-product-rating"
            aria-label="Rated ${product.rating} out of 5 based on ${product.reviewCount} reviews"
          >
            <span class="nn-stars" aria-hidden="true">&#9733;&#9733;&#9733;&#9733;&#9733;</span>
            <span class="nn-rating-text">${product.rating.toFixed(1)} (${product.reviewCount})</span>
          </div>
          <p class="nn-product-price">$${product.price.toFixed(2)}</p>
          <button
            type="button"
            class="nn-add-cart-btn"
            aria-label="Add ${product.name} to cart for $${product.price.toFixed(2)}"
          >
            ${createCartIconSvg()}
            <span>Add to Cart</span>
          </button>
        </div>
      `;

      const img = card.querySelector('.nn-product-img');
      if (img) {
        attachImageFallback(img, function () { return createProductSvgFallback(product); });
      }

      // Add to cart click
      const addBtn = card.querySelector('.nn-add-cart-btn');
      if (addBtn) {
        addBtn.addEventListener('click', function (e) {
          e.stopPropagation();
          handleAddToCartFeedback(addBtn, product, liveStatusId);
        });
      }

      // Card click opens Quick-View modal
      card.addEventListener('click', function () {
        openQuickViewModal(product);
      });

      // Keyboard navigation (Enter / Space opens quick view)
      card.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          if (e.target === card) {
            e.preventDefault();
            openQuickViewModal(product);
          }
        }
      });

      grid.appendChild(card);
    });
  }

  function handleAddToCartFeedback(button, product, liveStatusId) {
    addItemToCart(product);

    const statusEl = document.getElementById(liveStatusId);
    if (statusEl) {
      statusEl.textContent = product.name + ' added to your shopping bag.';
    }

    const timer = buttonTimers.get(product.id);
    if (timer) window.clearTimeout(timer);

    button.classList.add('is-added');
    button.innerHTML = '<span>Added &#10003;</span>';

    const t = window.setTimeout(function () {
      button.classList.remove('is-added');
      button.innerHTML = createCartIconSvg() + '<span>Add to Cart</span>';
      buttonTimers.delete(product.id);
    }, 1400);

    buttonTimers.set(product.id, t);
  }

  /* =========================================================================
     6. DYNAMIC RENDERING: 9 FRAGRANCE NOTES
     ========================================================================= */

  function renderFragranceNotes() {
    const grid = document.getElementById('fragrance-notes-grid');
    if (!grid) return;

    grid.innerHTML = '';
    const activeNote = localStorage.getItem(NOTE_KEY) || null;

    FRAGRANCE_NOTES.forEach(function (note) {
      const isActive = activeNote === note.id;
      const card = document.createElement('div');
      card.className = 'nn-note-card nn-card-clickable' + (isActive ? ' is-active' : '');
      card.setAttribute('role', 'button');
      card.setAttribute('tabindex', '0');
      card.setAttribute('aria-pressed', String(isActive));
      card.setAttribute('aria-label', 'Select ' + note.name + ' fragrance note');
      card.dataset.note = note.id;

      card.innerHTML = `
        <div class="nn-note-media">
          <img
            src="${note.image}"
            alt="${note.alt}"
            class="nn-note-img"
            loading="lazy"
          />
        </div>
        <div class="nn-note-label-bar">
          <span class="nn-note-name">${note.name}</span>
        </div>
      `;

      const img = card.querySelector('.nn-note-img');
      if (img) {
        attachImageFallback(img, function () {
          const light = note.fallbackColors[0];
          const dark = note.fallbackColors[1];
          const svg = `
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400" width="300" height="400">
              <defs>
                <radialGradient id="grad-${note.id}" cx="45%" cy="35%" r="75%">
                  <stop offset="0%" stop-color="${light}"/>
                  <stop offset="100%" stop-color="${dark}"/>
                </radialGradient>
              </defs>
              <rect width="300" height="400" fill="url(#grad-${note.id})"/>
              <text x="50%" y="50%" fill="#141414" font-size="22" font-family="Georgia, serif" text-anchor="middle">${note.name}</text>
            </svg>
          `.trim();
          return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
        });
      }

      function selectAndNavigate() {
        const next = (localStorage.getItem(NOTE_KEY) === note.id) ? null : note.id;
        if (next) {
          localStorage.setItem(NOTE_KEY, next);
        } else {
          localStorage.removeItem(NOTE_KEY);
        }
        renderFragranceNotes();
        const statusEl = document.getElementById('notes-live-status');
        if (statusEl) {
          statusEl.textContent = next ? (note.name + ' fragrance note selected.') : 'Filter cleared.';
        }
        // Seamlessly route to Shop All with note parameter
        if (next) {
          window.location.href = 'shop-all.html?note=' + encodeURIComponent(next);
        }
      }

      card.addEventListener('click', selectAndNavigate);
      card.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectAndNavigate();
        }
      });

      grid.appendChild(card);
    });
  }

  /* =========================================================================
     7. INTERACTION: QUICK-VIEW SCENT MODAL
     ========================================================================= */

  let quickViewModalEl = null;

  function ensureQuickViewModal() {
    if (quickViewModalEl) return quickViewModalEl;

    quickViewModalEl = document.createElement('div');
    quickViewModalEl.className = 'nn-quickview-backdrop';
    quickViewModalEl.id = 'nn-quickview-modal';
    quickViewModalEl.setAttribute('role', 'dialog');
    quickViewModalEl.setAttribute('aria-modal', 'true');
    quickViewModalEl.setAttribute('aria-hidden', 'true');

    quickViewModalEl.innerHTML = `
      <div class="nn-quickview-dialog">
        <button type="button" class="nn-quickview-close" aria-label="Close modal">&times;</button>
        <div class="nn-quickview-body" id="nn-quickview-content"></div>
      </div>
    `;

    document.body.appendChild(quickViewModalEl);

    quickViewModalEl.querySelector('.nn-quickview-close').addEventListener('click', closeQuickViewModal);
    quickViewModalEl.addEventListener('click', function (e) {
      if (e.target === quickViewModalEl) closeQuickViewModal();
    });

    return quickViewModalEl;
  }

  function openQuickViewModal(product) {
    const modal = ensureQuickViewModal();
    const content = document.getElementById('nn-quickview-content');
    if (!content) return;

    let selectedSize = '100 ml';
    let currentPrice = product.price100 || product.price;

    function renderModalContent() {
      const isWish = getWishlist().some(function (it) {
        return (typeof it === 'string' ? it : it.id) === product.id;
      });

      content.innerHTML = `
        <div class="row g-4 align-items-center">
          <div class="col-md-5 text-center">
            <img src="${product.image}" alt="${product.alt}" class="img-fluid rounded" style="max-height: 280px; object-fit: contain;">
          </div>
          <div class="col-md-7">
            <span class="text-uppercase small text-muted" style="letter-spacing: 2px;">${product.category || 'Extrait de Parfum'}</span>
            <h2 class="nn-hero-title fs-2 text-dark mt-1 mb-2" style="color: #141414 !important;">${product.name}</h2>
            <p class="fs-4 fw-semibold text-dark mb-3" id="qv-price-display">$${Number(currentPrice).toFixed(2)}</p>
            
            <div class="mb-3">
              <label class="small text-muted d-block mb-1">Select Flacon Size:</label>
              <div class="d-flex gap-2">
                <button type="button" class="nn-size-btn ${selectedSize === '50 ml' ? 'active' : ''}" data-size="50 ml">50 ml ($${(product.price50 || 54.99).toFixed(2)})</button>
                <button type="button" class="nn-size-btn ${selectedSize === '100 ml' ? 'active' : ''}" data-size="100 ml">100 ml ($${(product.price100 || product.price).toFixed(2)})</button>
              </div>
            </div>

            <div class="p-3 rounded mb-3" style="background: rgba(216, 180, 128, 0.12); border: 1px solid rgba(216, 180, 128, 0.3);">
              <div class="small fw-semibold mb-1">Olfactory Pyramid:</div>
              <div class="small text-muted"><strong>Top:</strong> ${product.topNotes || 'Bergamot, Spices'}</div>
              <div class="small text-muted"><strong>Heart:</strong> ${product.heartNotes || 'Smoked Woods, Floral Accord'}</div>
              <div class="small text-muted"><strong>Base:</strong> ${product.baseNotes || 'Amber, Musk, Fine Resin'}</div>
            </div>

            <div class="d-flex gap-2">
              <button type="button" class="btn btn-dark flex-grow-1" id="qv-add-cart-btn" style="background: #141414; color: #F7F3EE; padding: 10px 18px; border-radius: 4px;">
                Add to Bag
              </button>
              <button type="button" class="nn-wishlist-toggle-btn ${isWish ? 'is-active' : ''}" id="qv-wishlist-btn" aria-label="Toggle wishlist">
                <span>${isWish ? '&#9829; Wishlisted' : '&#9825; Wishlist'}</span>
              </button>
            </div>
          </div>
        </div>
      `;

      // Size toggle recalculates price in real time
      content.querySelectorAll('.nn-size-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          selectedSize = btn.getAttribute('data-size');
          currentPrice = (selectedSize === '50 ml') ? (product.price50 || 54.99) : (product.price100 || product.price);
          renderModalContent();
        });
      });

      // Add to cart from modal
      const addBtn = document.getElementById('qv-add-cart-btn');
      if (addBtn) {
        addBtn.addEventListener('click', function () {
          addItemToCart(product, selectedSize);
          addBtn.textContent = 'Added to Bag ✓';
          addBtn.style.background = '#3A5A40';
          setTimeout(function () {
            closeQuickViewModal();
          }, 900);
        });
      }

      // Wishlist toggle from modal
      const wishBtn = document.getElementById('qv-wishlist-btn');
      if (wishBtn) {
        wishBtn.addEventListener('click', function () {
          toggleWishlistItem(product);
          renderModalContent();
        });
      }
    }

    renderModalContent();
    modal.classList.add('is-active');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeQuickViewModal() {
    if (!quickViewModalEl) return;
    quickViewModalEl.classList.remove('is-active');
    quickViewModalEl.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  /* =========================================================================
     8. DATA & DISPLAY: INTERACTIVE REAL-TIME SEARCH OVERLAY
     ========================================================================= */

  let searchModalEl = null;

  function ensureSearchOverlay() {
    if (searchModalEl) return searchModalEl;

    searchModalEl = document.createElement('div');
    searchModalEl.className = 'nn-search-modal-backdrop';
    searchModalEl.id = 'nn-search-overlay';
    searchModalEl.setAttribute('role', 'dialog');
    searchModalEl.setAttribute('aria-modal', 'true');
    searchModalEl.setAttribute('aria-hidden', 'true');

    searchModalEl.innerHTML = `
      <div class="nn-search-modal-dialog">
        <div class="nn-search-header">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <input type="search" class="nn-search-input" id="nn-live-search-input" placeholder="Search by name, category, or note..." autocomplete="off">
          <button type="button" class="nn-search-close-btn" id="nn-search-close-btn" aria-label="Close search">&times;</button>
        </div>
        <div class="nn-search-results" id="nn-search-results-list"></div>
      </div>
    `;

    document.body.appendChild(searchModalEl);

    const closeBtn = document.getElementById('nn-search-close-btn');
    closeBtn.addEventListener('click', closeSearchOverlay);
    searchModalEl.addEventListener('click', function (e) {
      if (e.target === searchModalEl) closeSearchOverlay();
    });

    const searchInput = document.getElementById('nn-live-search-input');
    searchInput.addEventListener('input', function () {
      renderSearchResults(searchInput.value.trim());
    });

    return searchModalEl;
  }

  function renderSearchResults(query) {
    const listEl = document.getElementById('nn-search-results-list');
    if (!listEl) return;

    if (!query) {
      listEl.innerHTML = '<div class="nn-search-empty"><p class="mb-0">Type a perfume name, scent family, or note above to search.</p></div>';
      return;
    }

    const q = query.toLowerCase();
    const matches = ALL_FRAGRANCES.filter(function (item) {
      return item.name.toLowerCase().includes(q) ||
             (item.category && item.category.toLowerCase().includes(q)) ||
             (item.topNotes && item.topNotes.toLowerCase().includes(q)) ||
             (item.heartNotes && item.heartNotes.toLowerCase().includes(q)) ||
             (item.baseNotes && item.baseNotes.toLowerCase().includes(q));
    });

    if (matches.length === 0) {
      listEl.innerHTML = `
        <div class="nn-search-empty">
          <p class="fw-semibold mb-1">No fragrances found</p>
          <p class="small text-muted mb-0">Try adjusting your keywords or search for "Oud", "Rose", "Amber", or "Fresh".</p>
        </div>
      `;
      return;
    }

    listEl.innerHTML = matches.map(function (item) {
      return `
        <a href="shop-all.html?search=${encodeURIComponent(item.name)}" class="nn-search-result-item">
          <img src="${item.image}" alt="${item.name}" class="nn-search-thumb">
          <div class="flex-grow-1">
            <div class="fw-semibold">${item.name}</div>
            <div class="small text-muted">${item.category || 'Extrait de Parfum'} &bull; $${item.price.toFixed(2)}</div>
          </div>
          <span class="small text-decoration-underline" style="color: #A67C52;">View &rarr;</span>
        </a>
      `;
    }).join('');
  }

  function openSearchOverlay() {
    const modal = ensureSearchOverlay();
    modal.classList.add('is-active');
    modal.setAttribute('aria-hidden', 'false');
    const input = document.getElementById('nn-live-search-input');
    if (input) {
      input.value = '';
      renderSearchResults('');
      setTimeout(function () { input.focus(); }, 60);
    }
    document.body.style.overflow = 'hidden';
  }

  function closeSearchOverlay() {
    if (!searchModalEl) return;
    searchModalEl.classList.remove('is-active');
    searchModalEl.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  /* =========================================================================
     9. FORMS & INPUT: LIVE VALIDATION (SIGNATURE SCENT / NOTE ALERTS MODAL)
     ========================================================================= */

  let accountModalEl = null;

  function ensureAccountAlertsModal() {
    if (accountModalEl) return accountModalEl;

    accountModalEl = document.createElement('div');
    accountModalEl.className = 'nn-quickview-backdrop';
    accountModalEl.id = 'nn-alerts-modal';
    accountModalEl.setAttribute('role', 'dialog');
    accountModalEl.setAttribute('aria-modal', 'true');
    accountModalEl.setAttribute('aria-hidden', 'true');

    accountModalEl.innerHTML = `
      <div class="nn-quickview-dialog" style="max-width: 520px;">
        <button type="button" class="nn-quickview-close" id="nn-alerts-close-btn" aria-label="Close modal">&times;</button>
        <div class="nn-quickview-body">
          <span class="text-uppercase small text-muted" style="letter-spacing: 2px;">Notes &amp; Noir Concierge</span>
          <h2 class="nn-hero-title fs-2 text-dark mt-1 mb-2" style="color: #141414 !important;">Find Your Signature Scent</h2>
          <p class="small text-muted mb-3">Sign up for private releases, note maceration alerts, and complimentary sample vouchers.</p>
          
          <form id="nn-signature-alerts-form" novalidate>
            <div class="mb-3">
              <label for="nn-input-name" class="form-label small fw-semibold text-dark">Your Full Name</label>
              <input type="text" class="form-control" id="nn-input-name" placeholder="e.g. Catherine Howard" style="border: 1px solid #D8B480; background: #FFFDFB;">
              <span class="nn-form-error" id="nn-err-name"></span>
            </div>

            <div class="mb-3">
              <label for="nn-input-email" class="form-label small fw-semibold text-dark">Email Address</label>
              <input type="email" class="form-control" id="nn-input-email" placeholder="you@domain.com" style="border: 1px solid #D8B480; background: #FFFDFB;">
              <span class="nn-form-error" id="nn-err-email"></span>
            </div>

            <div class="mb-3">
              <label for="nn-select-note" class="form-label small fw-semibold text-dark">Favorite Olfactory Family</label>
              <select class="form-select" id="nn-select-note" style="border: 1px solid #D8B480; background: #FFFDFB;">
                <option value="">Select a family...</option>
                <option value="woody">Woody &amp; Oud</option>
                <option value="floral">Velvet Florals</option>
                <option value="amber">Warm Amber &amp; Spice</option>
                <option value="fresh">Fresh Aquatic &amp; Citrus</option>
                <option value="gourmand">Sweet Gourmand</option>
              </select>
              <span class="nn-form-error" id="nn-err-note"></span>
            </div>

            <button type="submit" class="btn btn-dark w-100 py-2 mt-2" style="background: #141414; color: #F7F3EE; border-radius: 4px;">
              Get Private Release Alerts
            </button>
            <div class="nn-form-success d-none" id="nn-alerts-success">
              &#10003; Thank you! Your signature scent preference has been saved to your account.
            </div>
          </form>
        </div>
      </div>
    `;

    document.body.appendChild(accountModalEl);

    const closeBtn = document.getElementById('nn-alerts-close-btn');
    closeBtn.addEventListener('click', closeAccountAlertsModal);
    accountModalEl.addEventListener('click', function (e) {
      if (e.target === accountModalEl) closeAccountAlertsModal();
    });

    // Wire live validation
    const form = document.getElementById('nn-signature-alerts-form');
    const nameInput = document.getElementById('nn-input-name');
    const emailInput = document.getElementById('nn-input-email');
    const noteSelect = document.getElementById('nn-select-note');
    const errName = document.getElementById('nn-err-name');
    const errEmail = document.getElementById('nn-err-email');
    const errNote = document.getElementById('nn-err-note');
    const successMsg = document.getElementById('nn-alerts-success');

    function validateName() {
      const val = nameInput.value.trim();
      if (!val) {
        errName.textContent = 'Name is required.';
        return false;
      } else if (val.length < 2) {
        errName.textContent = 'Please enter at least 2 characters.';
        return false;
      }
      errName.textContent = '';
      return true;
    }

    function validateEmail() {
      const val = emailInput.value.trim();
      const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
      if (!val) {
        errEmail.textContent = 'Email address is required.';
        return false;
      } else if (!pattern.test(val)) {
        errEmail.textContent = 'Please enter a valid email address (e.g. you@domain.com).';
        return false;
      }
      errEmail.textContent = '';
      return true;
    }

    function validateNote() {
      if (!noteSelect.value) {
        errNote.textContent = 'Please select a fragrance family preference.';
        return false;
      }
      errNote.textContent = '';
      return true;
    }

    nameInput.addEventListener('input', validateName);
    emailInput.addEventListener('input', validateEmail);
    noteSelect.addEventListener('change', validateNote);

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      const isNameValid = validateName();
      const isEmailValid = validateEmail();
      const isNoteValid = validateNote();

      if (isNameValid && isEmailValid && isNoteValid) {
        const profile = {
          name: nameInput.value.trim(),
          email: emailInput.value.trim(),
          favoriteNote: noteSelect.value,
          savedAt: new Date().toISOString()
        };
        safeSet('notesNoir_accountProfile', profile);
        safeSet('nn_account_i263085', profile);

        successMsg.classList.remove('d-none');
        setTimeout(function () {
          form.reset();
          successMsg.classList.add('d-none');
          closeAccountAlertsModal();
        }, 1800);
      }
    });

    return accountModalEl;
  }

  function openAccountAlertsModal() {
    const modal = ensureAccountAlertsModal();
    modal.classList.add('is-active');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeAccountAlertsModal() {
    if (!accountModalEl) return;
    accountModalEl.classList.remove('is-active');
    accountModalEl.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  /* =========================================================================
     10. WIRE TOP-BAR AND NAVBAR ACTIONS ACROSS ALL 3 PAGES
     ========================================================================= */

  function wireHeaderButtons() {
    // 1. Search trigger in top utility bar
    document.querySelectorAll('.nn-top-link').forEach(function (link) {
      const text = (link.textContent || '').trim().toLowerCase();
      if (text.includes('search')) {
        link.addEventListener('click', function (e) {
          e.preventDefault();
          openSearchOverlay();
        });
      } else if (text.includes('account')) {
        link.addEventListener('click', function (e) {
          e.preventDefault();
          openAccountAlertsModal();
        });
      }
    });

    // 2. Global Escape listener to close modals
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        closeQuickViewModal();
        closeSearchOverlay();
        closeAccountAlertsModal();
      }
    });
  }

  /* =========================================================================
     11. INITIALIZATION ON DOM READY
     ========================================================================= */

  function init() {
    updateHeaderCounters();
    wireHeaderButtons();

    // Page-specific initializers
    if (document.getElementById('bestsellers-grid')) {
      renderProductCards('bestsellers-grid', BESTSELLERS, 'bestsellers-live-status');
    }
    if (document.getElementById('new-arrivals-grid')) {
      renderProductCards('new-arrivals-grid', NEW_ARRIVALS, 'na-live-status');
    }
    if (document.getElementById('fragrance-notes-grid')) {
      renderFragranceNotes();
    }
  }

  document.addEventListener('DOMContentLoaded', init);
  window.addEventListener('storage', function (e) {
    if (e.key === CART_KEY || e.key === WISHLIST_KEY || e.key === NOTE_KEY) {
      updateHeaderCounters();
    }
  });

  // Expose API for viva & verification
  global.NN_Controller_i263084 = {
    BESTSELLERS: BESTSELLERS,
    NEW_ARRIVALS: NEW_ARRIVALS,
    FRAGRANCE_NOTES: FRAGRANCE_NOTES,
    getCart: getCart,
    getWishlist: getWishlist,
    addItemToCart: addItemToCart,
    toggleWishlistItem: toggleWishlistItem,
    openQuickViewModal: openQuickViewModal,
    openSearchOverlay: openSearchOverlay,
    openAccountAlertsModal: openAccountAlertsModal,
    updateShippingBanner: updateShippingBanner
  };

})(window);
