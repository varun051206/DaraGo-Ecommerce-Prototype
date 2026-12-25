/**
 * DaraGo Prototype — Reusable Layout Renderer
 * Renders shared Status Strip, Header, Sidebar, Footer, and Mobile Bottom Nav.
 */
(function (global) {
  'use strict';

  function getBasePath(opts) {
    return (opts && opts.basePath) ? opts.basePath.replace(/\/+$/, '') : '.';
  }

  function renderStatusStrip(state) {
    var role = (state && state.meta && state.meta.activeRole) || 'Demo User';
    var dbNotice = (state && state.meta && state.meta.dbNotice) || 'Database not connected';
    return (
      '<div class="dg-status-strip">' +
        '<div class="container-xl px-3 px-lg-4 d-flex flex-wrap align-items-center justify-content-between gap-2">' +
          '<div class="d-flex align-items-center gap-2">' +
            '<span class="dg-status-dot" aria-hidden="true"></span>' +
            '<span class="dg-label-sm">DaraGo UI/UX Prototype &bull; Active Role: <span id="dgActiveRoleLabel">' + global.DaraGoUI.escapeHtml(role) + '</span></span>' +
          '</div>' +
          '<span class="font-mono-code" style="color: var(--dg-soft-purple);">' + global.DaraGoUI.escapeHtml(dbNotice) + '</span>' +
        '</div>' +
      '</div>'
    );
  }

  function renderHeader(opts, state) {
    var base = getBasePath(opts);
    var mode = (opts && opts.mode) || 'responsive'; // 'desktop' | 'mobile' | 'responsive'
    var activeNav = (opts && opts.activeNav) || 'home';
    var cartCount = global.DaraGoState.getCartCount(state);
    var role = (state && state.meta && state.meta.activeRole) || 'Demo User';
    var logoSrc = base + '/darago-logo.svg';

    if (mode === 'mobile') {
      return (
        '<header class="dg-header py-2 px-3">' +
          '<div class="d-flex align-items-center justify-content-between gap-2 mb-2">' +
            '<a href="' + base + '/foundation-mobile.html" aria-label="DaraGo Home" class="d-inline-flex align-items-center">' +
              '<img src="' + logoSrc + '" alt="DaraGo — Shop Smart. Grow Bigger." class="dg-logo-img">' +
            '</a>' +
            '<span class="dg-badge dg-badge-primary">Batch 1 Shell</span>' +
          '</div>' +
          '<form class="dg-searchbar w-100" role="search" data-dg-search="true">' +
            '<span class="material-symbols-outlined ps-3 text-secondary" style="font-size:20px;" aria-hidden="true">search</span>' +
            '<input type="search" aria-label="Search products" placeholder="Search placeholder items...">' +
            '<button type="submit" aria-label="Submit search">' +
              '<span class="material-symbols-outlined" style="font-size:18px;" aria-hidden="true">arrow_forward</span>' +
            '</button>' +
          '</form>' +
        '</header>'
      );
    }

    var navItems = [
      { key: 'home', label: 'Home', icon: 'home', href: base + '/index.html' },
      { key: 'categories', label: 'Categories', icon: 'grid_view', href: base + '/categories.html' },
      { key: 'cart', label: 'Cart', icon: 'shopping_cart', href: base + '/cart.html', badge: cartCount },
      { key: 'profile', label: 'Profile', icon: 'person', href: base + '/profile.html' }
    ];

    var navHtml = navItems.map(function (item) {
      var isActive = item.key === activeNav;
      var badgeHtml = typeof item.badge === 'number'
        ? '<span class="dg-badge-count" id="dgHeaderCartCount">' + item.badge + '</span>'
        : '';
      return (
        '<a href="' + item.href + '" data-dg-nav="' + item.key + '" class="dg-nav-link' + (isActive ? ' active' : '') + '"' + (isActive ? ' aria-current="page"' : '') + '>' +
          '<span class="material-symbols-outlined' + (isActive ? ' dg-icon-filled' : '') + '" style="font-size:18px;" aria-hidden="true">' + item.icon + '</span>' +
          '<span>' + item.label + '</span>' +
          badgeHtml +
        '</a>'
      );
    }).join('');

    return (
      '<header class="dg-header">' +
        '<div class="container-xl px-3 px-lg-4 d-flex align-items-center justify-content-between gap-3" style="height:64px;">' +
          '<a href="' + base + '/index.html" aria-label="DaraGo Home" class="d-inline-flex align-items-center flex-shrink-0">' +
            '<img src="' + logoSrc + '" alt="DaraGo — Shop Smart. Grow Bigger." class="dg-logo-img">' +
          '</a>' +
          '<form class="dg-searchbar d-none d-lg-flex flex-grow-1" style="max-width:420px;" role="search" data-dg-search="true">' +
            '<span class="material-symbols-outlined ps-3 text-secondary" style="font-size:20px;" aria-hidden="true">search</span>' +
            '<input type="search" aria-label="Search products" placeholder="Search placeholder items...">' +
            '<button type="submit" aria-label="Submit search">' +
              '<span class="material-symbols-outlined" style="font-size:18px;" aria-hidden="true">arrow_forward</span>' +
            '</button>' +
          '</form>' +
          '<nav aria-label="Primary navigation" class="d-none d-lg-flex align-items-center gap-1">' +
            navHtml +
          '</nav>' +
          '<div class="d-flex d-lg-none align-items-center gap-2">' +
            '<span class="dg-badge dg-badge-primary">' + global.DaraGoUI.escapeHtml(role) + '</span>' +
          '</div>' +
        '</div>' +
      '</header>'
    );
  }

  function renderSidebar(items, activeKey) {
    var list = items || [
      { key: 'overview', label: 'Overview', icon: 'dashboard', href: '#overview' },
      { key: 'catalog', label: 'Catalog', icon: 'inventory_2', href: '#catalog' },
      { key: 'orders', label: 'Orders', icon: 'receipt_long', href: '#orders' }
    ];
    return (
      '<aside class="dg-sidebar" aria-label="Portal navigation">' +
        list.map(function (item) {
          var isActive = item.key === activeKey;
          return (
            '<a href="' + item.href + '" data-dg-sidebar="' + item.key + '" class="dg-sidebar-link' + (isActive ? ' active' : '') + '"' + (isActive ? ' aria-current="page"' : '') + '>' +
              '<span class="material-symbols-outlined" style="font-size:20px;" aria-hidden="true">' + item.icon + '</span>' +
              '<span>' + global.DaraGoUI.escapeHtml(item.label) + '</span>' +
            '</a>'
          );
        }).join('') +
      '</aside>'
    );
  }

  function renderFooter(opts) {
    var base = getBasePath(opts);
    var logoSrc = base + '/darago-logo.svg';
    return (
      '<footer class="dg-footer">' +
        '<div class="container-xl px-3 px-lg-4 py-4 py-lg-5">' +
          '<div class="row g-4">' +
            '<div class="col-12 col-md-6">' +
              '<div class="d-inline-flex align-items-center mb-2">' +
                '<img src="' + logoSrc + '" alt="DaraGo — Shop Smart. Grow Bigger." class="dg-logo-img">' +
              '</div>' +
              '<p class="dg-body-sm mb-0" style="color:var(--dg-light-lavender); max-width: 420px;">' +
                'DaraGo UI/UX Prototype. Single unified application foundation for Demo User, Demo Seller, and Admin roles. Database not connected; all integrations are simulated.' +
              '</p>' +
            '</div>' +
            '<div class="col-6 col-md-3">' +
              '<h3 class="dg-label-lg mb-2" style="color:var(--dg-gold);">Navigation</h3>' +
              '<ul class="list-unstyled d-flex flex-column gap-1 mb-0">' +
                '<li><a href="' + base + '/index.html" data-dg-nav="home" class="dg-footer-link">Home</a></li>' +
                '<li><a href="' + base + '/categories.html" data-dg-nav="categories" class="dg-footer-link">Categories</a></li>' +
                '<li><a href="' + base + '/cart.html" data-dg-nav="cart" class="dg-footer-link">Cart</a></li>' +
                '<li><a href="' + base + '/profile.html" data-dg-nav="profile" class="dg-footer-link">Profile</a></li>' +
              '</ul>' +
            '</div>' +
            '<div class="col-6 col-md-3">' +
              '<h3 class="dg-label-lg mb-2" style="color:var(--dg-gold);">Contact</h3>' +
              '<p class="dg-body-sm mb-0" style="color:var(--dg-light-lavender);">' +
                'Contact placeholder text. Business address, email, and phone details are not configured in this prototype.' +
              '</p>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="dg-footer-bottom py-3">' +
          '<div class="container-xl px-3 px-lg-4 d-flex align-items-center justify-content-between gap-2">' +
            '<span class="dg-body-sm" style="color:var(--dg-soft-purple);">DaraGo Prototype Foundation &bull; Batch 1</span>' +
            '<a href="' + base + '/role-selection.html" id="dgRoleAccessTrigger" aria-label="Role access" title="Role Selection (Customer / Seller / Admin)" class="dg-role-access-btn">' +
              '<span class="material-symbols-outlined" style="font-size:18px;" aria-hidden="true">admin_panel_settings</span>' +
            '</a>' +
          '</div>' +
        '</div>' +
      '</footer>'
    );
  }

  function renderMobileBottomNav(opts, state) {
    var base = getBasePath(opts);
    var mode = (opts && opts.mode) || 'responsive';
    var activeNav = (opts && opts.activeNav) || 'home';
    var cartCount = global.DaraGoState.getCartCount(state);
    var visibilityClass = mode === 'mobile' ? '' : 'd-lg-none';

    var items = [
      { key: 'home', label: 'Home', icon: 'home', href: base + '/index.html' },
      { key: 'categories', label: 'Categories', icon: 'grid_view', href: base + '/categories.html' },
      { key: 'cart', label: 'Cart', icon: 'shopping_cart', href: base + '/cart.html', badge: cartCount },
      { key: 'profile', label: 'Profile', icon: 'person', href: base + '/profile.html' }
    ];

    return (
      '<nav class="dg-mobile-bottom-nav ' + visibilityClass + '" aria-label="Mobile navigation">' +
        items.map(function (item) {
          var isActive = item.key === activeNav;
          var badgeHtml = typeof item.badge === 'number' && item.badge > 0
            ? '<span class="dg-badge-count position-absolute" style="top:4px;right:18%;min-width:16px;height:16px;font-size:10px;" id="dgMobileCartCount">' + item.badge + '</span>'
            : '';
          return (
            '<a href="' + item.href + '" data-dg-nav="' + item.key + '" class="dg-mobile-nav-item' + (isActive ? ' active' : '') + '"' + (isActive ? ' aria-current="page"' : '') + '>' +
              badgeHtml +
              '<span class="material-symbols-outlined' + (isActive ? ' dg-icon-filled' : '') + '" style="font-size:22px;" aria-hidden="true">' + item.icon + '</span>' +
              '<span>' + item.label + '</span>' +
            '</a>'
          );
        }).join('') +
      '</nav>'
    );
  }

  function bindGlobalShellEvents() {
    document.querySelectorAll('[data-dg-nav="cart"]').forEach(function (link) {
      link.addEventListener('click', function (e) {
        if (link.getAttribute('href') === '#cart') {
          e.preventDefault();
          var count = global.DaraGoState.getCartCount();
          global.DaraGoUI.showToast('Cart has ' + count + ' item(s). Shopping Cart & Checkout arrive in Batch 3.');
        }
      });
    });

    document.querySelectorAll('[data-dg-nav="profile"]').forEach(function (link) {
      link.addEventListener('click', function (e) {
        if (link.getAttribute('href') === '#profile') {
          e.preventDefault();
          global.DaraGoUI.showToast('Customer Profile arrives in Batch 4.');
        }
      });
    });

    document.querySelectorAll('[data-dg-search="true"]').forEach(function (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var input = form.querySelector('input[type="search"]');
        var q = input ? input.value.trim() : '';
        var base = form.getAttribute('data-base-path') || '.';
        if (q) {
          global.location.href = base + '/retail-products.html?q=' + encodeURIComponent(q);
        } else {
          global.DaraGoUI.showToast('Enter a product name to search.');
        }
      });
    });

    var roleBtn = document.getElementById('dgRoleAccessTrigger');
    if (roleBtn && roleBtn.getAttribute('href') === '#role-access') {
      roleBtn.addEventListener('click', function (e) {
        e.preventDefault();
        var state = global.DaraGoState.getState();
        global.DaraGoUI.openModal({
          title: 'Prototype Role Switcher',
          subtitle: 'Active Role: ' + state.meta.activeRole + ' • Database not connected',
          bodyHtml:
            '<p class="dg-body-md mb-3">Switch active prototype role in <code>localStorage</code>. Full Role Selection &amp; Login screens arrive in Batches 3, 5, and 7.</p>' +
            '<div class="d-grid gap-2">' +
              '<button type="button" class="dg-btn dg-btn-outline justify-content-between" data-switch-role="Demo User"><span>Demo User (USR-1001)</span><span class="dg-badge dg-badge-primary">Customer</span></button>' +
              '<button type="button" class="dg-btn dg-btn-outline justify-content-between" data-switch-role="Demo Seller"><span>Demo Seller (SEL-2001)</span><span class="dg-badge dg-badge-accent">Seller</span></button>' +
              '<button type="button" class="dg-btn dg-btn-outline justify-content-between" data-switch-role="Admin"><span>Admin (ADM-001)</span><span class="dg-badge dg-badge-success">Admin</span></button>' +
            '</div>',
          cancelText: 'Close'
        });

        document.querySelectorAll('[data-switch-role]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            var nextRole = btn.getAttribute('data-switch-role');
            global.DaraGoState.setActiveRole(nextRole);
            var label = document.getElementById('dgActiveRoleLabel');
            if (label) label.textContent = nextRole;
            global.DaraGoUI.showToast('Active prototype role set to ' + nextRole);
          });
        });
      });
    }
  }

  function mountShell(opts) {
    var state = global.DaraGoState.getState();
    var headerTarget = document.getElementById('dgShellHeader');
    var footerTarget = document.getElementById('dgShellFooter');
    var bottomNavTarget = document.getElementById('dgShellBottomNav');

    if (headerTarget) {
      headerTarget.innerHTML = renderStatusStrip(state) + renderHeader(opts, state);
    }
    if (footerTarget) {
      footerTarget.innerHTML = renderFooter(opts);
    }
    if (bottomNavTarget) {
      bottomNavTarget.innerHTML = renderMobileBottomNav(opts, state);
    }

    bindGlobalShellEvents();
  }

  function updateCartBadges() {
    var count = global.DaraGoState.getCartCount();
    var desktopBadge = document.getElementById('dgHeaderCartCount');
    if (desktopBadge) desktopBadge.textContent = count;
    var mobileBadge = document.getElementById('dgMobileCartCount');
    if (mobileBadge) mobileBadge.textContent = count;
  }

  global.DaraGoLayout = {
    mountShell: mountShell,
    renderSidebar: renderSidebar,
    updateCartBadges: updateCartBadges
  };
})(window);
