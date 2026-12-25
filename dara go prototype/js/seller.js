/**
 * DaraGo Prototype — Seller Portal (Batch 5)
 * Strictly scoped to the logged-in Demo Seller's own sellerId.
 * Handles Seller Login, Dashboard Overview, Retail Analytics,
 * Wholesale Analytics, Seller Products, Add Product, and Edit Product.
 */
(function (global) {
  'use strict';

  function esc(val) {
    return global.DaraGoUI.escapeHtml(val);
  }

  function fmt(val) {
    return global.DaraGoUI.formatCurrency(val);
  }

  function requireSellerAuth() {
    var state = global.DaraGoState.getState();
    if (!state.sellerAuth || !state.sellerAuth.isLoggedIn || !state.sellerAuth.sellerId) {
      global.location.href = 'login.html?denied=1';
      return null;
    }
    var user = state.users.find(function (u) {
      return u.userId === state.sellerAuth.userId && u.sellerStatus === 'Active' && u.sellerId === state.sellerAuth.sellerId;
    });
    if (!user) {
      global.DaraGoState.logoutSeller();
      global.location.href = 'login.html?denied=1';
      return null;
    }
    return { state: state, user: user, sellerId: user.sellerId };
  }

  /* ------------------------------------------------------------------------
     SHARED SELLER SHELL (Header, Desktop Sidebar, Mobile Drawer, Footer)
     ------------------------------------------------------------------------ */
  function mountSellerShell(activeKey, sellerId) {
    var headerMount = document.getElementById('dgSellerHeader');
    var sidebarMount = document.getElementById('dgSellerSidebar');
    var footerMount = document.getElementById('dgSellerFooter');

    var navItems = [
      { key: 'dashboard', label: 'Dashboard', icon: 'dashboard', href: 'dashboard.html' },
      { key: 'products', label: 'Products', icon: 'inventory_2', href: 'products.html' },
      { key: 'orders', label: 'Orders', icon: 'receipt_long', href: 'orders.html' },
      { key: 'shipments', label: 'Shipments', icon: 'local_shipping', href: 'shipments.html' },
      { key: 'settlements', label: 'Settlements', icon: 'account_balance_wallet', href: 'settlements.html' },
      { key: 'notifications', label: 'Notifications', icon: 'notifications', href: 'notifications.html' },
      { key: 'settings', label: 'Profile / Settings', icon: 'settings', href: 'profile.html' }
    ];

    function buildLinks(isMobile) {
      return navItems.map(function (item) {
        var active = item.key === activeKey;
        var cls = isMobile
          ? 'dg-sidebar-link' + (active ? ' active' : '')
          : 'dg-sidebar-link' + (active ? ' active' : '');
        var attr = item.batch6 ? ' data-batch6-nav="' + esc(item.label) + '"' : '';
        return (
          '<a href="' + item.href + '" class="' + cls + '"' + attr + (active ? ' aria-current="page"' : '') + '>' +
            '<span class="material-symbols-outlined" style="font-size:20px;" aria-hidden="true">' + item.icon + '</span>' +
            '<span>' + esc(item.label) + '</span>' +
          '</a>'
        );
      }).join('') +
      '<div class="border-top my-2"></div>' +
      '<button type="button" class="dg-sidebar-link text-danger border-0 bg-transparent w-100 text-start" data-seller-logout="true">' +
        '<span class="material-symbols-outlined" style="font-size:20px;" aria-hidden="true">logout</span>' +
        '<span>Logout</span>' +
      '</button>';
    }

    if (headerMount) {
      var sellerUsername = global.DaraGoState.getSellerUsernameBySellerId(null, sellerId);
      var sellerBadgeLabel = sellerUsername ? '@' + sellerUsername : 'Demo Seller';
      headerMount.innerHTML =
        '<div class="dg-status-strip">' +
          '<div class="container-xl px-3 px-lg-4 d-flex flex-wrap align-items-center justify-content-between gap-2">' +
            '<div class="d-flex align-items-center gap-2">' +
              '<span class="dg-status-dot" aria-hidden="true"></span>' +
              '<span class="dg-label-sm">DaraGo Seller Portal &bull; Demo Seller (' + esc(sellerBadgeLabel) + ')</span>' +
            '</div>' +
            '<span class="font-mono-code" style="color: var(--dg-soft-purple);">Database not connected</span>' +
          '</div>' +
        '</div>' +
        '<header class="dg-header">' +
          '<div class="container-xl px-3 px-lg-4 d-flex align-items-center justify-content-between gap-3" style="height:64px;">' +
            '<div class="d-flex align-items-center gap-2">' +
              '<button type="button" class="dg-btn dg-btn-outline dg-btn-sm d-lg-none" id="sellerMobileToggle" aria-expanded="false" aria-controls="sellerMobileMenu" aria-label="Toggle seller menu">' +
                '<span class="material-symbols-outlined" style="font-size:20px;">menu</span>' +
              '</button>' +
              '<a href="dashboard.html" class="d-inline-flex align-items-center" aria-label="DaraGo Seller Dashboard">' +
                '<img src="../darago-logo.svg" alt="DaraGo — Shop Smart. Grow Bigger." class="dg-logo-img">' +
              '</a>' +
            '</div>' +
            '<div class="d-flex align-items-center gap-2">' +
              '<span class="dg-badge dg-badge-accent">Demo Seller</span>' +
              '<a href="../index.html" class="dg-btn dg-btn-outline dg-btn-sm d-none d-sm-inline-flex">' +
                '<span class="material-symbols-outlined" style="font-size:18px;" aria-hidden="true">storefront</span>' +
                '<span>Storefront</span>' +
              '</a>' +
            '</div>' +
          '</div>' +
          '<nav id="sellerMobileMenu" class="d-none d-lg-none border-top p-3 bg-light" aria-label="Mobile seller navigation">' +
            '<div class="d-flex flex-column gap-1">' + buildLinks(true) + '</div>' +
          '</nav>' +
        '</header>';
    }

    if (sidebarMount) {
      sidebarMount.innerHTML = buildLinks(false);
    }

    if (footerMount) {
      footerMount.innerHTML =
        '<footer class="dg-footer">' +
          '<div class="container-xl px-3 px-lg-4 py-4 d-flex flex-wrap align-items-center justify-content-between gap-3">' +
            '<img src="../darago-logo.svg" alt="DaraGo — Shop Smart. Grow Bigger." class="dg-logo-img">' +
            '<span class="dg-body-sm" style="color:var(--dg-light-lavender);">DaraGo Seller Portal &bull; Database not connected</span>' +
            '<a href="../index.html" class="dg-footer-link">Customer Storefront</a>' +
          '</div>' +
        '</footer>';
    }

    var toggleBtn = document.getElementById('sellerMobileToggle');
    var mobileMenu = document.getElementById('sellerMobileMenu');
    if (toggleBtn && mobileMenu) {
      toggleBtn.addEventListener('click', function () {
        var hidden = mobileMenu.classList.toggle('d-none');
        toggleBtn.setAttribute('aria-expanded', String(!hidden));
      });
    }

    document.querySelectorAll('[data-batch6-nav]').forEach(function (link) {
      link.addEventListener('click', function (e) {
        e.preventDefault();
        var name = link.getAttribute('data-batch6-nav');
        global.DaraGoUI.showToast(name + ' screen will be implemented in Batch 6.');
      });
    });

    document.querySelectorAll('[data-seller-logout]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        global.DaraGoState.logoutSeller();
        global.location.href = 'login.html';
      });
    });
  }

  /* ------------------------------------------------------------------------
     1. SELLER LOGIN
     ------------------------------------------------------------------------ */
  function initSellerLogin() {
    var params = new URLSearchParams(global.location.search);
    var form = document.getElementById('sellerLoginForm');
    var usernameEl = document.getElementById('sellerUsername');
    var pwEl = document.getElementById('sellerPassword');
    var toggleBtn = document.getElementById('toggleSellerPw');
    var toggleIcon = document.getElementById('toggleSellerPwIcon');
    var errorEl = document.getElementById('sellerLoginError');

    if (params.get('denied') === '1' && errorEl) {
      errorEl.textContent = 'Seller access required. Please sign in with an approved Demo Seller account.';
      errorEl.classList.remove('d-none');
    }

    if (toggleBtn && pwEl) {
      toggleBtn.addEventListener('click', function () {
        var isPw = pwEl.type === 'password';
        pwEl.type = isPw ? 'text' : 'password';
        if (toggleIcon) toggleIcon.textContent = isPw ? 'visibility_off' : 'visibility';
      });
    }

    if (!form) return;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (errorEl) errorEl.classList.add('d-none');

      var res = global.DaraGoState.loginSeller(
        usernameEl ? usernameEl.value : '',
        pwEl ? pwEl.value : ''
      );

      if (!res.ok) {
        if (errorEl) {
          errorEl.textContent = res.message;
          errorEl.classList.remove('d-none');
        }
        return;
      }

      global.location.href = 'dashboard.html';
    });
  }

  /* ------------------------------------------------------------------------
     2. SELLER DASHBOARD OVERVIEW
     ------------------------------------------------------------------------ */
  function renderChartBox(mountId, icon, title, subtitle, hasRecords, customHtml) {
    var el = document.getElementById(mountId);
    if (!el) return;
    if (!hasRecords) {
      el.innerHTML =
        '<div class="dg-chart-placeholder">' +
          '<span class="material-symbols-outlined" style="font-size:32px;color:var(--dg-primary);" aria-hidden="true">' + icon + '</span>' +
          '<div class="dg-label-md">Database not connected / No seller order records</div>' +
          '<div class="dg-body-sm text-secondary">' + esc(subtitle) + '</div>' +
        '</div>';
      return;
    }
    el.innerHTML = customHtml;
  }

  function initSellerDashboard() {
    var ctx = requireSellerAuth();
    if (!ctx) return;
    mountSellerShell('dashboard', ctx.sellerId);

    var currentDays = 30;
    var rangeBtns = document.querySelectorAll('[data-range-days]');

    function render() {
      var m = global.DaraGoState.getSellerScopedMetrics(ctx.sellerId, currentDays, 'All');

      document.getElementById('dashTotalSales').textContent = m.totalSales;
      document.getElementById('dashTotalRevenue').textContent = fmt(m.totalRevenue);
      document.getElementById('dashTotalOrders').textContent = m.totalOrders;
      document.getElementById('dashRetailOrders').textContent = m.retailOrders;
      document.getElementById('dashRetailRevenue').textContent = fmt(m.retailRevenue);
      document.getElementById('dashWholesaleOrders').textContent = m.wholesaleOrders;
      document.getElementById('dashWholesaleRevenue').textContent = fmt(m.wholesaleRevenue);

      var totalRev = m.retailRevenue + m.wholesaleRevenue;
      var retailPct = totalRev > 0 ? Math.round((m.retailRevenue / totalRev) * 100) : 0;
      var wholesalePct = totalRev > 0 ? 100 - retailPct : 0;

      renderChartBox('chartDonutBox', 'donut_large', 'Retail vs Wholesale Revenue', 'Donut chart appears once seller orders exist.', m.hasRecords,
        '<div class="d-flex flex-column gap-2">' +
          '<div class="d-flex justify-content-between dg-body-sm"><span>Retail (' + retailPct + '%)</span><span class="tabular-nums fw-semibold">' + fmt(m.retailRevenue) + '</span></div>' +
          '<div class="dg-bar-track"><div class="dg-bar-fill-primary" style="width:' + retailPct + '%;"></div></div>' +
          '<div class="d-flex justify-content-between dg-body-sm mt-2"><span>Wholesale (' + wholesalePct + '%)</span><span class="tabular-nums fw-semibold">' + fmt(m.wholesaleRevenue) + '</span></div>' +
          '<div class="dg-bar-track"><div class="dg-bar-fill-accent" style="width:' + wholesalePct + '%;"></div></div>' +
        '</div>'
      );

      renderChartBox('chartBarBox', 'bar_chart', 'Retail vs Wholesale Comparison', 'Bar comparison appears once seller orders exist.', m.hasRecords,
        '<div class="d-flex flex-column gap-2 dg-body-sm">' +
          '<div>Retail Orders: <strong class="tabular-nums">' + m.retailOrders + '</strong></div>' +
          '<div>Wholesale Orders: <strong class="tabular-nums">' + m.wholesaleOrders + '</strong></div>' +
        '</div>'
      );

      renderChartBox('chartLineBox', 'show_chart', 'Revenue Trend', 'Trend chart appears once seller orders exist.', m.hasRecords,
        '<div class="dg-body-md">Derived revenue in last ' + currentDays + ' days: <strong class="tabular-nums">' + fmt(m.totalRevenue) + '</strong> across ' + m.totalOrders + ' order(s).</div>'
      );

      var topEl = document.getElementById('dashBestSellingList');
      if (topEl) {
        if (!m.topProducts.length) {
          topEl.innerHTML = global.DaraGoUI.renderEmptyState({
            icon: 'leaderboard',
            title: 'No sales recorded yet',
            message: 'Best-selling ranking will populate from your seller-owned order items.'
          });
        } else {
          topEl.innerHTML = m.topProducts.slice(0, 5).map(function (p, i) {
            return (
              '<div class="dg-card-soft px-3 py-2 d-flex align-items-center justify-content-between gap-2">' +
                '<span class="dg-body-md fw-semibold">' + (i + 1) + '. ' + esc(p.title) + ' (' + esc(p.productType) + ')</span>' +
                '<span class="font-mono-code tabular-nums">' + p.unitsSold + ' sold &bull; ' + fmt(p.revenue) + '</span>' +
              '</div>'
            );
          }).join('');
        }
      }
    }

    rangeBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        currentDays = Number(btn.getAttribute('data-range-days')) || 30;
        rangeBtns.forEach(function (b) { b.classList.toggle('active', b === btn); });
        render();
      });
    });

    render();
  }

  /* ------------------------------------------------------------------------
     3 & 4. RETAIL ANALYTICS / WHOLESALE ANALYTICS (Strictly Separated)
     ------------------------------------------------------------------------ */
  function initScopedAnalytics(productType) {
    var ctx = requireSellerAuth();
    if (!ctx) return;
    mountSellerShell('dashboard', ctx.sellerId);

    var currentDays = 30;
    var rangeBtns = document.querySelectorAll('[data-range-days]');

    function render() {
      var m = global.DaraGoState.getSellerScopedMetrics(ctx.sellerId, currentDays, productType);
      var owned = global.DaraGoState.getProductsBySeller(ctx.sellerId).filter(function (p) {
        return (p.productType || p.catalogType) === productType;
      });

      document.getElementById('scopedRevenue').textContent = fmt(productType === 'Retail' ? m.retailRevenue : m.wholesaleRevenue);
      document.getElementById('scopedOrders').textContent = productType === 'Retail' ? m.retailOrders : m.wholesaleOrders;
      document.getElementById('scopedUnitsSold').textContent = m.totalSales;

      renderChartBox('scopedTrendBox', 'show_chart', productType + ' Sales Trend', 'Database not connected / No ' + productType.toLowerCase() + ' orders in selected range.', m.hasRecords,
        '<div class="dg-body-md">' + esc(productType) + ' revenue in last ' + currentDays + ' days: <strong class="tabular-nums">' + fmt(m.totalRevenue) + '</strong></div>'
      );

      var bestEl = document.getElementById('scopedBestSelling');
      if (bestEl) {
        if (!m.topProducts.length) {
          bestEl.innerHTML = '<p class="dg-body-sm text-secondary mb-0">No ' + esc(productType.toLowerCase()) + ' sales recorded in this period.</p>';
        } else {
          bestEl.innerHTML = m.topProducts.map(function (p, i) {
            return '<div class="dg-card-soft px-3 py-2 d-flex justify-content-between"><span>' + (i + 1) + '. ' + esc(p.title) + '</span><span class="font-mono-code tabular-nums">' + p.unitsSold + ' sold</span></div>';
          }).join('');
        }
      }

      var perfBody = document.getElementById('scopedPerfTableBody');
      if (perfBody) {
        if (!owned.length) {
          perfBody.innerHTML = '<tr><td colspan="4" class="text-center text-secondary py-4">No ' + esc(productType.toLowerCase()) + ' products owned by your account.</td></tr>';
        } else {
          perfBody.innerHTML = owned.map(function (p) {
            var agg = m.topProducts.find(function (x) { return x.productId === p.productId; });
            return (
              '<tr>' +
                '<td class="fw-semibold">' + esc(p.title) + '</td>' +
                '<td class="tabular-nums">' + fmt(p.price) + '</td>' +
                '<td class="tabular-nums">' + (agg ? agg.unitsSold : 0) + '</td>' +
                '<td class="tabular-nums">' + fmt(agg ? agg.revenue : 0) + '</td>' +
              '</tr>'
            );
          }).join('');
        }
      }
    }

    rangeBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        currentDays = Number(btn.getAttribute('data-range-days')) || 30;
        rangeBtns.forEach(function (b) { b.classList.toggle('active', b === btn); });
        render();
      });
    });

    render();
  }

  /* ------------------------------------------------------------------------
     5. SELLER PRODUCTS
     ------------------------------------------------------------------------ */
  function initSellerProducts() {
    var ctx = requireSellerAuth();
    if (!ctx) return;
    mountSellerShell('products', ctx.sellerId);

    var listEl = document.getElementById('sellerProductsList');
    var filterBtns = document.querySelectorAll('[data-seller-prod-filter]');
    var activeFilter = 'all';

    function render() {
      var products = global.DaraGoState.getProductsBySeller(ctx.sellerId).filter(function (p) {
        var pType = p.productType || p.catalogType || 'Retail';
        var isPub = p.published !== false;
        if (activeFilter === 'Retail') return pType === 'Retail';
        if (activeFilter === 'Wholesale') return pType === 'Wholesale';
        if (activeFilter === 'Published') return isPub;
        if (activeFilter === 'Unpublished') return !isPub;
        return true;
      });

      if (!listEl) return;
      if (!products.length) {
        listEl.innerHTML = global.DaraGoUI.renderEmptyState({
          icon: 'inventory_2',
          title: 'No matching seller products',
          message: 'Add a Retail or Wholesale product owned by your Demo Seller account.',
          actionLabel: 'Add Product'
        });
        var btn = listEl.querySelector('[data-empty-action="true"]');
        if (btn) btn.addEventListener('click', function () { global.location.href = 'add-product.html'; });
        return;
      }

      listEl.innerHTML = products.map(function (p) {
        var pType = p.productType || p.catalogType || 'Retail';
        var isPub = p.published !== false;
        var typeBadge = pType === 'Wholesale' ? 'dg-badge-accent' : 'dg-badge-primary';
        var pubBadge = isPub ? 'dg-badge-success' : 'dg-badge-warning';

        return (
          '<article class="dg-card p-3 d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">' +
            '<div class="d-flex align-items-start gap-3">' +
              '<div class="dg-img-placeholder rounded border flex-shrink-0" style="width:64px;height:64px;">' +
                '<span class="material-symbols-outlined" style="font-size:22px;color:var(--dg-primary);">image_not_supported</span>' +
              '</div>' +
              '<div class="d-flex flex-column gap-1">' +
                '<div class="d-flex flex-wrap gap-1">' +
                  '<span class="dg-badge ' + typeBadge + '">' + esc(pType) + '</span>' +
                  '<span class="dg-badge ' + pubBadge + '">' + (isPub ? 'Published' : 'Unpublished') + '</span>' +
                  '<span class="font-mono-code text-secondary">' + esc(p.sku) + '</span>' +
                '</div>' +
                '<h2 class="dg-title-md mb-0">' + esc(p.title) + '</h2>' +
                '<div class="dg-body-sm text-secondary tabular-nums">' + fmt(p.price) + ' &bull; Stock: ' + (p.stock || 0) + '</div>' +
              '</div>' +
            '</div>' +
            '<div class="d-flex flex-wrap align-items-center gap-2">' +
              '<div class="dg-qty-stepper">' +
                '<button type="button" data-stock-dec="' + esc(p.productId) + '" aria-label="Decrease stock"><span class="material-symbols-outlined" style="font-size:16px;">remove</span></button>' +
                '<span>' + (p.stock || 0) + '</span>' +
                '<button type="button" data-stock-inc="' + esc(p.productId) + '" aria-label="Increase stock"><span class="material-symbols-outlined" style="font-size:16px;">add</span></button>' +
              '</div>' +
              '<button type="button" class="dg-btn dg-btn-outline dg-btn-sm" data-toggle-pub="' + esc(p.productId) + '">' + (isPub ? 'Unpublish' : 'Publish') + '</button>' +
              '<a href="edit-product.html?id=' + encodeURIComponent(p.productId) + '" class="dg-btn dg-btn-secondary dg-btn-sm">Edit</a>' +
              '<button type="button" class="dg-btn dg-btn-outline dg-btn-sm text-danger" data-del-prod="' + esc(p.productId) + '">Delete</button>' +
            '</div>' +
          '</article>'
        );
      }).join('');

      listEl.querySelectorAll('[data-stock-dec]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          global.DaraGoState.stepSellerStock(ctx.sellerId, btn.getAttribute('data-stock-dec'), -1);
          render();
        });
      });
      listEl.querySelectorAll('[data-stock-inc]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          global.DaraGoState.stepSellerStock(ctx.sellerId, btn.getAttribute('data-stock-inc'), 1);
          render();
        });
      });
      listEl.querySelectorAll('[data-toggle-pub]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          global.DaraGoState.toggleSellerPublish(ctx.sellerId, btn.getAttribute('data-toggle-pub'));
          render();
          global.DaraGoUI.showToast('Product publication status updated.');
        });
      });
      listEl.querySelectorAll('[data-del-prod]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          global.DaraGoState.deleteSellerProduct(ctx.sellerId, btn.getAttribute('data-del-prod'));
          render();
          global.DaraGoUI.showToast('Product deleted from your catalog.');
        });
      });
    }

    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeFilter = btn.getAttribute('data-seller-prod-filter') || 'all';
        filterBtns.forEach(function (b) { b.classList.toggle('active', b === btn); });
        render();
      });
    });

    render();
  }

  /* ------------------------------------------------------------------------
     6 & 7. ADD PRODUCT / EDIT PRODUCT
     ------------------------------------------------------------------------ */
  function bindImagePreview(inputEl, previewEl) {
    if (!inputEl || !previewEl) return;
    function update() {
      var url = inputEl.value.trim();
      if (!url) {
        previewEl.innerHTML =
          '<span class="material-symbols-outlined" style="font-size:28px;color:var(--dg-primary);">image_not_supported</span>' +
          '<span class="dg-label-md">Image not available</span>';
        return;
      }
      previewEl.innerHTML = '<img src="' + esc(url) + '" alt="Product preview" style="max-height:120px;object-fit:contain;">';
      var img = previewEl.querySelector('img');
      if (img) {
        img.addEventListener('error', function () {
          previewEl.innerHTML =
            '<span class="material-symbols-outlined" style="font-size:28px;color:var(--dg-primary);">image_not_supported</span>' +
            '<span class="dg-label-md">Image not available</span>';
        });
      }
    }
    inputEl.addEventListener('input', update);
    update();
  }

  function initAddProduct() {
    var ctx = requireSellerAuth();
    if (!ctx) return;
    mountSellerShell('products', ctx.sellerId);

    var form = document.getElementById('addProductForm');
    var imgInput = document.getElementById('prodImageUrl');
    var imgPreview = document.getElementById('prodImagePreview');
    var errEl = document.getElementById('prodFormError');

    bindImagePreview(imgInput, imgPreview);

    if (!form) return;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (errEl) errEl.classList.add('d-none');

      var selectedType = form.querySelector('input[name="productType"]:checked');
      var res = global.DaraGoState.addSellerProduct(ctx.sellerId, {
        productType: selectedType ? selectedType.value : '',
        title: document.getElementById('prodName').value,
        imageUrl: imgInput ? imgInput.value : '',
        description: document.getElementById('prodDesc').value,
        price: document.getElementById('prodPrice').value,
        category: document.getElementById('prodCategory').value,
        stock: document.getElementById('prodStock').value,
        published: document.getElementById('prodPublished').checked
      });

      if (!res.ok) {
        if (errEl) {
          errEl.textContent = res.message;
          errEl.classList.remove('d-none');
        }
        return;
      }

      global.DaraGoUI.showToast('Product added to your Seller catalog.');
      global.location.href = 'products.html';
    });
  }

  function initEditProduct() {
    var ctx = requireSellerAuth();
    if (!ctx) return;
    mountSellerShell('products', ctx.sellerId);

    var params = new URLSearchParams(global.location.search);
    var productId = params.get('id');
    var state = global.DaraGoState.getState();
    var product = state.products.find(function (p) { return p.productId === productId; });
    var form = document.getElementById('editProductForm');
    var deniedEl = document.getElementById('editAccessDenied');
    var errEl = document.getElementById('prodFormError');

    if (!product || product.ownerType !== 'Seller' || product.sellerId !== ctx.sellerId) {
      if (form) form.classList.add('d-none');
      if (deniedEl) deniedEl.classList.remove('d-none');
      return;
    }

    var pType = product.productType || product.catalogType || 'Retail';
    var radio = form.querySelector('input[name="productType"][value="' + pType + '"]');
    if (radio) radio.checked = true;

    document.getElementById('prodName').value = product.title || '';
    document.getElementById('prodImageUrl').value = product.imageUrl || '';
    document.getElementById('prodDesc').value = product.description || '';
    document.getElementById('prodPrice').value = Number(product.price) || 0;
    document.getElementById('prodCategory').value = product.category || 'Category A';
    document.getElementById('prodStock').value = Number(product.stock) || 0;
    document.getElementById('prodPublished').checked = product.published !== false;

    bindImagePreview(document.getElementById('prodImageUrl'), document.getElementById('prodImagePreview'));

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (errEl) errEl.classList.add('d-none');

      var selectedType = form.querySelector('input[name="productType"]:checked');
      var res = global.DaraGoState.updateSellerProduct(ctx.sellerId, product.productId, {
        productType: selectedType ? selectedType.value : '',
        title: document.getElementById('prodName').value,
        imageUrl: document.getElementById('prodImageUrl').value,
        description: document.getElementById('prodDesc').value,
        price: document.getElementById('prodPrice').value,
        category: document.getElementById('prodCategory').value,
        stock: document.getElementById('prodStock').value,
        published: document.getElementById('prodPublished').checked
      });

      if (!res.ok) {
        if (errEl) {
          errEl.textContent = res.message;
          errEl.classList.remove('d-none');
        }
        return;
      }

      global.DaraGoUI.showToast('Product updated.');
      global.location.href = 'products.html';
    });
  }

  global.DaraGoSeller = {
    requireSellerAuth: requireSellerAuth,
    mountSellerShell: mountSellerShell,
    initSellerLogin: initSellerLogin,
    initSellerDashboard: initSellerDashboard,
    initSellerRetailAnalytics: function () { initScopedAnalytics('Retail'); },
    initSellerWholesaleAnalytics: function () { initScopedAnalytics('Wholesale'); },
    initSellerProducts: initSellerProducts,
    initAddProduct: initAddProduct,
    initEditProduct: initEditProduct
  };
})(window);
