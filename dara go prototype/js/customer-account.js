/**
 * DaraGo Prototype — Customer Account & Post-Purchase (Batch 4)
 * Handles Customer Profile, My Orders, Order Details & Tracking,
 * Wishlist, Saved Addresses, Payment Methods, Notifications, and
 * Seller Promotion Invitation acceptance/rejection.
 */
(function (global) {
  'use strict';

  function esc(val) {
    return global.DaraGoUI.escapeHtml(val);
  }

  function fmt(val) {
    return global.DaraGoUI.formatCurrency(val);
  }

  function formatDate(iso) {
    if (!iso) return 'Not available';
    var d = new Date(iso);
    if (isNaN(d.getTime())) return String(iso);
    return d.toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' });
  }

  function requireCustomerAuth() {
    var state = global.DaraGoState.getState();
    if (!state.customerAuth || !state.customerAuth.isLoggedIn || !state.customerAuth.userId) {
      var page = global.location.pathname.split('/').pop() || 'profile.html';
      global.location.href = 'login.html?redirect=' + encodeURIComponent(page + global.location.search);
      return null;
    }
    var user = state.users.find(function (u) { return u.userId === state.customerAuth.userId; });
    if (!user) {
      global.location.href = 'login.html';
      return null;
    }
    return { state: state, user: user };
  }

  /* ------------------------------------------------------------------------
     1. CUSTOMER PROFILE
     ------------------------------------------------------------------------ */
  function initProfile() {
    var ctx = requireCustomerAuth();
    if (!ctx) return;

    var state = ctx.state;
    var user = ctx.user;

    var userOrders = (state.orders || []).filter(function (o) { return o.userId === user.userId; });
    var wishlist = global.DaraGoState.getCustomerWishlist(user.userId, state);
    var addresses = global.DaraGoState.getCustomerAddresses(user.userId, state);
    var notifications = global.DaraGoState.getCustomerNotifications(user.userId, state);
    var unreadCount = notifications.filter(function (n) { return !n.read; }).length;

    var usernameEl = document.getElementById('profileUsername');
    var nameEl = document.getElementById('profileFullName');
    var nameInfoEl = document.getElementById('profileFullNameInfo');
    var emailEl = document.getElementById('profileEmail');
    var phoneEl = document.getElementById('profilePhone');
    var roleBadgeEl = document.getElementById('profileRoleBadge');
    var pwUpdatedEl = document.getElementById('profilePwUpdated');

    if (usernameEl) usernameEl.textContent = user.username ? '@' + user.username : 'Not configured';
    if (nameEl) nameEl.textContent = user.fullName || 'Demo User';
    if (nameInfoEl) nameInfoEl.textContent = user.fullName || 'Demo User';
    if (emailEl) emailEl.textContent = user.email || 'Not configured';
    if (phoneEl) phoneEl.textContent = user.mobile || 'Not configured';
    if (roleBadgeEl) {
      roleBadgeEl.textContent = user.sellerStatus === 'Active' ? 'Demo Seller (Active)' : 'Demo User';
    }
    if (pwUpdatedEl) {
      pwUpdatedEl.textContent = user.passwordLastUpdated
        ? 'Last updated: ' + formatDate(user.passwordLastUpdated)
        : 'Last updated: Not updated in this session';
    }

    var ordersCountEl = document.getElementById('countOrders');
    var wishlistCountEl = document.getElementById('countWishlist');
    var addrCountEl = document.getElementById('countAddresses');
    var notifCountEl = document.getElementById('countNotifications');

    if (ordersCountEl) ordersCountEl.textContent = userOrders.length + ' order(s)';
    if (wishlistCountEl) wishlistCountEl.textContent = wishlist.length + ' item(s)';
    if (addrCountEl) addrCountEl.textContent = addresses.length + ' saved';
    if (notifCountEl) notifCountEl.textContent = unreadCount + ' unread';

    var editUsernameBtn = document.getElementById('editUsernameBtn');
    if (editUsernameBtn) {
      editUsernameBtn.addEventListener('click', function () {
        global.DaraGoUI.openModal({
          title: 'Update Username (Demo)',
          subtitle: 'Must be unique across demo accounts • Stored in localStorage',
          bodyHtml:
            '<form id="modalEditUsernameForm" class="d-flex flex-column gap-3">' +
              '<div><label class="dg-label-md d-block mb-1" for="newUsernameInput">Username</label>' +
              '<input id="newUsernameInput" type="text" class="form-control dg-input font-mono-code" value="' + esc(user.username || '') + '" required></div>' +
              '<div id="modalUsernameErr" class="d-none dg-badge dg-badge-error py-2 px-3 rounded-3"></div>' +
            '</form>',
          confirmText: 'Save Username',
          cancelText: 'Cancel',
          onConfirm: function (modal) {
            var val = document.getElementById('newUsernameInput').value;
            var err = document.getElementById('modalUsernameErr');
            var res = global.DaraGoState.updateCustomerUsername(user.userId, val);
            if (!res.ok) {
              err.textContent = res.message;
              err.classList.remove('d-none');
              return;
            }
            modal.hide();
            global.DaraGoUI.showToast('Username updated to @' + res.user.username + '.');
            initProfile();
          }
        });
      });
    }

    var changePwBtn = document.getElementById('changePasswordBtn');
    if (changePwBtn) {
      changePwBtn.addEventListener('click', function () {
        global.DaraGoUI.openModal({
          title: 'Change Password (Demo)',
          subtitle: 'Updates password in localStorage only • Database not connected',
          bodyHtml:
            '<form id="modalChangePwForm" class="d-flex flex-column gap-3">' +
              '<div><label class="dg-label-md d-block mb-1" for="curPwInput">Current Password</label><input id="curPwInput" type="password" class="form-control dg-input" required></div>' +
              '<div><label class="dg-label-md d-block mb-1" for="newPwInput">New Password</label><input id="newPwInput" type="password" class="form-control dg-input" minlength="6" required></div>' +
              '<div><label class="dg-label-md d-block mb-1" for="confPwInput">Confirm New Password</label><input id="confPwInput" type="password" class="form-control dg-input" minlength="6" required></div>' +
              '<div id="modalPwErr" class="d-none dg-badge dg-badge-error py-2 px-3 rounded-3"></div>' +
            '</form>',
          confirmText: 'Update Password',
          cancelText: 'Cancel',
          onConfirm: function (modal) {
            var cur = document.getElementById('curPwInput').value;
            var next = document.getElementById('newPwInput').value;
            var conf = document.getElementById('confPwInput').value;
            var err = document.getElementById('modalPwErr');

            if (cur !== user.password) {
              err.textContent = 'Current password is incorrect.';
              err.classList.remove('d-none');
              return;
            }
            if (!next || next.length < 6 || next !== conf) {
              err.textContent = 'New passwords must match and be at least 6 characters.';
              err.classList.remove('d-none');
              return;
            }

            var s = global.DaraGoState.getState();
            var target = s.users.find(function (u) { return u.userId === user.userId; });
            if (target) {
              target.password = next;
              target.passwordLastUpdated = new Date().toISOString();
              global.DaraGoState.saveState(s);
            }
            modal.hide();
            global.DaraGoUI.showToast('Password updated in localStorage.');
            initProfile();
          }
        });
      });
    }

    var logoutBtn = document.getElementById('customerLogoutBtn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', function () {
        var s = global.DaraGoState.getState();
        s.customerAuth = { isLoggedIn: false, userId: null, email: null, fullName: null };
        s.meta.activeRole = 'Demo User';
        global.DaraGoState.saveState(s);
        global.location.href = 'login.html';
      });
    }
  }

  /* ------------------------------------------------------------------------
     2. MY ORDERS
     ------------------------------------------------------------------------ */
  function initMyOrders() {
    var ctx = requireCustomerAuth();
    if (!ctx) return;

    var listEl = document.getElementById('myOrdersList');
    var filterBtns = document.querySelectorAll('[data-order-filter]');
    var activeFilter = 'All';

    function getOrderTypes(order) {
      var types = (order.items || []).map(function (i) { return i.productType || i.catalogType || 'Retail'; });
      return types.filter(function (v, idx, arr) { return arr.indexOf(v) === idx; });
    }

    function render() {
      var state = global.DaraGoState.getState();
      var orders = (state.orders || []).filter(function (o) {
        if (o.userId !== ctx.user.userId) return false;
        if (activeFilter === 'All') return true;
        return getOrderTypes(o).indexOf(activeFilter) !== -1;
      });

      if (!listEl) return;
      if (!orders.length) {
        listEl.innerHTML = global.DaraGoUI.renderEmptyState({
          icon: 'receipt_long',
          title: 'No orders found',
          message: 'Orders placed with your account will appear here. You can also preview illustrative tracking scenarios.',
          actionLabel: 'Preview Illustrative Tracking'
        });
        var btn = listEl.querySelector('[data-empty-action="true"]');
        if (btn) {
          btn.addEventListener('click', function () {
            global.location.href = 'order-details.html?scenario=1';
          });
        }
        return;
      }

      listEl.innerHTML = orders.map(function (o) {
        var totalQty = (o.items || []).reduce(function (s, i) { return s + (Number(i.quantity) || 0); }, 0);
        var typesLabel = getOrderTypes(o).join(' / ') || 'Retail';
        var itemNames = (o.items || []).map(function (i) { return i.title + ' (×' + i.quantity + ')'; }).join(', ') || 'Demo item';

        return (
          '<article class="dg-card p-3 p-lg-4 d-flex flex-column gap-3">' +
            '<div class="d-flex flex-wrap align-items-center justify-content-between gap-2 border-bottom pb-2">' +
              '<div class="d-flex flex-wrap align-items-center gap-2">' +
                '<span class="font-mono-code fw-semibold">' + esc(o.orderId) + '</span>' +
                '<span class="dg-badge dg-badge-primary">' + esc(typesLabel) + '</span>' +
                '<span class="dg-body-sm text-secondary">' + formatDate(o.createdAt) + '</span>' +
              '</div>' +
              '<span class="dg-badge dg-badge-success">' + esc(o.orderStatus || 'Order Placed') + '</span>' +
            '</div>' +
            '<div class="row g-3 align-items-center">' +
              '<div class="col-12 col-md-6">' +
                '<div class="dg-label-sm text-secondary">Product Details</div>' +
                '<div class="dg-body-md fw-semibold">' + esc(itemNames) + '</div>' +
                '<div class="dg-body-sm text-secondary tabular-nums">Quantity: ' + totalQty + '</div>' +
              '</div>' +
              '<div class="col-6 col-md-3">' +
                '<div class="dg-label-sm text-secondary">Order Amount</div>' +
                '<div class="dg-title-md tabular-nums">' + fmt(o.total) + '</div>' +
                '<div class="dg-body-sm text-secondary">' + esc(o.paymentStatus || 'Paid (Simulated)') + '</div>' +
              '</div>' +
              '<div class="col-6 col-md-3 text-md-end">' +
                '<a href="order-details.html?id=' + encodeURIComponent(o.orderId) + '" class="dg-btn dg-btn-primary dg-btn-sm">View Details</a>' +
              '</div>' +
            '</div>' +
          '</article>'
        );
      }).join('');
    }

    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeFilter = btn.getAttribute('data-order-filter') || 'All';
        filterBtns.forEach(function (b) { b.classList.toggle('active', b === btn); });
        render();
      });
    });

    render();
  }

  /* ------------------------------------------------------------------------
     3. ORDER DETAILS & TRACKING
     ------------------------------------------------------------------------ */
  function getDemoScenario(num) {
    var baseAddress = {
      fullName: 'Demo User (Illustrative)',
      phone: '9000000001',
      house: 'Demo Unit 01',
      street: 'Prototype Street',
      city: 'Demo City',
      stateName: 'Demo State',
      pinCode: '000000'
    };
    if (num === '1') {
      return {
        isIllustrative: true,
        scenarioLabel: 'Scenario 1 — Delivered (Illustrative Demo)',
        orderId: 'ORD-DEMO-DEL-01',
        billId: 'BILL-DEMO-901',
        shippingId: 'SHP-DEMO-4410',
        courierService: 'Demo Courier Service',
        courierContact: 'Demo Support Placeholder',
        createdAt: '2026-12-20T10:00:00Z',
        items: [{ title: 'Lorem ipsum retail 01', productType: 'Retail', quantity: 1 }],
        total: 399.0,
        paymentStatus: 'Paid (Simulated)',
        orderStatus: 'Delivered',
        address: baseAddress
      };
    }
    if (num === '2') {
      return {
        isIllustrative: true,
        scenarioLabel: 'Scenario 2 — Shipped (Illustrative Demo)',
        orderId: 'ORD-DEMO-SHP-02',
        billId: 'BILL-DEMO-902',
        shippingId: 'SHP-DEMO-7842',
        courierService: 'Demo Express Logistics',
        courierContact: 'Demo Support Placeholder',
        createdAt: '2026-12-23T14:00:00Z',
        items: [{ title: 'Lorem ipsum bulk 01', productType: 'Wholesale', quantity: 10 }],
        total: 65000.0,
        paymentStatus: 'Paid (Simulated)',
        orderStatus: 'Shipped',
        address: baseAddress
      };
    }
    return {
      isIllustrative: true,
      scenarioLabel: 'Scenario 3 — Tracking Unavailable (Illustrative Demo)',
      orderId: 'ORD-DEMO-UNAV-03',
      billId: 'BILL-DEMO-903',
      shippingId: 'Unavailable',
      courierService: 'Unavailable',
      courierContact: 'Unavailable',
      trackingUnavailable: true,
      createdAt: '2026-12-24T09:00:00Z',
      items: [{ title: 'Lorem ipsum retail 02', productType: 'Retail', quantity: 1 }],
      total: 899.0,
      paymentStatus: 'Paid (Simulated)',
      orderStatus: 'Processing',
      address: baseAddress
    };
  }

  function initOrderDetails() {
    var ctx = requireCustomerAuth();
    if (!ctx) return;

    var params = new URLSearchParams(global.location.search);
    var orderId = params.get('id');
    var scenario = params.get('scenario');
    var mount = document.getElementById('orderDetailsContent');
    if (!mount) return;

    var record = null;
    if (scenario) {
      record = getDemoScenario(scenario);
    } else if (orderId) {
      var found = (ctx.state.orders || []).find(function (o) {
        return o.orderId === orderId && o.userId === ctx.user.userId;
      });
      record = found || getDemoScenario('1');
    } else {
      var ownLatest = (ctx.state.orders || []).find(function (o) { return o.userId === ctx.user.userId; });
      record = ownLatest || getDemoScenario('1');
    }

    var stages = ['Order Placed', 'Processing', 'Shipped', 'Out for Delivery', 'Delivered'];
    var activeStageIdx = stages.indexOf(record.orderStatus || 'Order Placed');
    if (activeStageIdx === -1) activeStageIdx = 0;

    var timelineHtml = stages.slice(0, activeStageIdx + 1).map(function (stage, i) {
      var isCurrent = i === activeStageIdx;
      return (
        '<div class="d-flex align-items-center gap-3">' +
          '<span class="rounded-circle d-inline-flex align-items-center justify-content-center flex-shrink-0" style="width:28px;height:28px;background:' + (isCurrent ? 'var(--dg-primary)' : 'var(--dg-success-container)') + ';color:' + (isCurrent ? 'var(--dg-white)' : 'var(--dg-on-success-container)') + ';">' +
            '<span class="material-symbols-outlined" style="font-size:16px;">check</span>' +
          '</span>' +
          '<div>' +
            '<div class="dg-body-md fw-semibold">' + esc(stage) + '</div>' +
            '<div class="dg-body-sm text-secondary">' + (isCurrent ? 'Current stage' : 'Completed') + '</div>' +
          '</div>' +
        '</div>'
      );
    }).join('');

    var totalQty = (record.items || []).reduce(function (s, i) { return s + (Number(i.quantity) || 0); }, 0);
    var productNames = (record.items || []).map(function (i) { return i.title + ' (×' + i.quantity + ')'; }).join(', ');
    var productTypes = (record.items || []).map(function (i) { return i.productType || i.catalogType || 'Retail'; })
      .filter(function (v, i, a) { return a.indexOf(v) === i; }).join(' / ');

    var addr = record.address || {};
    var addrText = addr.fullName
      ? addr.fullName + ' (' + (addr.phone || '') + '), ' + addr.house + ', ' + addr.street + ', ' + addr.city + ', ' + addr.stateName + ' - ' + addr.pinCode
      : 'Not available';

    var unavailableBox = record.trackingUnavailable || record.shippingId === 'Unavailable'
      ? '<div class="dg-alert dg-alert-warning d-flex flex-column align-items-start gap-2 mt-2" role="alert">' +
          '<div class="dg-body-md fw-semibold">Shiprocket API is not available in this prototype. For tracking details, kindly contact the courier service.</div>' +
          '<div class="dg-body-sm">Courier Contact: ' + esc(record.courierContact || 'Unavailable') + '</div>' +
          '<a href="#shiprocket-unavailable" id="shiprocketDummyLink" class="dg-btn dg-btn-outline dg-btn-sm">Visit Shiprocket Tracking</a>' +
        '</div>'
      : '';

    mount.innerHTML =
      (record.isIllustrative
        ? '<div class="dg-alert dg-alert-info"><span class="dg-body-md fw-semibold">' + esc(record.scenarioLabel) + ' — Demo data only, not a real transaction.</span></div>'
        : '') +
      '<div class="row g-4">' +
        '<div class="col-12 col-lg-7 d-flex flex-column gap-3">' +
          '<div class="dg-card p-4 d-flex flex-column gap-3">' +
            '<div class="d-flex flex-wrap align-items-center justify-content-between gap-2 border-bottom pb-2">' +
              '<h2 class="dg-headline-sm mb-0">Order Information</h2>' +
              '<span class="dg-badge dg-badge-success">' + esc(record.orderStatus) + '</span>' +
            '</div>' +
            '<div class="row g-2 dg-body-md">' +
              '<div class="col-6"><span class="text-secondary d-block dg-body-sm">Order ID</span><span class="font-mono-code">' + esc(record.orderId) + '</span></div>' +
              '<div class="col-6"><span class="text-secondary d-block dg-body-sm">Order Date</span><span>' + formatDate(record.createdAt) + '</span></div>' +
              '<div class="col-6"><span class="text-secondary d-block dg-body-sm">Bill ID (Invoice Ref)</span><span class="font-mono-code">' + esc(record.billId || 'BILL-PENDING') + '</span></div>' +
              '<div class="col-6"><span class="text-secondary d-block dg-body-sm">Shipping ID (Courier Ref)</span><span class="font-mono-code">' + esc(record.shippingId || 'Unavailable') + '</span></div>' +
              '<div class="col-6"><span class="text-secondary d-block dg-body-sm">Courier Service</span><span>' + esc(record.courierService || 'Unavailable') + '</span></div>' +
              '<div class="col-6"><span class="text-secondary d-block dg-body-sm">Payment Status</span><span>' + esc(record.paymentStatus) + '</span></div>' +
              '<div class="col-12"><span class="text-secondary d-block dg-body-sm">Product Details (' + esc(productTypes) + ' • Qty: ' + totalQty + ')</span><span class="fw-semibold">' + esc(productNames) + '</span></div>' +
              '<div class="col-12"><span class="text-secondary d-block dg-body-sm">Delivery Address</span><span>' + esc(addrText) + '</span></div>' +
              '<div class="col-12 border-top pt-2 d-flex justify-content-between"><span class="dg-title-md">Total Amount</span><span class="dg-headline-sm tabular-nums">' + fmt(record.total) + '</span></div>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="col-12 col-lg-5 d-flex flex-column gap-3">' +
          '<div class="dg-card-soft p-4 d-flex flex-column gap-3">' +
            '<h2 class="dg-headline-sm mb-0">Tracking Timeline</h2>' +
            '<div class="d-flex flex-column gap-3">' + timelineHtml + '</div>' +
            unavailableBox +
          '</div>' +
        '</div>' +
      '</div>';

    var dummyLink = document.getElementById('shiprocketDummyLink');
    if (dummyLink) {
      dummyLink.addEventListener('click', function (e) {
        e.preventDefault();
        global.DaraGoUI.showToast('Shiprocket API is not connected in this prototype.', 'warning');
      });
    }
  }

  /* ------------------------------------------------------------------------
     4. WISHLIST
     ------------------------------------------------------------------------ */
  function initWishlist() {
    var ctx = requireCustomerAuth();
    if (!ctx) return;

    var grid = document.getElementById('wishlistGrid');
    function render() {
      var items = global.DaraGoState.getCustomerWishlist(ctx.user.userId);
      if (!grid) return;

      if (!items.length) {
        grid.innerHTML =
          '<div class="col-12">' +
            global.DaraGoUI.renderEmptyState({
              icon: 'favorite_border',
              title: 'Your wishlist is empty',
              message: 'Save Retail or Wholesale products from Product Details to see them here.',
              actionLabel: 'Browse Catalog'
            }) +
          '</div>';
        var btn = grid.querySelector('[data-empty-action="true"]');
        if (btn) btn.addEventListener('click', function () { global.location.href = 'categories.html'; });
        return;
      }

      grid.innerHTML = items.map(function (p) {
        var isWholesale = (p.productType || p.catalogType) === 'Wholesale';
        var badgeClass = isWholesale ? 'dg-badge-accent' : 'dg-badge-primary';
        var typeLabel = isWholesale ? 'Wholesale' : 'Retail';
        return (
          '<div class="col-12 col-sm-6 col-lg-4">' +
            '<article class="dg-card d-flex flex-column h-100 overflow-hidden">' +
              '<a href="product-details.html?id=' + encodeURIComponent(p.productId) + '" class="dg-img-placeholder dg-aspect-4x3 text-decoration-none">' +
                '<span class="material-symbols-outlined" style="font-size:32px;color:var(--dg-primary);" aria-hidden="true">image_not_supported</span>' +
                '<span class="dg-label-sm text-secondary">Image not available</span>' +
              '</a>' +
              '<div class="p-3 d-flex flex-column flex-grow-1 gap-2">' +
                '<div class="d-flex align-items-center justify-content-between">' +
                  '<span class="dg-badge ' + badgeClass + '">' + typeLabel + '</span>' +
                  '<span class="dg-title-md tabular-nums">' + fmt(p.price) + '</span>' +
                '</div>' +
                '<h2 class="dg-title-md mb-0">' + esc(p.title) + '</h2>' +
                '<div class="row g-2 pt-2 mt-auto border-top">' +
                  '<div class="col-7"><button type="button" class="dg-btn dg-btn-primary dg-btn-sm w-100" data-wish-cart="' + esc(p.productId) + '">Add to Cart</button></div>' +
                  '<div class="col-5"><button type="button" class="dg-btn dg-btn-outline dg-btn-sm text-danger w-100" data-wish-remove="' + esc(p.productId) + '">Remove</button></div>' +
                '</div>' +
              '</div>' +
            '</article>' +
          '</div>'
        );
      }).join('');

      grid.querySelectorAll('[data-wish-cart]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          global.DaraGoState.addPlaceholderCartItem(btn.getAttribute('data-wish-cart'));
          global.DaraGoLayout.updateCartBadges();
          global.DaraGoUI.showToast('Added wishlist item to cart.');
        });
      });

      grid.querySelectorAll('[data-wish-remove]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          global.DaraGoState.removeWishlistItem(btn.getAttribute('data-wish-remove'));
          render();
          global.DaraGoUI.showToast('Removed from wishlist.');
        });
      });
    }

    render();
  }

  /* ------------------------------------------------------------------------
     5. SAVED ADDRESSES
     ------------------------------------------------------------------------ */
  function initSavedAddresses() {
    var ctx = requireCustomerAuth();
    if (!ctx) return;

    var listEl = document.getElementById('savedAddressesList');
    var form = document.getElementById('savedAddressForm');
    var editIdEl = document.getElementById('editAddressId');
    var submitBtn = document.getElementById('saveAddressBtn');

    var fields = {
      fullName: document.getElementById('saName'),
      phone: document.getElementById('saPhone'),
      house: document.getElementById('saHouse'),
      street: document.getElementById('saStreet'),
      city: document.getElementById('saCity'),
      stateName: document.getElementById('saState'),
      pinCode: document.getElementById('saPin')
    };

    function resetForm() {
      if (editIdEl) editIdEl.value = '';
      if (submitBtn) submitBtn.textContent = 'Add New Address';
      Object.keys(fields).forEach(function (k) { if (fields[k]) fields[k].value = ''; });
    }

    function render() {
      var list = global.DaraGoState.getCustomerAddresses(ctx.user.userId);
      if (!listEl) return;

      if (!list.length) {
        listEl.innerHTML = global.DaraGoUI.renderEmptyState({
          icon: 'location_on',
          title: 'No saved addresses',
          message: 'Add a delivery address using the form to reuse it during checkout.'
        });
        return;
      }

      listEl.innerHTML = list.map(function (a) {
        return (
          '<article class="dg-card p-3 d-flex flex-column gap-2">' +
            '<div class="d-flex flex-wrap align-items-center justify-content-between gap-2">' +
              '<div class="d-flex align-items-center gap-2">' +
                '<h2 class="dg-title-md mb-0">' + esc(a.fullName) + '</h2>' +
                (a.isDefault ? '<span class="dg-badge dg-badge-success">Default</span>' : '') +
              '</div>' +
              '<span class="dg-body-sm text-secondary">' + esc(a.phone) + '</span>' +
            '</div>' +
            '<p class="dg-body-md text-secondary mb-0">' + esc(a.house) + ', ' + esc(a.street) + ', ' + esc(a.city) + ', ' + esc(a.stateName) + ' - ' + esc(a.pinCode) + '</p>' +
            '<div class="d-flex flex-wrap gap-2 pt-2 border-top">' +
              '<button type="button" class="dg-btn dg-btn-primary dg-btn-sm" data-addr-select="' + esc(a.addressId) + '">Select for Checkout</button>' +
              (!a.isDefault ? '<button type="button" class="dg-btn dg-btn-secondary dg-btn-sm" data-addr-default="' + esc(a.addressId) + '">Set Default</button>' : '') +
              '<button type="button" class="dg-btn dg-btn-outline dg-btn-sm" data-addr-edit="' + esc(a.addressId) + '">Edit</button>' +
              '<button type="button" class="dg-btn dg-btn-outline dg-btn-sm text-danger" data-addr-del="' + esc(a.addressId) + '">Delete</button>' +
            '</div>' +
          '</article>'
        );
      }).join('');

      listEl.querySelectorAll('[data-addr-select]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var id = btn.getAttribute('data-addr-select');
          var addr = global.DaraGoState.getCustomerAddresses(ctx.user.userId).find(function (x) { return x.addressId === id; });
          if (addr) {
            var s = global.DaraGoState.getState();
            s.checkoutAddress = Object.assign({}, addr);
            global.DaraGoState.saveState(s);
            global.DaraGoUI.showToast('Selected address saved for checkout.');
          }
        });
      });

      listEl.querySelectorAll('[data-addr-default]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          global.DaraGoState.setDefaultAddress(btn.getAttribute('data-addr-default'));
          render();
          global.DaraGoUI.showToast('Default address updated.');
        });
      });

      listEl.querySelectorAll('[data-addr-edit]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var id = btn.getAttribute('data-addr-edit');
          var addr = global.DaraGoState.getCustomerAddresses(ctx.user.userId).find(function (x) { return x.addressId === id; });
          if (!addr) return;
          if (editIdEl) editIdEl.value = addr.addressId;
          Object.keys(fields).forEach(function (k) { if (fields[k]) fields[k].value = addr[k] || ''; });
          if (submitBtn) submitBtn.textContent = 'Update Address';
        });
      });

      listEl.querySelectorAll('[data-addr-del]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          global.DaraGoState.deleteCustomerAddress(btn.getAttribute('data-addr-del'));
          render();
          global.DaraGoUI.showToast('Address deleted.');
        });
      });
    }

    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var missing = Object.keys(fields).some(function (k) { return !fields[k] || !fields[k].value.trim(); });
        if (missing) {
          global.DaraGoUI.showToast('Please fill in all 7 address fields.', 'warning');
          return;
        }
        global.DaraGoState.saveCustomerAddress({
          addressId: editIdEl && editIdEl.value ? editIdEl.value : null,
          fullName: fields.fullName.value.trim(),
          phone: fields.phone.value.trim(),
          house: fields.house.value.trim(),
          street: fields.street.value.trim(),
          city: fields.city.value.trim(),
          stateName: fields.stateName.value.trim(),
          pinCode: fields.pinCode.value.trim()
        });
        resetForm();
        render();
        global.DaraGoUI.showToast('Address saved to localStorage.');
      });
    }

    render();
  }

  /* ------------------------------------------------------------------------
     6. PAYMENT METHODS
     ------------------------------------------------------------------------ */
  function initPaymentMethods() {
    requireCustomerAuth();
  }

  /* ------------------------------------------------------------------------
     7. NOTIFICATIONS & SELLER INVITATION WORKFLOW
     ------------------------------------------------------------------------ */
  function getCategoryIcon(cat) {
    var map = {
      'Order Notifications': 'receipt_long',
      'Shipment Updates': 'local_shipping',
      'Restock Notifications': 'inventory',
      'Promotional Notifications': 'campaign',
      'Seller Promotion Invitations': 'storefront',
      'System Notifications': 'info'
    };
    return map[cat] || 'notifications';
  }

  function initNotifications() {
    var ctx = requireCustomerAuth();
    if (!ctx) return;

    var listEl = document.getElementById('notificationsList');
    var markAllBtn = document.getElementById('markAllReadBtn');
    var filterSelect = document.getElementById('notifCategoryFilter');

    function render() {
      var state = global.DaraGoState.getState();
      var selectedCat = filterSelect ? filterSelect.value : 'All';
      var list = global.DaraGoState.getCustomerNotifications(ctx.user.userId, state).filter(function (n) {
        return selectedCat === 'All' || n.category === selectedCat;
      });

      if (!listEl) return;
      if (!list.length) {
        listEl.innerHTML = global.DaraGoUI.renderEmptyState({
          icon: 'notifications_off',
          title: 'No notifications',
          message: 'No notifications match the selected category.'
        });
        return;
      }

      listEl.innerHTML = list.map(function (n) {
        var inv = n.invitationId
          ? (state.sellerInvitations || []).find(function (i) { return i.invitationId === n.invitationId; })
          : null;

        var invControls = '';
        if (n.category === 'Seller Promotion Invitations' && inv && inv.userId === ctx.user.userId) {
          if (inv.status === 'Pending') {
            invControls =
              '<div class="d-flex flex-wrap gap-2 pt-2 border-top">' +
                '<button type="button" class="dg-btn dg-btn-primary dg-btn-sm" data-inv-accept="' + esc(inv.invitationId) + '">Accept Invitation</button>' +
                '<button type="button" class="dg-btn dg-btn-outline dg-btn-sm text-danger" data-inv-reject="' + esc(inv.invitationId) + '">Reject Invitation</button>' +
              '</div>';
          } else {
            invControls =
              '<div class="pt-2 border-top">' +
                '<span class="dg-badge ' + (inv.status === 'Accepted' ? 'dg-badge-success' : 'dg-badge-error') + '">Invitation ' + esc(inv.status) + '</span>' +
              '</div>';
          }
        }

        return (
          '<article class="dg-card p-3 d-flex flex-column gap-2" style="' + (n.read ? '' : 'border-color:var(--dg-primary);background:var(--dg-surface-low);') + '">' +
            '<div class="d-flex align-items-start justify-content-between gap-2">' +
              '<div class="d-flex align-items-center gap-2">' +
                '<span class="material-symbols-outlined" style="font-size:20px;color:var(--dg-primary);" aria-hidden="true">' + getCategoryIcon(n.category) + '</span>' +
                '<div>' +
                  '<div class="dg-label-sm text-secondary">' + esc(n.category) + ' &bull; ' + formatDate(n.date) + '</div>' +
                  '<h2 class="dg-title-md mb-0">' + esc(n.title) + '</h2>' +
                '</div>' +
              '</div>' +
              '<div class="d-flex align-items-center gap-2">' +
                '<span class="dg-badge ' + (n.read ? 'dg-badge-primary' : 'dg-badge-accent') + '">' + (n.read ? 'Read' : 'Unread') + '</span>' +
                (!n.read ? '<button type="button" class="dg-btn dg-btn-outline dg-btn-sm" data-mark-read="' + esc(n.notificationId) + '">Mark as Read</button>' : '') +
              '</div>' +
            '</div>' +
            '<p class="dg-body-md text-secondary mb-0">' + esc(n.message) + '</p>' +
            invControls +
          '</article>'
        );
      }).join('');

      listEl.querySelectorAll('[data-mark-read]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          global.DaraGoState.markNotificationRead(btn.getAttribute('data-mark-read'));
          render();
        });
      });

      listEl.querySelectorAll('[data-inv-accept]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var res = global.DaraGoState.respondToSellerInvitation(btn.getAttribute('data-inv-accept'), 'Accepted');
          if (!res.ok) {
            global.DaraGoUI.showToast(res.message, 'warning');
            return;
          }
          var roleLbl = document.getElementById('dgActiveRoleLabel');
          if (roleLbl) roleLbl.textContent = 'Demo Seller';
          global.DaraGoUI.showToast('Seller invitation accepted. Seller access for @' + (res.user.username || 'seller') + ' is now active.');
          render();
        });
      });

      listEl.querySelectorAll('[data-inv-reject]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var res = global.DaraGoState.respondToSellerInvitation(btn.getAttribute('data-inv-reject'), 'Rejected');
          if (!res.ok) {
            global.DaraGoUI.showToast(res.message, 'warning');
            return;
          }
          global.DaraGoUI.showToast('Seller invitation rejected. Account remains Demo User.');
          render();
        });
      });
    }

    if (markAllBtn) {
      markAllBtn.addEventListener('click', function () {
        global.DaraGoState.markAllNotificationsRead();
        render();
        global.DaraGoUI.showToast('All notifications marked as read.');
      });
    }

    if (filterSelect) {
      filterSelect.addEventListener('change', render);
    }

    render();
  }

  global.DaraGoAccount = {
    initProfile: initProfile,
    initMyOrders: initMyOrders,
    initOrderDetails: initOrderDetails,
    initWishlist: initWishlist,
    initSavedAddresses: initSavedAddresses,
    initPaymentMethods: initPaymentMethods,
    initNotifications: initNotifications
  };
})(window);
