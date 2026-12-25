/**
 * DaraGo Prototype — Role Selection & Admin Portal (Batch 7)
 * Handles Admin Login, Admin Dashboard, Seller Management (invitation-based),
 * and Admin-Owned Product CRUD (strictly separate from Seller products).
 */
(function (global) {
  'use strict';

  function esc(val) {
    return global.DaraGoUI.escapeHtml(val);
  }

  function fmt(val) {
    return global.DaraGoUI.formatCurrency(val);
  }

  function fmtDate(iso) {
    if (!iso) return 'Unavailable';
    var d = new Date(iso);
    if (isNaN(d.getTime())) return String(iso);
    return d.toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' });
  }

  function requireAdminAuth() {
    var state = global.DaraGoState.getState();
    if (!state.adminAuth || !state.adminAuth.isLoggedIn || state.meta.activeRole !== 'Admin') {
      global.location.href = 'login.html?denied=1';
      return null;
    }
    return { state: state, adminId: state.adminAuth.adminId || 'ADM-001' };
  }

  function mountAdminShell(activeKey) {
    var headerMount = document.getElementById('dgAdminHeader');
    var sidebarMount = document.getElementById('dgAdminSidebar');
    var footerMount = document.getElementById('dgAdminFooter');

    var navItems = [
      { key: 'dashboard', label: 'Dashboard', icon: 'dashboard', href: 'dashboard.html' },
      { key: 'sellers', label: 'Seller Management', icon: 'group', href: 'sellers.html' },
      { key: 'products', label: 'Admin Products', icon: 'inventory_2', href: 'products.html' },
      { key: 'hero', label: 'Hero & Promotions', icon: 'campaign', href: 'hero-content.html' },
      { key: 'settlements', label: 'Settlements', icon: 'account_balance_wallet', href: 'settlements.html' },
      { key: 'shipments', label: 'Shipments', icon: 'local_shipping', href: 'shipments.html' },
      { key: 'notifications', label: 'Notifications', icon: 'notifications', href: 'notifications.html' }
    ];

    function buildLinks() {
      return navItems.map(function (item) {
        var active = item.key === activeKey;
        var attr = item.batch8 ? ' data-batch8-nav="' + esc(item.label) + '"' : '';
        return (
          '<a href="' + item.href + '" class="dg-sidebar-link' + (active ? ' active' : '') + '"' + attr + (active ? ' aria-current="page"' : '') + '>' +
            '<span class="material-symbols-outlined" style="font-size:20px;" aria-hidden="true">' + item.icon + '</span>' +
            '<span>' + esc(item.label) + '</span>' +
          '</a>'
        );
      }).join('') +
      '<div class="border-top my-2"></div>' +
      '<button type="button" class="dg-sidebar-link text-danger border-0 bg-transparent w-100 text-start" data-admin-logout="true">' +
        '<span class="material-symbols-outlined" style="font-size:20px;" aria-hidden="true">logout</span>' +
        '<span>Logout</span>' +
      '</button>';
    }

    if (headerMount) {
      headerMount.innerHTML =
        '<div class="dg-status-strip">' +
          '<div class="container-xl px-3 px-lg-4 d-flex flex-wrap align-items-center justify-content-between gap-2">' +
            '<div class="d-flex align-items-center gap-2">' +
              '<span class="dg-status-dot" aria-hidden="true"></span>' +
              '<span class="dg-label-sm">DaraGo Admin Portal &bull; Role: Admin (ADM-001)</span>' +
            '</div>' +
            '<span class="font-mono-code" style="color:var(--dg-soft-purple);">Database not connected</span>' +
          '</div>' +
        '</div>' +
        '<header class="dg-header">' +
          '<div class="container-xl px-3 px-lg-4 d-flex align-items-center justify-content-between gap-3" style="height:64px;">' +
            '<div class="d-flex align-items-center gap-2">' +
              '<button type="button" class="dg-btn dg-btn-outline dg-btn-sm d-lg-none" id="adminMobileToggle" aria-expanded="false" aria-controls="adminMobileMenu" aria-label="Toggle admin menu">' +
                '<span class="material-symbols-outlined" style="font-size:20px;">menu</span>' +
              '</button>' +
              '<a href="dashboard.html" class="d-inline-flex align-items-center" aria-label="DaraGo Admin Dashboard">' +
                '<img src="../darago-logo.svg" alt="DaraGo — Shop Smart. Grow Bigger." class="dg-logo-img">' +
              '</a>' +
            '</div>' +
            '<div class="d-flex align-items-center gap-2">' +
              '<span class="dg-badge dg-badge-success">Admin</span>' +
              '<a href="../role-selection.html" class="dg-btn dg-btn-outline dg-btn-sm d-none d-sm-inline-flex">Role Selection</a>' +
            '</div>' +
          '</div>' +
          '<nav id="adminMobileMenu" class="d-none d-lg-none border-top p-3 bg-light" aria-label="Mobile admin navigation">' +
            '<div class="d-flex flex-column gap-1">' + buildLinks() + '</div>' +
          '</nav>' +
        '</header>';
    }

    if (sidebarMount) {
      sidebarMount.innerHTML = buildLinks();
    }

    if (footerMount) {
      footerMount.innerHTML =
        '<footer class="dg-footer">' +
          '<div class="container-xl px-3 px-lg-4 py-4 d-flex flex-wrap align-items-center justify-content-between gap-3">' +
            '<img src="../darago-logo.svg" alt="DaraGo — Shop Smart. Grow Bigger." class="dg-logo-img">' +
            '<span class="dg-body-sm" style="color:var(--dg-light-lavender);">DaraGo Admin Portal &bull; Database not connected</span>' +
            '<a href="../index.html" class="dg-footer-link">Customer Storefront</a>' +
          '</div>' +
        '</footer>';
    }

    var toggleBtn = document.getElementById('adminMobileToggle');
    var mobileMenu = document.getElementById('adminMobileMenu');
    if (toggleBtn && mobileMenu) {
      toggleBtn.addEventListener('click', function () {
        var hidden = mobileMenu.classList.toggle('d-none');
        toggleBtn.setAttribute('aria-expanded', String(!hidden));
      });
    }

    document.querySelectorAll('[data-batch8-nav]').forEach(function (link) {
      link.addEventListener('click', function (e) {
        e.preventDefault();
        global.DaraGoUI.showToast(link.getAttribute('data-batch8-nav') + ' will be implemented in Batch 8.');
      });
    });

    document.querySelectorAll('[data-admin-logout]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        global.DaraGoState.logoutAdmin();
        global.location.href = '../role-selection.html';
      });
    });
  }

  /* ------------------------------------------------------------------------
     1. ADMIN LOGIN
     ------------------------------------------------------------------------ */
  function initAdminLogin() {
    var params = new URLSearchParams(global.location.search);
    var form = document.getElementById('adminLoginForm');
    var userEl = document.getElementById('adminUsername');
    var pwEl = document.getElementById('adminPassword');
    var toggleBtn = document.getElementById('toggleAdminPw');
    var toggleIcon = document.getElementById('toggleAdminPwIcon');
    var errEl = document.getElementById('adminLoginError');

    if (params.get('denied') === '1' && errEl) {
      errEl.textContent = 'Admin authentication required. Demo User and Demo Seller accounts cannot access Admin pages.';
      errEl.classList.remove('d-none');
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
      if (errEl) errEl.classList.add('d-none');

      var res = global.DaraGoState.loginAdmin(userEl.value, pwEl.value);
      if (!res.ok) {
        if (errEl) {
          errEl.textContent = res.message;
          errEl.classList.remove('d-none');
        }
        return;
      }
      global.location.href = 'dashboard.html';
    });
  }

  /* ------------------------------------------------------------------------
     2. ADMIN DASHBOARD
     ------------------------------------------------------------------------ */
  function renderAdminChartBox(mountId, icon, title, emptyMsg, hasRecords, contentHtml) {
    var el = document.getElementById(mountId);
    if (!el) return;
    if (!hasRecords) {
      el.innerHTML =
        '<div class="dg-chart-placeholder">' +
          '<span class="material-symbols-outlined" style="font-size:32px;color:var(--dg-primary);" aria-hidden="true">' + icon + '</span>' +
          '<span class="dg-title-md">' + esc(title) + '</span>' +
          '<span class="dg-body-sm text-secondary">' + esc(emptyMsg) + '</span>' +
        '</div>';
      return;
    }
    el.innerHTML = contentHtml;
  }

  function initAdminDashboard() {
    if (!requireAdminAuth()) return;
    mountAdminShell('dashboard');

    var m = global.DaraGoState.getAdminDashboardMetrics();
    document.getElementById('admUsersCount').textContent = m.registeredUsers;
    document.getElementById('admSellersCount').textContent = m.approvedSellers;
    document.getElementById('admProductsCount').textContent = m.publishedAdminProducts;
    document.getElementById('admPromosCount').textContent = m.activePromotions;
    document.getElementById('admInvitesCount').textContent = m.pendingInvitations;
    document.getElementById('admSettlementsCount').textContent = m.pendingSettlements;

    var currentDays = 30;
    var rangeBtns = document.querySelectorAll('[data-adm-range-days]');

    function renderAnalytics() {
      var a = global.DaraGoState.getAdminProductAnalytics(currentDays);
      var setTxt = function (id, val) {
        var node = document.getElementById(id);
        if (node) node.textContent = val;
      };
      setTxt('admTotalSales', a.totalSales);
      setTxt('admTotalRevenue', fmt(a.totalRevenue));
      setTxt('admTotalOrders', a.totalOrders);
      setTxt('admRetailOrders', a.retailOrders);
      setTxt('admRetailRevenue', fmt(a.retailRevenue));
      setTxt('admWholesaleOrders', a.wholesaleOrders);
      setTxt('admWholesaleRevenue', fmt(a.wholesaleRevenue));

      var totalRev = a.retailRevenue + a.wholesaleRevenue;
      var retailPct = totalRev > 0 ? Math.round((a.retailRevenue / totalRev) * 100) : 0;
      var wholesalePct = totalRev > 0 ? 100 - retailPct : 0;
      var circ = 2 * Math.PI * 36;
      var retailDash = (retailPct / 100) * circ;
      var wholesaleDash = circ - retailDash;

      renderAdminChartBox(
        'admChartDonutBox',
        'donut_large',
        'Retail vs Wholesale Revenue',
        'No Admin product sales recorded in this date range.',
        a.hasRecords,
        '<div class="d-flex flex-wrap align-items-center gap-4">' +
          '<svg width="96" height="96" viewBox="0 0 96 96" aria-label="Retail vs Wholesale revenue donut chart">' +
            '<circle cx="48" cy="48" r="36" fill="none" stroke="var(--dg-outline)" stroke-width="14"></circle>' +
            '<circle cx="48" cy="48" r="36" fill="none" stroke="var(--dg-primary)" stroke-width="14" stroke-dasharray="' + retailDash.toFixed(2) + ' ' + circ.toFixed(2) + '" transform="rotate(-90 48 48)"></circle>' +
            '<circle cx="48" cy="48" r="36" fill="none" stroke="var(--dg-gold)" stroke-width="14" stroke-dasharray="' + wholesaleDash.toFixed(2) + ' ' + circ.toFixed(2) + '" stroke-dashoffset="-' + retailDash.toFixed(2) + '" transform="rotate(-90 48 48)"></circle>' +
          '</svg>' +
          '<div class="flex-grow-1 d-flex flex-column gap-2">' +
            '<div class="d-flex justify-content-between dg-body-sm"><span>Retail (' + retailPct + '%)</span><span class="tabular-nums fw-semibold">' + fmt(a.retailRevenue) + '</span></div>' +
            '<div class="dg-bar-track"><div class="dg-bar-fill-primary" style="width:' + retailPct + '%;"></div></div>' +
            '<div class="d-flex justify-content-between dg-body-sm mt-1"><span>Wholesale (' + wholesalePct + '%)</span><span class="tabular-nums fw-semibold">' + fmt(a.wholesaleRevenue) + '</span></div>' +
            '<div class="dg-bar-track"><div class="dg-bar-fill-accent" style="width:' + wholesalePct + '%;"></div></div>' +
          '</div>' +
        '</div>'
      );

      var maxOrders = Math.max(1, a.retailOrders, a.wholesaleOrders);
      var rBarPct = Math.round((a.retailOrders / maxOrders) * 100);
      var wBarPct = Math.round((a.wholesaleOrders / maxOrders) * 100);
      renderAdminChartBox(
        'admChartBarBox',
        'bar_chart',
        'Retail vs Wholesale Comparison',
        'No Admin product orders recorded in this date range.',
        a.hasRecords,
        '<div class="d-flex flex-column gap-3">' +
          '<div>' +
            '<div class="d-flex justify-content-between dg-body-sm mb-1"><span>Retail Orders</span><strong class="tabular-nums">' + a.retailOrders + '</strong></div>' +
            '<div class="dg-bar-track"><div class="dg-bar-fill-primary" style="width:' + rBarPct + '%;"></div></div>' +
          '</div>' +
          '<div>' +
            '<div class="d-flex justify-content-between dg-body-sm mb-1"><span>Wholesale Orders</span><strong class="tabular-nums">' + a.wholesaleOrders + '</strong></div>' +
            '<div class="dg-bar-track"><div class="dg-bar-fill-accent" style="width:' + wBarPct + '%;"></div></div>' +
          '</div>' +
        '</div>'
      );

      var pts = a.trendPoints || [];
      var maxRev = pts.reduce(function (mx, pt) { return Math.max(mx, pt.revenue); }, 1);
      var polyPoints = pts.length === 1
        ? '12,' + (64 - Math.round((pts[0].revenue / maxRev) * 48)) + ' 268,' + (64 - Math.round((pts[0].revenue / maxRev) * 48))
        : pts.map(function (pt, idx) {
            var x = pts.length > 1 ? 12 + Math.round((idx / (pts.length - 1)) * 256) : 140;
            var y = 64 - Math.round((pt.revenue / maxRev) * 48);
            return x + ',' + y;
          }).join(' ');
      renderAdminChartBox(
        'admChartLineBox',
        'show_chart',
        'Revenue Trend',
        'No Admin product revenue trend in this date range.',
        a.hasRecords,
        '<div class="d-flex flex-column gap-2">' +
          '<svg width="100%" height="80" viewBox="0 0 280 80" preserveAspectRatio="none" aria-label="Admin product revenue trend line chart">' +
            '<line x1="12" y1="68" x2="268" y2="68" stroke="var(--dg-outline)" stroke-width="1"></line>' +
            '<polyline fill="none" stroke="var(--dg-primary)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" points="' + polyPoints + '"></polyline>' +
          '</svg>' +
          '<div class="dg-body-md">Derived revenue in the last ' + currentDays + ' days: <strong class="tabular-nums">' + fmt(a.totalRevenue) + '</strong> across ' + a.totalOrders + ' order(s).</div>' +
        '</div>'
      );

      var topEl = document.getElementById('admBestSellingList');
      if (topEl) {
        if (!a.topProducts.length) {
          topEl.innerHTML = global.DaraGoUI.renderEmptyState({
            icon: 'leaderboard',
            title: 'No Admin product sales yet',
            message: 'Best-selling Admin-published products will rank here once orders are placed.'
          });
        } else {
          topEl.innerHTML = a.topProducts.slice(0, 5).map(function (p, i) {
            var badgeCls = p.productType === 'Wholesale' ? 'dg-badge-accent' : 'dg-badge-primary';
            return (
              '<div class="dg-card-soft px-3 py-2 d-flex flex-wrap align-items-center justify-content-between gap-2">' +
                '<div class="d-flex align-items-center gap-2">' +
                  '<span class="dg-body-md fw-semibold">#' + (i + 1) + ' ' + esc(p.title) + '</span>' +
                  '<span class="dg-badge ' + badgeCls + '">' + esc(p.productType) + '</span>' +
                '</div>' +
                '<span class="font-mono-code tabular-nums">' + p.unitsSold + ' sold &bull; ' + fmt(p.revenue) + '</span>' +
              '</div>'
            );
          }).join('');
        }
      }
    }

    rangeBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        rangeBtns.forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        currentDays = Number(btn.getAttribute('data-adm-range-days')) || 30;
        renderAnalytics();
      });
    });

    renderAnalytics();
  }

  /* ------------------------------------------------------------------------
     3. SELLER MANAGEMENT
     ------------------------------------------------------------------------ */
  function initSellerManagement() {
    if (!requireAdminAuth()) return;
    mountAdminShell('sellers');

    var inviteForm = document.getElementById('sendSellerInviteForm');
    var usernameEl = document.getElementById('inviteUsername');
    var mobEl = document.getElementById('inviteMobile');
    var errEl = document.getElementById('inviteFormError');
    var okEl = document.getElementById('inviteFormSuccess');
    var invListEl = document.getElementById('adminInvitationsList');
    var selListEl = document.getElementById('adminSellersList');

    function render() {
      var state = global.DaraGoState.getState();
      var invitations = state.sellerInvitations || [];
      var sellers = state.sellers || [];

      if (invListEl) {
        if (!invitations.length) {
          invListEl.innerHTML = global.DaraGoUI.renderEmptyState({
            icon: 'mail',
            title: 'No seller invitations',
            message: 'Enter an existing customer username and matching registered mobile number to send an invitation.'
          });
        } else {
          invListEl.innerHTML = invitations.map(function (inv) {
            var u = (state.users || []).find(function (x) { return x.userId === inv.userId; });
            var uname = inv.username || (u ? u.username : 'unknown');
            var badgeCls = inv.status === 'Accepted'
              ? 'dg-badge-success'
              : (inv.status === 'Rejected' ? 'dg-badge-error' : 'dg-badge-accent');
            var statusText = inv.status === 'Accepted' ? 'Accepted / Seller Active' : inv.status;
            return (
              '<article class="dg-card p-3 d-flex flex-wrap align-items-center justify-content-between gap-2">' +
                '<div>' +
                  '<div class="d-flex align-items-center gap-2">' +
                    '<span class="font-mono-code fw-semibold">@' + esc(uname) + '</span>' +
                    '<span class="dg-badge ' + badgeCls + '">' + esc(statusText) + '</span>' +
                  '</div>' +
                  '<div class="dg-body-sm text-secondary">Invitation: <span class="font-mono-code">' + esc(inv.invitationId) + '</span> &bull; Mobile: ' + esc(inv.mobile) + ' &bull; ' + fmtDate(inv.createdAt) + '</div>' +
                  '<div class="dg-body-sm text-secondary">Google Apps Script email: Not connected</div>' +
                '</div>' +
              '</article>'
            );
          }).join('');
        }
      }

      if (selListEl) {
        if (!sellers.length) {
          selListEl.innerHTML = global.DaraGoUI.renderEmptyState({
            icon: 'storefront',
            title: 'No active or inactive sellers',
            message: 'Sellers appear here after an invited Demo User accepts their Seller Invitation.'
          });
        } else {
          selListEl.innerHTML = sellers.map(function (sel) {
            var isActive = sel.status === 'Active';
            var u = (state.users || []).find(function (x) { return x.userId === sel.userId; });
            var uname = sel.username || (u ? u.username : 'seller');
            return (
              '<article class="dg-card p-3 d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">' +
                '<div>' +
                  '<div class="d-flex flex-wrap align-items-center gap-2">' +
                    '<span class="font-mono-code fw-semibold">@' + esc(uname) + '</span>' +
                    '<span class="dg-badge ' + (isActive ? 'dg-badge-success' : 'dg-badge-warning') + '">' + esc(sel.status) + '</span>' +
                  '</div>' +
                  '<div class="dg-body-md fw-semibold">' + esc(sel.storeLabel || 'Demo Seller') + '</div>' +
                  '<div class="dg-body-sm text-secondary">Name: ' + esc(u ? u.fullName : 'Demo Seller') + ' &bull; Mobile: ' + esc(u ? u.mobile : 'Unavailable') + '</div>' +
                '</div>' +
                '<div class="d-flex flex-wrap gap-2">' +
                  '<button type="button" class="dg-btn dg-btn-outline dg-btn-sm" data-sel-info="' + esc(sel.sellerId) + '">View Info</button>' +
                  '<button type="button" class="dg-btn dg-btn-secondary dg-btn-sm" data-sel-toggle="' + esc(sel.sellerId) + '" data-next-status="' + (isActive ? 'Inactive' : 'Active') + '">' + (isActive ? 'Deactivate' : 'Activate') + '</button>' +
                  '<button type="button" class="dg-btn dg-btn-outline dg-btn-sm text-danger" data-sel-remove="' + esc(sel.sellerId) + '">Remove Access</button>' +
                '</div>' +
              '</article>'
            );
          }).join('');

          selListEl.querySelectorAll('[data-sel-info]').forEach(function (btn) {
            btn.addEventListener('click', function () {
              var sid = btn.getAttribute('data-sel-info');
              var st = global.DaraGoState.getState();
              var sel = st.sellers.find(function (x) { return x.sellerId === sid; });
              var usr = sel ? st.users.find(function (u) { return u.userId === sel.userId; }) : null;
              if (!sel) return;
              var uname = sel.username || (usr ? usr.username : 'seller');
              global.DaraGoUI.openModal({
                title: 'Seller Account Info (@' + uname + ')',
                subtitle: 'Public account metadata only — private seller analytics are restricted',
                bodyHtml:
                  '<div class="d-flex flex-column gap-2 dg-body-md">' +
                    '<div><strong>Username:</strong> <code>@' + esc(uname) + '</code></div>' +
                    '<div><strong>Full Name:</strong> ' + esc(usr ? usr.fullName : 'Unavailable') + '</div>' +
                    '<div><strong>Store Label:</strong> ' + esc(sel.storeLabel || 'Demo Seller') + '</div>' +
                    '<div><strong>Status:</strong> ' + esc(sel.status) + '</div>' +
                    '<div><strong>Registered Mobile:</strong> ' + esc(usr ? usr.mobile : 'Unavailable') + '</div>' +
                  '</div>',
                cancelText: 'Close'
              });
            });
          });

          selListEl.querySelectorAll('[data-sel-toggle]').forEach(function (btn) {
            btn.addEventListener('click', function () {
              var sid = btn.getAttribute('data-sel-toggle');
              var nextStatus = btn.getAttribute('data-next-status');
              var uname = global.DaraGoState.getSellerUsernameBySellerId(null, sid) || 'seller';
              global.DaraGoState.setSellerAccountStatus(sid, nextStatus);
              render();
              global.DaraGoUI.showToast('Seller @' + uname + ' set to ' + nextStatus + '.');
            });
          });

          selListEl.querySelectorAll('[data-sel-remove]').forEach(function (btn) {
            btn.addEventListener('click', function () {
              var sid = btn.getAttribute('data-sel-remove');
              var uname = global.DaraGoState.getSellerUsernameBySellerId(null, sid) || 'seller';
              global.DaraGoUI.openModal({
                title: 'Remove Seller Access',
                subtitle: 'Revokes Demo Seller role for @' + uname,
                bodyHtml: '<p class="dg-body-md mb-0">Remove Seller access for <strong>@' + esc(uname) + '</strong>? The underlying Demo User account will remain intact.</p>',
                confirmText: 'Remove Access',
                cancelText: 'Cancel',
                onConfirm: function (modal) {
                  global.DaraGoState.removeSellerAccess(sid);
                  modal.hide();
                  render();
                  global.DaraGoUI.showToast('Seller access removed for @' + uname + '.');
                }
              });
            });
          });
        }
      }
    }

    if (inviteForm) {
      inviteForm.addEventListener('submit', function (e) {
        e.preventDefault();
        if (errEl) errEl.classList.add('d-none');
        if (okEl) okEl.classList.add('d-none');

        var res = global.DaraGoState.sendSellerInvitation(usernameEl.value, mobEl.value);
        if (!res.ok) {
          if (errEl) {
            errEl.textContent = res.message;
            errEl.classList.remove('d-none');
          }
          return;
        }
        inviteForm.reset();
        if (okEl) {
          okEl.textContent = 'Invitation ' + res.invitation.invitationId + ' created and in-app notification sent. Google Apps Script email is not connected.';
          okEl.classList.remove('d-none');
        }
        render();
      });
    }

    render();
  }

  /* ------------------------------------------------------------------------
     4. ADMIN PRODUCTS
     ------------------------------------------------------------------------ */
  function initAdminProducts() {
    if (!requireAdminAuth()) return;
    mountAdminShell('products');

    var listEl = document.getElementById('adminProductsList');
    var searchInput = document.getElementById('adminProdSearch');
    var filterBtns = document.querySelectorAll('[data-admin-prod-filter]');
    var activeFilter = 'all';

    function render() {
      var q = searchInput ? searchInput.value.trim().toLowerCase() : '';
      var products = global.DaraGoState.getAdminProducts().filter(function (p) {
        var pType = p.productType || p.catalogType || 'Retail';
        var isPub = p.published !== false;
        if (activeFilter === 'Retail' && pType !== 'Retail') return false;
        if (activeFilter === 'Wholesale' && pType !== 'Wholesale') return false;
        if (activeFilter === 'Published' && !isPub) return false;
        if (activeFilter === 'Unpublished' && isPub) return false;
        if (q) {
          var hay = (p.title + ' ' + p.sku + ' ' + p.category).toLowerCase();
          if (hay.indexOf(q) === -1) return false;
        }
        return true;
      });

      if (!listEl) return;
      if (!products.length) {
        listEl.innerHTML = global.DaraGoUI.renderEmptyState({
          icon: 'inventory_2',
          title: 'No matching Admin products',
          message: 'Admin manages Admin-owned products only. Seller-owned products remain separate.',
          actionLabel: 'Add Admin Product'
        });
        var b = listEl.querySelector('[data-empty-action="true"]');
        if (b) b.addEventListener('click', function () { global.location.href = 'add-product.html'; });
        return;
      }

      listEl.innerHTML = products.map(function (p) {
        var pType = p.productType || p.catalogType || 'Retail';
        var isPub = p.published !== false;
        return (
          '<article class="dg-card p-3 d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">' +
            '<div class="d-flex align-items-start gap-3">' +
              '<div class="dg-img-placeholder rounded border flex-shrink-0" style="width:64px;height:64px;">' +
                '<span class="material-symbols-outlined" style="font-size:22px;color:var(--dg-primary);">image_not_supported</span>' +
              '</div>' +
              '<div class="d-flex flex-column gap-1">' +
                '<div class="d-flex flex-wrap gap-1">' +
                  '<span class="dg-badge ' + (pType === 'Wholesale' ? 'dg-badge-accent' : 'dg-badge-primary') + '">' + esc(pType) + '</span>' +
                  '<span class="dg-badge ' + (isPub ? 'dg-badge-success' : 'dg-badge-warning') + '">' + (isPub ? 'Published' : 'Unpublished') + '</span>' +
                  '<span class="font-mono-code text-secondary">' + esc(p.sku) + '</span>' +
                '</div>' +
                '<h2 class="dg-title-md mb-0">' + esc(p.title) + '</h2>' +
                '<div class="dg-body-sm text-secondary tabular-nums">' + fmt(p.price) + ' &bull; Stock: ' + (p.stock || 0) + ' &bull; Owner: Admin</div>' +
              '</div>' +
            '</div>' +
            '<div class="d-flex flex-wrap gap-2">' +
              '<button type="button" class="dg-btn dg-btn-outline dg-btn-sm" data-adm-pub="' + esc(p.productId) + '">' + (isPub ? 'Unpublish' : 'Publish') + '</button>' +
              '<a href="edit-product.html?id=' + encodeURIComponent(p.productId) + '" class="dg-btn dg-btn-secondary dg-btn-sm">Edit</a>' +
              '<button type="button" class="dg-btn dg-btn-outline dg-btn-sm text-danger" data-adm-del="' + esc(p.productId) + '">Delete</button>' +
            '</div>' +
          '</article>'
        );
      }).join('');

      listEl.querySelectorAll('[data-adm-pub]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          global.DaraGoState.toggleAdminPublish(btn.getAttribute('data-adm-pub'));
          render();
          global.DaraGoUI.showToast('Admin product publication status updated.');
        });
      });

      listEl.querySelectorAll('[data-adm-del]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var pid = btn.getAttribute('data-adm-del');
          global.DaraGoUI.openModal({
            title: 'Delete Admin Product',
            subtitle: 'Confirm deletion from Admin catalog',
            bodyHtml: '<p class="dg-body-md mb-0">Delete product <code>' + esc(pid) + '</code> from Admin catalog?</p>',
            confirmText: 'Delete',
            cancelText: 'Cancel',
            onConfirm: function (modal) {
              global.DaraGoState.deleteAdminProduct(pid);
              modal.hide();
              render();
              global.DaraGoUI.showToast('Admin product deleted.');
            }
          });
        });
      });
    }

    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeFilter = btn.getAttribute('data-admin-prod-filter') || 'all';
        filterBtns.forEach(function (b) { b.classList.toggle('active', b === btn); });
        render();
      });
    });

    if (searchInput) searchInput.addEventListener('input', render);
    render();
  }

  /* ------------------------------------------------------------------------
     5 & 6. ADD ADMIN PRODUCT / EDIT ADMIN PRODUCT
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

  function initAddAdminProduct() {
    if (!requireAdminAuth()) return;
    mountAdminShell('products');

    var form = document.getElementById('addAdminProductForm');
    var errEl = document.getElementById('admProdError');
    bindImagePreview(document.getElementById('admProdImage'), document.getElementById('admProdPreview'));

    if (!form) return;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (errEl) errEl.classList.add('d-none');
      var selectedType = form.querySelector('input[name="productType"]:checked');
      var res = global.DaraGoState.addAdminProduct({
        productType: selectedType ? selectedType.value : '',
        title: document.getElementById('admProdName').value,
        imageUrl: document.getElementById('admProdImage').value,
        description: document.getElementById('admProdDesc').value,
        price: document.getElementById('admProdPrice').value,
        category: document.getElementById('admProdCategory').value,
        stock: document.getElementById('admProdStock').value,
        published: document.getElementById('admProdPublished').checked
      });
      if (!res.ok) {
        if (errEl) {
          errEl.textContent = res.message;
          errEl.classList.remove('d-none');
        }
        return;
      }
      global.location.href = 'products.html';
    });
  }

  function initEditAdminProduct() {
    if (!requireAdminAuth()) return;
    mountAdminShell('products');

    var params = new URLSearchParams(global.location.search);
    var pid = params.get('id');
    var state = global.DaraGoState.getState();
    var product = state.products.find(function (p) { return p.productId === pid; });
    var form = document.getElementById('editAdminProductForm');
    var deniedEl = document.getElementById('admEditDenied');
    var errEl = document.getElementById('admProdError');

    if (!product || product.ownerType !== 'Admin') {
      if (form) form.classList.add('d-none');
      if (deniedEl) deniedEl.classList.remove('d-none');
      return;
    }

    var pType = product.productType || product.catalogType || 'Retail';
    var radio = form.querySelector('input[name="productType"][value="' + pType + '"]');
    if (radio) radio.checked = true;

    document.getElementById('admProdName').value = product.title || '';
    document.getElementById('admProdImage').value = product.imageUrl || '';
    document.getElementById('admProdDesc').value = product.description || '';
    document.getElementById('admProdPrice').value = Number(product.price) || 0;
    document.getElementById('admProdCategory').value = product.category || 'Category A';
    document.getElementById('admProdStock').value = Number(product.stock) || 0;
    document.getElementById('admProdPublished').checked = product.published !== false;

    bindImagePreview(document.getElementById('admProdImage'), document.getElementById('admProdPreview'));

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (errEl) errEl.classList.add('d-none');
      var selectedType = form.querySelector('input[name="productType"]:checked');
      var res = global.DaraGoState.updateAdminProduct(product.productId, {
        productType: selectedType ? selectedType.value : '',
        title: document.getElementById('admProdName').value,
        imageUrl: document.getElementById('admProdImage').value,
        description: document.getElementById('admProdDesc').value,
        price: document.getElementById('admProdPrice').value,
        category: document.getElementById('admProdCategory').value,
        stock: document.getElementById('admProdStock').value,
        published: document.getElementById('admProdPublished').checked
      });
      if (!res.ok) {
        if (errEl) {
          errEl.textContent = res.message;
          errEl.classList.remove('d-none');
        }
        return;
      }
      global.location.href = 'products.html';
    });
  }

  global.DaraGoAdmin = {
    requireAdminAuth: requireAdminAuth,
    mountAdminShell: mountAdminShell,
    initAdminLogin: initAdminLogin,
    initAdminDashboard: initAdminDashboard,
    initSellerManagement: initSellerManagement,
    initAdminProducts: initAdminProducts,
    initAddAdminProduct: initAddAdminProduct,
    initEditAdminProduct: initEditAdminProduct
  };
})(window);
