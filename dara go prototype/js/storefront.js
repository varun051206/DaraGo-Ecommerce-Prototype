/**
 * DaraGo Prototype — Storefront & Catalog Logic (Batch 2)
 * Strictly handles Home, Category Selection, Retail Products,
 * Wholesale Products, and Product Details using localStorage state.
 */
(function (global) {
  'use strict';

  function esc(val) {
    return global.DaraGoUI.escapeHtml(val);
  }

  function formatPrice(val) {
    return global.DaraGoUI.formatCurrency(val);
  }

  function handleBuyNow(productId, qty) {
    var state = global.DaraGoState.getState();
    var product = state.products.find(function (p) { return p.productId === productId; });
    if (!product) return;

    var chosenQty = Math.max(product.moq || 1, Number(qty) || (product.moq || 1));
    global.DaraGoState.addPlaceholderCartItem(productId, chosenQty);
    global.DaraGoLayout.updateCartBadges();

    var nextState = global.DaraGoState.getState();
    if (nextState.customerAuth && nextState.customerAuth.isLoggedIn) {
      global.location.href = 'checkout-address.html';
    } else {
      global.location.href = 'login.html?redirect=checkout-address.html';
    }
  }

  function renderWishlistHeartBtn(productId) {
    var saved = global.DaraGoState.isProductInWishlist(productId);
    return (
      '<button type="button" class="dg-wishlist-heart-btn' + (saved ? ' is-wishlisted' : '') + '"' +
        ' data-wishlist-toggle="' + esc(productId) + '"' +
        ' aria-pressed="' + (saved ? 'true' : 'false') + '"' +
        ' aria-label="' + (saved ? 'Remove from Wishlist' : 'Add to Wishlist') + '">' +
        '<span class="material-symbols-outlined" aria-hidden="true">favorite</span>' +
      '</button>'
    );
  }

  function renderProductCard(product, colClass) {
    var isWholesale = (product.productType || product.catalogType) === 'Wholesale';
    var badgeClass = isWholesale ? 'dg-badge-accent' : 'dg-badge-primary';
    var typeLabel = isWholesale ? 'Wholesale' : 'Retail';
    var moqLine = isWholesale
      ? '<span class="dg-body-sm text-secondary">MOQ: ' + (product.moq || 1) + ' units</span>'
      : '';
    var detailUrl = 'product-details.html?id=' + encodeURIComponent(product.productId);

    return (
      '<div class="' + (colClass || 'col-12 col-sm-6 col-lg-3') + '">' +
        '<article class="dg-card d-flex flex-column h-100 overflow-hidden">' +
          '<div class="dg-product-media-wrap">' +
            renderWishlistHeartBtn(product.productId) +
            '<a href="' + detailUrl + '" class="dg-img-placeholder dg-aspect-4x3 text-decoration-none">' +
              '<span class="material-symbols-outlined" style="font-size:32px;color:var(--dg-primary);" aria-hidden="true">image_not_supported</span>' +
              '<span class="dg-label-sm text-secondary">Image not available</span>' +
            '</a>' +
          '</div>' +
          '<div class="p-3 d-flex flex-column flex-grow-1 gap-2">' +
            '<div class="d-flex align-items-center justify-content-between gap-2">' +
              '<span class="dg-badge ' + badgeClass + '">' + typeLabel + '</span>' +
              '<span class="dg-title-md tabular-nums">' + formatPrice(product.price) + '</span>' +
            '</div>' +
            '<a href="' + detailUrl + '" class="text-decoration-none"><h3 class="dg-title-md mb-0">' + esc(product.title) + '</h3></a>' +
            '<p class="dg-body-sm text-secondary flex-grow-1 mb-0">' + esc(product.description) + '</p>' +
            moqLine +
            '<div class="row g-2 pt-2 border-top mt-auto">' +
              '<div class="col-6">' +
                '<button type="button" class="dg-btn dg-btn-outline dg-btn-sm w-100" data-add-cart="' + esc(product.productId) + '">Add to Cart</button>' +
              '</div>' +
              '<div class="col-6">' +
                '<button type="button" class="dg-btn dg-btn-primary dg-btn-sm w-100" data-buy-now="' + esc(product.productId) + '">Buy Now</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</article>' +
      '</div>'
    );
  }

  function bindProductCardActions(containerEl) {
    if (!containerEl) return;
    containerEl.querySelectorAll('[data-add-cart]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-add-cart');
        global.DaraGoState.addPlaceholderCartItem(id);
        global.DaraGoLayout.updateCartBadges();
        global.DaraGoUI.showToast('Added item to prototype cart.');
      });
    });

    containerEl.querySelectorAll('[data-buy-now]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-buy-now');
        handleBuyNow(id);
      });
    });

    containerEl.querySelectorAll('[data-wishlist-toggle]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        var id = btn.getAttribute('data-wishlist-toggle');
        var res = global.DaraGoState.toggleWishlistItem(id);
        document.querySelectorAll('[data-wishlist-toggle="' + id + '"]').forEach(function (el) {
          el.classList.toggle('is-wishlisted', Boolean(res.added));
          el.setAttribute('aria-pressed', res.added ? 'true' : 'false');
          el.setAttribute('aria-label', res.added ? 'Remove from Wishlist' : 'Add to Wishlist');
        });
        global.DaraGoUI.showToast(res.added ? 'Added to Wishlist.' : 'Removed from Wishlist.');
      });
    });
  }

  /* ------------------------------------------------------------------------
     1. HOME SCREEN
     ------------------------------------------------------------------------ */
  function initHeroCarousel() {
    var mount = document.getElementById('homeHeroCarousel');
    if (!mount) return;

    var promos = global.DaraGoState.getActivePromotions();
    if (!promos.length) {
      mount.innerHTML =
        '<div class="p-4 p-lg-5">' +
          '<div class="row g-4 align-items-center">' +
            '<div class="col-12 col-lg-7 d-flex flex-column gap-3">' +
              '<span class="dg-badge dg-badge-accent align-self-start">' +
                '<span class="material-symbols-outlined" style="font-size:16px;" aria-hidden="true">campaign</span>' +
                '<span>Promotions &bull; Empty State</span>' +
              '</span>' +
              '<h1 class="dg-display-lg text-white text-balance mb-0">No active promotions published</h1>' +
              '<p class="dg-body-lg mb-0" style="color:var(--dg-light-lavender); max-width:58ch;">' +
                'Only Admin-published and active promotions appear in this carousel (up to 10 cards, auto-sliding every 10 seconds).' +
              '</p>' +
              '<div class="d-flex flex-wrap gap-2">' +
                '<a href="categories.html" class="dg-btn dg-btn-secondary">Browse Retail &amp; Wholesale</a>' +
              '</div>' +
            '</div>' +
            '<div class="col-12 col-lg-5">' +
              '<div class="dg-hero-media-box">' +
                '<span class="material-symbols-outlined" style="font-size:36px;color:var(--dg-gold);" aria-hidden="true">image_not_supported</span>' +
                '<span class="dg-label-md text-white">Image not available</span>' +
                '<span class="dg-body-sm" style="color:var(--dg-soft-purple);">Database not connected</span>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>';
      return;
    }

    var currentIndex = 0;
    var timerId = null;

    function renderSlide(idx) {
      var p = promos[idx];
      var discountHtml = p.discountMessage
        ? '<div class="dg-promo-pill"><span class="dg-label-sm" style="color:var(--dg-soft-purple);">Discount:</span><span class="dg-label-md" style="color:var(--dg-gold);">' + esc(p.discountMessage) + '</span></div>'
        : '';
      var couponHtml = p.couponCode
        ? '<div class="dg-promo-pill"><span class="dg-label-sm" style="color:var(--dg-soft-purple);">Coupon:</span><span class="font-mono-code text-white">' + esc(p.couponCode) + '</span></div>'
        : '';

      var dotsHtml = promos.map(function (_, i) {
        return '<button type="button" class="dg-carousel-dot' + (i === idx ? ' active' : '') + '" data-slide-dot="' + i + '" aria-label="Slide ' + (i + 1) + '"></button>';
      }).join('');

      mount.innerHTML =
        '<div class="p-4 p-lg-5">' +
          '<div class="row g-4 align-items-center">' +
            '<div class="col-12 col-lg-7 d-flex flex-column gap-3">' +
              '<span class="dg-badge dg-badge-accent align-self-start">' +
                '<span class="material-symbols-outlined" style="font-size:16px;" aria-hidden="true">campaign</span>' +
                '<span>Promotion ' + (idx + 1) + ' of ' + promos.length + '</span>' +
              '</span>' +
              '<h1 class="dg-display-lg text-white text-balance mb-0">' + esc(p.title || 'Promotional Offer') + '</h1>' +
              (p.description ? '<p class="dg-body-lg mb-0" style="color:var(--dg-light-lavender); max-width:58ch;">' + esc(p.description) + '</p>' : '') +
              ((discountHtml || couponHtml) ? '<div class="d-flex flex-wrap gap-2">' + discountHtml + couponHtml + '</div>' : '') +
            '</div>' +
            '<div class="col-12 col-lg-5">' +
              '<div class="dg-hero-media-box">' +
                '<span class="material-symbols-outlined" style="font-size:36px;color:var(--dg-gold);" aria-hidden="true">image_not_supported</span>' +
                '<span class="dg-label-md text-white">Image not available</span>' +
                '<span class="dg-body-sm" style="color:var(--dg-soft-purple);">Supports up to 10 active promo cards</span>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="px-4 px-lg-5 pb-3 d-flex align-items-center justify-content-between gap-3">' +
          '<div class="d-flex align-items-center gap-2" role="tablist" aria-label="Promotional slides">' + dotsHtml + '</div>' +
          '<div class="d-flex align-items-center gap-2">' +
            '<button type="button" class="dg-carousel-nav-btn" id="heroPrevBtn" aria-label="Previous promotion"><span class="material-symbols-outlined" style="font-size:18px;">chevron_left</span></button>' +
            '<button type="button" class="dg-carousel-nav-btn" id="heroNextBtn" aria-label="Next promotion"><span class="material-symbols-outlined" style="font-size:18px;">chevron_right</span></button>' +
          '</div>' +
        '</div>';

      mount.querySelectorAll('[data-slide-dot]').forEach(function (dot) {
        dot.addEventListener('click', function () {
          currentIndex = Number(dot.getAttribute('data-slide-dot')) || 0;
          renderSlide(currentIndex);
          restartAutoSlide();
        });
      });

      var prevBtn = document.getElementById('heroPrevBtn');
      var nextBtn = document.getElementById('heroNextBtn');
      if (prevBtn) {
        prevBtn.addEventListener('click', function () {
          currentIndex = (currentIndex - 1 + promos.length) % promos.length;
          renderSlide(currentIndex);
          restartAutoSlide();
        });
      }
      if (nextBtn) {
        nextBtn.addEventListener('click', function () {
          currentIndex = (currentIndex + 1) % promos.length;
          renderSlide(currentIndex);
          restartAutoSlide();
        });
      }
    }

    function restartAutoSlide() {
      if (timerId) clearInterval(timerId);
      if (promos.length > 1) {
        timerId = setInterval(function () {
          currentIndex = (currentIndex + 1) % promos.length;
          renderSlide(currentIndex);
        }, 10000);
      }
    }

    renderSlide(0);
    restartAutoSlide();
  }

  function initHome() {
    initHeroCarousel();

    var retailGrid = document.getElementById('homeRetailGrid');
    var wholesaleGrid = document.getElementById('homeWholesaleGrid');
    var retailProducts = global.DaraGoState.getProductsByType('Retail').slice(0, 4);
    var wholesaleProducts = global.DaraGoState.getProductsByType('Wholesale').slice(0, 4);

    if (retailGrid) {
      retailGrid.innerHTML = retailProducts.map(function (p) { return renderProductCard(p); }).join('');
      bindProductCardActions(retailGrid);
    }

    if (wholesaleGrid) {
      wholesaleGrid.innerHTML = wholesaleProducts.map(function (p) { return renderProductCard(p); }).join('');
      bindProductCardActions(wholesaleGrid);
    }

    var searchForm = document.getElementById('homeSearchForm');
    var searchInput = document.getElementById('homeSearchInput');
    var clearBtn = document.getElementById('homeSearchClear');

    if (clearBtn && searchInput) {
      clearBtn.addEventListener('click', function () {
        searchInput.value = '';
        searchInput.focus();
      });
    }

    if (searchForm && searchInput) {
      searchForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var q = searchInput.value.trim();
        if (!q) {
          global.DaraGoUI.showToast('Enter a product name to search.');
          return;
        }
        global.location.href = 'retail-products.html?q=' + encodeURIComponent(q);
      });
    }
  }

  /* ------------------------------------------------------------------------
     2. SHARED FILTERED CATALOG ENGINE (Retail / Wholesale / Category Mode)
     ------------------------------------------------------------------------ */
  function filterProducts(products, filters) {
    return products.filter(function (p) {
      if (filters.query) {
        var q = filters.query.toLowerCase();
        var matchText = (p.title + ' ' + p.description + ' ' + p.sku + ' ' + p.category).toLowerCase();
        if (matchText.indexOf(q) === -1) return false;
      }
      if (filters.category && filters.category !== 'All') {
        if (p.category !== filters.category) return false;
      }
      if (filters.priceRange && filters.priceRange !== 'all') {
        var price = Number(p.price) || 0;
        if (filters.priceRange === 'under-500' && price >= 500) return false;
        if (filters.priceRange === '500-2000' && (price < 500 || price > 2000)) return false;
        if (filters.priceRange === 'above-2000' && price <= 2000) return false;
        if (filters.priceRange === 'under-10000' && price >= 10000) return false;
        if (filters.priceRange === '10000-25000' && (price < 10000 || price > 25000)) return false;
        if (filters.priceRange === 'above-25000' && price <= 25000) return false;
      }
      if (filters.moq && filters.moq !== 'all') {
        var minMoq = Number(filters.moq) || 0;
        if ((p.moq || 1) < minMoq) return false;
      }
      return true;
    });
  }

  function initCatalogPage(productType) {
    var params = new URLSearchParams(global.location.search);
    var stateFilters = {
      query: params.get('q') || '',
      category: params.get('cat') || 'All',
      priceRange: 'all',
      moq: 'all'
    };

    var searchInput = document.getElementById('catalogSearchInput');
    var searchForm = document.getElementById('catalogSearchForm');
    var priceSelect = document.getElementById('catalogPriceSelect');
    var moqSelect = document.getElementById('catalogMoqSelect');
    var categoryPills = document.querySelectorAll('[data-cat-pill]');
    var grid = document.getElementById('catalogGrid');
    var countEl = document.getElementById('catalogResultCount');

    if (searchInput && stateFilters.query) {
      searchInput.value = stateFilters.query;
    }

    function updateCategoryPills() {
      categoryPills.forEach(function (btn) {
        var val = btn.getAttribute('data-cat-pill');
        btn.classList.toggle('active', val === stateFilters.category);
      });
    }

    function render() {
      var scoped = global.DaraGoState.getProductsByType(productType);
      var filtered = filterProducts(scoped, stateFilters);

      if (countEl) {
        countEl.textContent = filtered.length + ' ' + productType + ' item' + (filtered.length === 1 ? '' : 's');
      }

      if (!grid) return;
      if (!filtered.length) {
        grid.innerHTML =
          '<div class="col-12">' +
            global.DaraGoUI.renderEmptyState({
              icon: 'search_off',
              title: 'No matching ' + productType + ' products',
              message: 'Try clearing your search or adjusting category and price filters.',
              actionLabel: 'Reset Filters'
            }) +
          '</div>';
        var resetBtn = grid.querySelector('[data-empty-action="true"]');
        if (resetBtn) {
          resetBtn.addEventListener('click', function () {
            stateFilters.query = '';
            stateFilters.category = 'All';
            stateFilters.priceRange = 'all';
            stateFilters.moq = 'all';
            if (searchInput) searchInput.value = '';
            if (priceSelect) priceSelect.value = 'all';
            if (moqSelect) moqSelect.value = 'all';
            updateCategoryPills();
            render();
          });
        }
        return;
      }

      grid.innerHTML = filtered.map(function (p) {
        return renderProductCard(p, 'col-12 col-sm-6 col-xl-4');
      }).join('');
      bindProductCardActions(grid);
    }

    if (searchForm && searchInput) {
      searchForm.addEventListener('submit', function (e) {
        e.preventDefault();
        stateFilters.query = searchInput.value.trim();
        render();
      });
      searchInput.addEventListener('input', function () {
        stateFilters.query = searchInput.value.trim();
        render();
      });
    }

    categoryPills.forEach(function (btn) {
      btn.addEventListener('click', function () {
        stateFilters.category = btn.getAttribute('data-cat-pill') || 'All';
        updateCategoryPills();
        render();
      });
    });

    if (priceSelect) {
      priceSelect.addEventListener('change', function () {
        stateFilters.priceRange = priceSelect.value;
        render();
      });
    }

    if (moqSelect) {
      moqSelect.addEventListener('change', function () {
        stateFilters.moq = moqSelect.value;
        render();
      });
    }

    updateCategoryPills();
    render();
  }

  /* ------------------------------------------------------------------------
     3. CATEGORY SELECTION SCREEN
     ------------------------------------------------------------------------ */
  function initCategorySelection() {
    var chooserView = document.getElementById('modeChooserView');
    var catalogView = document.getElementById('modeCatalogView');
    var backBtn = document.getElementById('backToModeBtn');
    var modeTitle = document.getElementById('selectedModeTitle');
    var modeBadge = document.getElementById('selectedModeBadge');
    var fullPageLink = document.getElementById('openFullCatalogLink');
    var priceSelect = document.getElementById('catalogPriceSelect');

    var activeType = null;

    function showChooser() {
      activeType = null;
      if (chooserView) chooserView.classList.remove('d-none');
      if (catalogView) catalogView.classList.add('d-none');
    }

    function showModeCatalog(type) {
      activeType = type;
      if (chooserView) chooserView.classList.add('d-none');
      if (catalogView) catalogView.classList.remove('d-none');

      if (modeTitle) modeTitle.textContent = type + ' Categories & Products';
      if (modeBadge) {
        modeBadge.textContent = type + ' Only';
        modeBadge.className = 'dg-badge ' + (type === 'Wholesale' ? 'dg-badge-accent' : 'dg-badge-primary');
      }
      if (fullPageLink) {
        fullPageLink.href = type === 'Wholesale' ? 'wholesale-products.html' : 'retail-products.html';
        fullPageLink.textContent = 'Open dedicated ' + type + ' page';
      }

      if (priceSelect) {
        priceSelect.innerHTML = type === 'Wholesale'
          ? '<option value="all">All bulk prices</option><option value="under-10000">Under ₹10,000</option><option value="10000-25000">₹10,000 – ₹25,000</option><option value="above-25000">Above ₹25,000</option>'
          : '<option value="all">All prices</option><option value="under-500">Under ₹500</option><option value="500-2000">₹500 – ₹2,000</option><option value="above-2000">Above ₹2,000</option>';
      }

      initCatalogPage(type);
    }

    document.querySelectorAll('[data-select-mode]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var mode = btn.getAttribute('data-select-mode');
        showModeCatalog(mode);
      });
    });

    if (backBtn) {
      backBtn.addEventListener('click', showChooser);
    }

    showChooser();
  }

  /* ------------------------------------------------------------------------
     4. PRODUCT DETAILS SCREEN
     ------------------------------------------------------------------------ */
  function initProductDetails() {
    var params = new URLSearchParams(global.location.search);
    var requestedId = params.get('id');
    var state = global.DaraGoState.getState();
    var product = state.products.find(function (p) { return p.productId === requestedId; }) || state.products[0];
    if (!product) return;

    var isWholesale = (product.productType || product.catalogType) === 'Wholesale';
    var typeLabel = isWholesale ? 'Wholesale' : 'Retail';
    var catalogHref = isWholesale ? 'wholesale-products.html' : 'retail-products.html';
    var minQty = product.moq || 1;
    var currentQty = minQty;

    var breadcrumbType = document.getElementById('pdpBreadcrumbType');
    var breadcrumbTitle = document.getElementById('pdpBreadcrumbTitle');
    var typeBadge = document.getElementById('pdpTypeBadge');
    var skuEl = document.getElementById('pdpSku');
    var titleEl = document.getElementById('pdpTitle');
    var priceEl = document.getElementById('pdpPrice');
    var descEl = document.getElementById('pdpDescription');
    var moqEl = document.getElementById('pdpMoqNote');
    var qtyValEl = document.getElementById('pdpQtyValue');
    var decBtn = document.getElementById('pdpQtyDec');
    var incBtn = document.getElementById('pdpQtyInc');
    var addBtn = document.getElementById('pdpAddToCart');
    var buyBtn = document.getElementById('pdpBuyNow');

    if (breadcrumbType) {
      breadcrumbType.textContent = typeLabel;
      breadcrumbType.href = catalogHref;
    }
    if (breadcrumbTitle) breadcrumbTitle.textContent = product.title;
    if (typeBadge) {
      typeBadge.textContent = typeLabel;
      typeBadge.className = 'dg-badge ' + (isWholesale ? 'dg-badge-accent' : 'dg-badge-primary');
    }
    if (skuEl) skuEl.textContent = product.sku;
    if (titleEl) titleEl.textContent = product.title;
    if (priceEl) priceEl.textContent = formatPrice(product.price);
    if (descEl) descEl.textContent = product.description;
    if (moqEl) {
      moqEl.textContent = isWholesale
        ? 'Wholesale minimum order quantity (MOQ): ' + minQty + ' units'
        : 'Retail single-unit purchase available (MOQ: 1 unit)';
    }
    if (qtyValEl) qtyValEl.textContent = currentQty;

    if (decBtn) {
      decBtn.addEventListener('click', function () {
        currentQty = Math.max(minQty, currentQty - 1);
        if (qtyValEl) qtyValEl.textContent = currentQty;
      });
    }

    if (incBtn) {
      incBtn.addEventListener('click', function () {
        currentQty += 1;
        if (qtyValEl) qtyValEl.textContent = currentQty;
      });
    }

    if (addBtn) {
      addBtn.addEventListener('click', function () {
        global.DaraGoState.addPlaceholderCartItem(product.productId, currentQty);
        global.DaraGoLayout.updateCartBadges();
        global.DaraGoUI.showToast('Added ' + currentQty + ' × ' + product.title + ' to prototype cart.');
      });
    }

    if (buyBtn) {
      buyBtn.addEventListener('click', function () {
        handleBuyNow(product.productId, currentQty);
      });
    }

    var wishBtn = document.getElementById('pdpAddToWishlist');
    if (wishBtn) {
      function syncPdpWishBtn(saved) {
        var labelSpan = wishBtn.querySelector('span:last-child');
        var iconSpan = wishBtn.querySelector('.material-symbols-outlined');
        if (labelSpan) labelSpan.textContent = saved ? 'Saved in Wishlist' : 'Save to Wishlist';
        if (iconSpan) iconSpan.style.fontVariationSettings = saved ? "'FILL' 1, 'wght' 600, 'GRAD' 0, 'opsz' 20" : "'FILL' 0, 'wght' 500, 'GRAD' 0, 'opsz' 20";
      }
      syncPdpWishBtn(global.DaraGoState.isProductInWishlist(product.productId));
      wishBtn.addEventListener('click', function () {
        var res = global.DaraGoState.toggleWishlistItem(product.productId);
        syncPdpWishBtn(res.added);
        global.DaraGoUI.showToast(res.added ? 'Saved to Wishlist.' : 'Removed from Wishlist.');
      });
    }

    renderRelatedProducts(product, state);
  }

  function renderRelatedProducts(currentProduct, state) {
    var gridEl = document.getElementById('pdpRelatedGrid');
    var catalogLinkEl = document.getElementById('pdpRelatedCatalogLink');
    if (!gridEl) return;

    var currentType = (currentProduct.productType || currentProduct.catalogType) === 'Wholesale'
      ? 'Wholesale'
      : 'Retail';
    var isWholesale = currentType === 'Wholesale';

    if (catalogLinkEl) {
      catalogLinkEl.href = isWholesale ? 'wholesale-products.html' : 'retail-products.html';
      catalogLinkEl.textContent = 'View All ' + currentType;
    }

    var candidates = global.DaraGoState.getProductsByType(currentType, state).filter(function (p) {
      if (p.productId === currentProduct.productId) return false;
      if (p.inStock === false) return false;
      if (p.stock !== undefined && Number(p.stock) <= 0) return false;
      return true;
    });

    var sameCategory = candidates.filter(function (p) {
      return currentProduct.category && p.category === currentProduct.category;
    });
    var sameTypeFallback = candidates.filter(function (p) {
      return !currentProduct.category || p.category !== currentProduct.category;
    });

    var related = sameCategory.concat(sameTypeFallback).slice(0, 4);

    if (related.length === 0) {
      gridEl.className = '';
      gridEl.innerHTML =
        '<div class="dg-card p-4 text-center text-secondary dg-body-md">' +
          'No related products available.' +
        '</div>';
      return;
    }

    gridEl.className = 'dg-related-grid';
    var badgeClass = isWholesale ? 'dg-badge-accent' : 'dg-badge-primary';

    gridEl.innerHTML = related.map(function (p) {
      var detailUrl = 'product-details.html?id=' + encodeURIComponent(p.productId);
      var mediaHtml = p.imageUrl
        ? '<img src="' + esc(p.imageUrl) + '" alt="' + esc(p.title) + '" loading="lazy" onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'flex\';" />' +
          '<div class="dg-img-placeholder w-100 h-100" style="display:none;">' +
            '<span class="material-symbols-outlined" style="font-size:28px;color:var(--dg-primary);" aria-hidden="true">image_not_supported</span>' +
            '<span class="dg-label-sm text-secondary">Image not available</span>' +
          '</div>'
        : '<div class="dg-img-placeholder w-100 h-100">' +
            '<span class="material-symbols-outlined" style="font-size:28px;color:var(--dg-primary);" aria-hidden="true">image_not_supported</span>' +
            '<span class="dg-label-sm text-secondary">Image not available</span>' +
          '</div>';

      return (
        '<div class="dg-related-item">' +
          '<article class="dg-card d-flex flex-column h-100 overflow-hidden">' +
            '<div class="dg-product-media-wrap">' +
              renderWishlistHeartBtn(p.productId) +
              '<a href="' + detailUrl + '" class="dg-related-media dg-aspect-4x3 d-block text-decoration-none">' +
                mediaHtml +
              '</a>' +
            '</div>' +
            '<div class="p-3 d-flex flex-column flex-grow-1 gap-2">' +
              '<div class="d-flex align-items-center justify-content-between gap-2">' +
                '<span class="dg-badge ' + badgeClass + '">' + esc(currentType) + '</span>' +
                '<span class="dg-title-md tabular-nums">' + formatPrice(p.price) + '</span>' +
              '</div>' +
              '<a href="' + detailUrl + '" class="text-decoration-none">' +
                '<h3 class="dg-title-md mb-0">' + esc(p.title) + '</h3>' +
              '</a>' +
              '<div class="pt-2 mt-auto border-top">' +
                '<a href="' + detailUrl + '" class="dg-btn dg-btn-outline dg-btn-sm w-100 text-decoration-none">View Product</a>' +
              '</div>' +
            '</div>' +
          '</article>' +
        '</div>'
      );
    }).join('');
    bindProductCardActions(gridEl);
  }

  global.DaraGoStorefront = {
    initHome: initHome,
    initCategorySelection: initCategorySelection,
    initCatalogPage: initCatalogPage,
    initProductDetails: initProductDetails
  };
})(window);
