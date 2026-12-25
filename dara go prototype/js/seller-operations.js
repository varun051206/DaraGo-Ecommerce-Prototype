/**
 * DaraGo Prototype — Seller Operations (Batch 6)
 * Handles Seller Orders, Seller Order Details, Seller Shipments,
 * Seller Settlements, Seller Settlement Details, Seller Profile & Settings,
 * and Seller Notifications. Strictly scoped to logged-in sellerId.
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

  /* ------------------------------------------------------------------------
     1. SELLER ORDERS
     ------------------------------------------------------------------------ */
  function initSellerOrders() {
    var ctx = global.DaraGoSeller.requireSellerAuth();
    if (!ctx) return;
    global.DaraGoSeller.mountSellerShell('orders', ctx.sellerId);

    var listEl = document.getElementById('sellerOrdersList');
    var typeBtns = document.querySelectorAll('[data-order-type-filter]');
    var statusSelect = document.getElementById('sellerOrderStatusFilter');
    var activeType = 'All';

    function render() {
      var statusFilter = statusSelect ? statusSelect.value : 'All';
      var orders = global.DaraGoState.getSellerOrders(ctx.sellerId).filter(function (o) {
        if (activeType !== 'All' && o.productTypes.indexOf(activeType) === -1) return false;
        if (statusFilter !== 'All' && o.orderStatus !== statusFilter) return false;
        return true;
      });

      if (!listEl) return;
      if (!orders.length) {
        listEl.innerHTML = global.DaraGoUI.renderEmptyState({
          icon: 'receipt_long',
          title: 'No seller orders found',
          message: 'Orders containing your seller-owned products will appear here once placed.'
        });
        return;
      }

      listEl.innerHTML = orders.map(function (o) {
        var productNames = o.sellerItems.map(function (i) { return i.title + ' (×' + i.quantity + ')'; }).join(', ');
        var typeLabel = o.productTypes.join(' / ') || 'Retail';

        return (
          '<article class="dg-card p-3 p-lg-4 d-flex flex-column gap-3">' +
            '<div class="d-flex flex-wrap align-items-center justify-content-between gap-2 border-bottom pb-2">' +
              '<div class="d-flex flex-wrap align-items-center gap-2">' +
                '<span class="font-mono-code fw-semibold">' + esc(o.orderId) + '</span>' +
                '<span class="dg-badge dg-badge-primary">' + esc(typeLabel) + '</span>' +
                '<span class="dg-body-sm text-secondary">' + fmtDate(o.createdAt) + '</span>' +
              '</div>' +
              '<div class="d-flex flex-wrap gap-2">' +
                '<span class="dg-badge dg-badge-success">' + esc(o.orderStatus) + '</span>' +
                '<span class="dg-badge dg-badge-accent">Settlement: ' + esc(o.settlementStatus) + '</span>' +
              '</div>' +
            '</div>' +
            '<div class="row g-3 align-items-center">' +
              '<div class="col-12 col-md-5">' +
                '<div class="dg-label-sm text-secondary">Seller-Owned Product(s)</div>' +
                '<div class="dg-body-md fw-semibold">' + esc(productNames) + '</div>' +
                '<div class="dg-body-sm text-secondary tabular-nums">Quantity: ' + o.totalQuantity + '</div>' +
              '</div>' +
              '<div class="col-6 col-md-2">' +
                '<div class="dg-label-sm text-secondary">Relevant Amount</div>' +
                '<div class="dg-title-md tabular-nums">' + fmt(o.sellerAmount) + '</div>' +
              '</div>' +
              '<div class="col-6 col-md-2">' +
                '<div class="dg-label-sm text-secondary">Payment Status</div>' +
                '<div class="dg-body-sm fw-semibold">' + esc(o.paymentStatus) + '</div>' +
              '</div>' +
              '<div class="col-12 col-md-3 text-md-end">' +
                '<a href="order-details.html?id=' + encodeURIComponent(o.orderId) + '" class="dg-btn dg-btn-primary dg-btn-sm">View Details</a>' +
              '</div>' +
            '</div>' +
          '</article>'
        );
      }).join('');
    }

    typeBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeType = btn.getAttribute('data-order-type-filter') || 'All';
        typeBtns.forEach(function (b) { b.classList.toggle('active', b === btn); });
        render();
      });
    });

    if (statusSelect) statusSelect.addEventListener('change', render);
    render();
  }

  /* ------------------------------------------------------------------------
     2. SELLER ORDER DETAILS
     ------------------------------------------------------------------------ */
  function initSellerOrderDetails() {
    var ctx = global.DaraGoSeller.requireSellerAuth();
    if (!ctx) return;
    global.DaraGoSeller.mountSellerShell('orders', ctx.sellerId);

    var params = new URLSearchParams(global.location.search);
    var orderId = params.get('id');
    var mount = document.getElementById('sellerOrderDetailsMount');
    if (!mount) return;

    var orders = global.DaraGoState.getSellerOrders(ctx.sellerId);
    var order = orders.find(function (o) { return o.orderId === orderId; }) || orders[0] || null;

    if (!order) {
      mount.innerHTML = global.DaraGoUI.renderEmptyState({
        icon: 'receipt_long',
        title: 'Order not found or inaccessible',
        message: 'You can only view orders containing products owned by your Demo Seller account.',
        actionLabel: 'Back to Seller Orders'
      });
      var btn = mount.querySelector('[data-empty-action="true"]');
      if (btn) btn.addEventListener('click', function () { global.location.href = 'orders.html'; });
      return;
    }

    var addr = order.address;
    var addrText = addr
      ? addr.fullName + ' (' + (addr.phone || '') + '), ' + addr.house + ', ' + addr.street + ', ' + addr.city + ', ' + addr.stateName + ' - ' + addr.pinCode
      : 'Unavailable';

    var itemsRows = order.sellerItems.map(function (it) {
      var line = (Number(it.price) || 0) * (Number(it.quantity) || 0);
      return (
        '<tr>' +
          '<td class="fw-semibold">' + esc(it.title) + '</td>' +
          '<td><span class="dg-badge ' + ((it.productType || 'Retail') === 'Wholesale' ? 'dg-badge-accent' : 'dg-badge-primary') + '">' + esc(it.productType || 'Retail') + '</span></td>' +
          '<td class="tabular-nums">' + it.quantity + '</td>' +
          '<td class="tabular-nums">' + fmt(it.price) + '</td>' +
          '<td class="tabular-nums fw-semibold">' + fmt(line) + '</td>' +
        '</tr>'
      );
    }).join('');

    mount.innerHTML =
      '<div class="row g-4">' +
        '<div class="col-12 col-lg-7 d-flex flex-column gap-3">' +
          '<div class="dg-card p-4 d-flex flex-column gap-3">' +
            '<div class="d-flex flex-wrap justify-content-between align-items-center border-bottom pb-2">' +
              '<h2 class="dg-headline-sm mb-0">Order &amp; Invoice Details</h2>' +
              '<span class="dg-badge dg-badge-success">' + esc(order.orderStatus) + '</span>' +
            '</div>' +
            '<div class="row g-3 dg-body-md">' +
              '<div class="col-6"><span class="dg-body-sm text-secondary d-block">Order ID</span><span class="font-mono-code">' + esc(order.orderId) + '</span></div>' +
              '<div class="col-6"><span class="dg-body-sm text-secondary d-block">Order Date</span><span>' + fmtDate(order.createdAt) + '</span></div>' +
              '<div class="col-6"><span class="dg-body-sm text-secondary d-block">Customer Name</span><span>' + esc(order.customerName) + '</span></div>' +
              '<div class="col-6"><span class="dg-body-sm text-secondary d-block">Payment Status</span><span>' + esc(order.paymentStatus) + '</span></div>' +
              '<div class="col-6"><span class="dg-body-sm text-secondary d-block">Bill ID (Invoice Ref)</span><span class="font-mono-code">' + esc(order.billId) + '</span></div>' +
              '<div class="col-6"><span class="dg-body-sm text-secondary d-block">Shipping ID (Courier Ref)</span><span class="font-mono-code">' + esc(order.shippingId) + '</span></div>' +
              '<div class="col-6"><span class="dg-body-sm text-secondary d-block">Courier Service</span><span>' + esc(order.courierService) + '</span></div>' +
              '<div class="col-6"><span class="dg-body-sm text-secondary d-block">Settlement Status</span><span class="dg-badge dg-badge-accent">' + esc(order.settlementStatus) + '</span></div>' +
              '<div class="col-12"><span class="dg-body-sm text-secondary d-block">Delivery Address</span><span>' + esc(addrText) + '</span></div>' +
            '</div>' +
          '</div>' +
          '<div class="dg-card overflow-hidden">' +
            '<div class="p-3 border-bottom"><h3 class="dg-title-md mb-0">Seller-Owned Items in This Order</h3></div>' +
            '<div class="table-responsive">' +
              '<table class="dg-table"><thead><tr><th>Product</th><th>Type</th><th>Qty</th><th>Unit</th><th>Item Amount</th></tr></thead><tbody>' + itemsRows + '</tbody></table>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="col-12 col-lg-5 d-flex flex-column gap-3">' +
          '<div class="dg-card-soft p-4 d-flex flex-column gap-3">' +
            '<h2 class="dg-headline-sm mb-0">Relevant Order Summary</h2>' +
            '<div class="d-flex justify-content-between"><span class="text-secondary">Relevant Order Amount</span><span class="dg-headline-sm tabular-nums">' + fmt(order.sellerAmount) + '</span></div>' +
            '<div class="d-flex justify-content-between"><span class="text-secondary">Shipment Status</span><span class="fw-semibold">' + esc(order.orderStatus) + '</span></div>' +
            '<a href="shipments.html?orderId=' + encodeURIComponent(order.orderId) + '" class="dg-btn dg-btn-primary w-100">Manage Shipment</a>' +
          '</div>' +
        '</div>' +
      '</div>';
  }

  /* ------------------------------------------------------------------------
     3. SELLER SHIPMENTS
     ------------------------------------------------------------------------ */
  function initSellerShipments() {
    var ctx = global.DaraGoSeller.requireSellerAuth();
    if (!ctx) return;
    global.DaraGoSeller.mountSellerShell('shipments', ctx.sellerId);

    var orderSelect = document.getElementById('shipOrderSelect');
    var billIdEl = document.getElementById('shipBillId');
    var trackingEl = document.getElementById('shipTrackingCode');
    var courierEl = document.getElementById('shipCourierService');
    var statusEl = document.getElementById('shipStatusSelect');
    var form = document.getElementById('sellerShipmentForm');
    var scanBtn = document.getElementById('barcodeScanBtn');
    var scanNotice = document.getElementById('barcodeScanNotice');
    var listEl = document.getElementById('sellerShipmentsList');
    var errEl = document.getElementById('shipFormError');

    var params = new URLSearchParams(global.location.search);
    var preselectedOrderId = params.get('orderId');

    function syncFormFromOrder(orderId) {
      var orders = global.DaraGoState.getSellerOrders(ctx.sellerId);
      var ord = orders.find(function (o) { return o.orderId === orderId; });
      if (!ord) return;
      if (billIdEl) billIdEl.value = ord.billId || 'Unavailable';
      if (trackingEl) trackingEl.value = (ord.shippingId && ord.shippingId !== 'Unavailable') ? ord.shippingId : '';
      if (courierEl) courierEl.value = (ord.courierService && ord.courierService !== 'Unavailable') ? ord.courierService : '';
      if (statusEl) statusEl.value = ord.orderStatus || 'Order Placed';
    }

    function render() {
      var orders = global.DaraGoState.getSellerOrders(ctx.sellerId);
      if (orderSelect) {
        if (!orders.length) {
          orderSelect.innerHTML = '<option value="">No eligible seller orders</option>';
        } else {
          orderSelect.innerHTML = orders.map(function (o) {
            return '<option value="' + esc(o.orderId) + '">' + esc(o.orderId) + ' (' + esc(o.orderStatus) + ')</option>';
          }).join('');
          if (preselectedOrderId && orders.some(function (o) { return o.orderId === preselectedOrderId; })) {
            orderSelect.value = preselectedOrderId;
            preselectedOrderId = null;
          }
          syncFormFromOrder(orderSelect.value);
        }
      }

      if (listEl) {
        if (!orders.length) {
          listEl.innerHTML = global.DaraGoUI.renderEmptyState({
            icon: 'local_shipping',
            title: 'No shipments yet',
            message: 'Eligible orders belonging to your Demo Seller account will appear here.'
          });
        } else {
          listEl.innerHTML = orders.map(function (o) {
            return (
              '<article class="dg-card p-3 d-flex flex-column gap-2">' +
                '<div class="d-flex flex-wrap justify-content-between align-items-center gap-2">' +
                  '<span class="font-mono-code fw-semibold">' + esc(o.orderId) + '</span>' +
                  '<span class="dg-badge dg-badge-primary">' + esc(o.orderStatus) + '</span>' +
                '</div>' +
                '<div class="dg-body-sm text-secondary">Bill ID: <span class="font-mono-code">' + esc(o.billId) + '</span> &bull; Shipping ID: <span class="font-mono-code">' + esc(o.shippingId) + '</span></div>' +
                '<div class="dg-body-sm text-secondary">Courier: ' + esc(o.courierService) + '</div>' +
                '<div><button type="button" class="dg-btn dg-btn-outline dg-btn-sm" data-select-ship="' + esc(o.orderId) + '">Load in Form</button></div>' +
              '</article>'
            );
          }).join('');

          listEl.querySelectorAll('[data-select-ship]').forEach(function (b) {
            b.addEventListener('click', function () {
              var id = b.getAttribute('data-select-ship');
              if (orderSelect) orderSelect.value = id;
              syncFormFromOrder(id);
            });
          });
        }
      }
    }

    if (orderSelect) {
      orderSelect.addEventListener('change', function () {
        syncFormFromOrder(orderSelect.value);
      });
    }

    if (scanBtn && scanNotice) {
      scanBtn.addEventListener('click', function () {
        scanNotice.classList.remove('d-none');
        global.DaraGoUI.showToast('Camera barcode scanner is not connected. Enter tracking code manually.', 'warning');
      });
    }

    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        if (errEl) errEl.classList.add('d-none');
        var res = global.DaraGoState.updateSellerShipment(ctx.sellerId, orderSelect.value, {
          shippingId: trackingEl.value,
          courierService: courierEl.value,
          orderStatus: statusEl.value
        });
        if (!res.ok) {
          if (errEl) {
            errEl.textContent = res.message;
            errEl.classList.remove('d-none');
          }
          return;
        }
        global.DaraGoUI.showToast('Shipment saved and synchronized with Customer Order Details.');
        render();
      });
    }

    var shiprocketLink = document.getElementById('sellerShiprocketLink');
    if (shiprocketLink) {
      shiprocketLink.addEventListener('click', function (e) {
        e.preventDefault();
        global.DaraGoUI.showToast('Shiprocket API is not available in this prototype.', 'warning');
      });
    }

    render();
  }

  /* ------------------------------------------------------------------------
     4 & 5. SELLER SETTLEMENTS & SETTLEMENT DETAILS
     ------------------------------------------------------------------------ */
  function initSellerSettlements() {
    var ctx = global.DaraGoSeller.requireSellerAuth();
    if (!ctx) return;
    global.DaraGoSeller.mountSellerShell('settlements', ctx.sellerId);

    var listEl = document.getElementById('sellerSettlementsList');
    if (!listEl) return;

    var list = global.DaraGoState.getSellerSettlements(ctx.sellerId);
    if (!list.length) {
      listEl.innerHTML = global.DaraGoUI.renderEmptyState({
        icon: 'account_balance_wallet',
        title: 'No settlement records',
        message: 'Settlement records are created when customer orders include your seller-owned products.'
      });
      return;
    }

    listEl.innerHTML = list.map(function (st) {
      var overall = global.DaraGoState.getSettlementComputedStatus(st);
      var amtLabel = st.settlementAmount == null ? 'Unavailable (No commission rule)' : fmt(st.settlementAmount);
      return (
        '<article class="dg-card p-3 p-lg-4 d-flex flex-column gap-3">' +
          '<div class="d-flex flex-wrap justify-content-between align-items-center gap-2 border-bottom pb-2">' +
            '<div class="d-flex flex-wrap align-items-center gap-2">' +
              '<span class="font-mono-code fw-semibold">' + esc(st.settlementId) + '</span>' +
              '<span class="font-mono-code text-secondary">Order: ' + esc(st.orderId) + '</span>' +
              '<span class="dg-badge dg-badge-primary">' + esc(st.productType || 'Retail') + '</span>' +
            '</div>' +
            '<span class="dg-badge ' + (overall === 'Settlement Completed' ? 'dg-badge-success' : 'dg-badge-accent') + '">' + esc(overall) + '</span>' +
          '</div>' +
          '<div class="row g-3 align-items-center">' +
            '<div class="col-12 col-md-4">' +
              '<div class="dg-label-sm text-secondary">Product(s)</div>' +
              '<div class="dg-body-md fw-semibold">' + esc(st.productNames || 'Demo Product') + '</div>' +
            '</div>' +
            '<div class="col-6 col-md-2">' +
              '<div class="dg-label-sm text-secondary">Order Amount</div>' +
              '<div class="dg-body-md tabular-nums fw-semibold">' + fmt(st.orderAmount) + '</div>' +
            '</div>' +
            '<div class="col-6 col-md-2">' +
              '<div class="dg-label-sm text-secondary">Seller Settlement</div>' +
              '<div class="dg-body-sm fw-semibold">' + esc(amtLabel) + '</div>' +
            '</div>' +
            '<div class="col-12 col-md-2">' +
              '<div class="dg-body-sm">Owner: <strong>' + esc(st.ownerPaymentStatus) + '</strong></div>' +
              '<div class="dg-body-sm">Seller: <strong>' + esc(st.sellerReceiptStatus) + '</strong></div>' +
              '<div class="dg-body-sm text-secondary">Paid: ' + fmtDate(st.paymentDate) + '</div>' +
            '</div>' +
            '<div class="col-12 col-md-2 text-md-end">' +
              '<a href="settlement-details.html?id=' + encodeURIComponent(st.settlementId) + '" class="dg-btn dg-btn-primary dg-btn-sm">View Details</a>' +
            '</div>' +
          '</div>' +
        '</article>'
      );
    }).join('');
  }

  function initSellerSettlementDetails() {
    var ctx = global.DaraGoSeller.requireSellerAuth();
    if (!ctx) return;
    global.DaraGoSeller.mountSellerShell('settlements', ctx.sellerId);

    var params = new URLSearchParams(global.location.search);
    var sid = params.get('id');
    var mount = document.getElementById('sellerSettlementDetailsMount');
    if (!mount) return;

    function render() {
      var list = global.DaraGoState.getSellerSettlements(ctx.sellerId);
      var st = list.find(function (x) { return x.settlementId === sid; }) || list[0] || null;
      if (!st) {
        mount.innerHTML = global.DaraGoUI.renderEmptyState({
          icon: 'account_balance_wallet',
          title: 'Settlement not found',
          message: 'You can only view settlement records belonging to your Demo Seller account.',
          actionLabel: 'Back to Settlements'
        });
        var b = mount.querySelector('[data-empty-action="true"]');
        if (b) b.addEventListener('click', function () { global.location.href = 'settlements.html'; });
        return;
      }

      var overall = global.DaraGoState.getSettlementComputedStatus(st);
      var amtLabel = st.settlementAmount == null ? 'Unavailable (No commission rule configured)' : fmt(st.settlementAmount);
      var canConfirm = st.sellerReceiptStatus !== 'Confirmed';

      mount.innerHTML =
        '<div class="dg-card p-4 d-flex flex-column gap-3">' +
          '<div class="d-flex flex-wrap justify-content-between align-items-center gap-2 border-bottom pb-2">' +
            '<h2 class="dg-headline-sm mb-0">Settlement ' + esc(st.settlementId) + '</h2>' +
            '<span class="dg-badge ' + (overall === 'Settlement Completed' ? 'dg-badge-success' : 'dg-badge-accent') + '">' + esc(overall) + '</span>' +
          '</div>' +
          '<div class="row g-3 dg-body-md">' +
            '<div class="col-6 col-md-4"><span class="dg-body-sm text-secondary d-block">Settlement ID</span><span class="font-mono-code">' + esc(st.settlementId) + '</span></div>' +
            '<div class="col-6 col-md-4"><span class="dg-body-sm text-secondary d-block">Order ID</span><span class="font-mono-code">' + esc(st.orderId) + '</span></div>' +
            '<div class="col-6 col-md-4"><span class="dg-body-sm text-secondary d-block">Seller Username</span><span class="font-mono-code">' + esc(ctx.user && ctx.user.username ? '@' + ctx.user.username : 'Demo Seller') + '</span></div>' +
            '<div class="col-12 col-md-6"><span class="dg-body-sm text-secondary d-block">Relevant Product Details</span><span class="fw-semibold">' + esc(st.productNames) + ' (' + esc(st.productType) + ')</span></div>' +
            '<div class="col-6 col-md-3"><span class="dg-body-sm text-secondary d-block">Customer Order Amount</span><span class="tabular-nums fw-semibold">' + fmt(st.orderAmount) + '</span></div>' +
            '<div class="col-6 col-md-3"><span class="dg-body-sm text-secondary d-block">Seller Settlement Amount</span><span class="fw-semibold">' + esc(amtLabel) + '</span></div>' +
            '<div class="col-6 col-md-4"><span class="dg-body-sm text-secondary d-block">Owner Payment Status (Admin only)</span><span class="dg-badge dg-badge-primary">' + esc(st.ownerPaymentStatus) + '</span></div>' +
            '<div class="col-6 col-md-4"><span class="dg-body-sm text-secondary d-block">Seller Receipt Confirmation</span><span class="dg-badge dg-badge-accent">' + esc(st.sellerReceiptStatus) + '</span></div>' +
            '<div class="col-6 col-md-4"><span class="dg-body-sm text-secondary d-block">Payment Date</span><span>' + fmtDate(st.paymentDate) + '</span></div>' +
          '</div>' +
          '<div class="border-top pt-3 d-flex flex-wrap align-items-center justify-content-between gap-2">' +
            '<span class="dg-body-sm text-secondary">Seller can only confirm receipt. Only Admin can mark Owner Payment as Paid.</span>' +
            (canConfirm
              ? '<button type="button" id="confirmReceivedBtn" class="dg-btn dg-btn-primary">Confirm Received</button>'
              : '<span class="dg-badge dg-badge-success">Receipt Confirmed on ' + fmtDate(st.sellerConfirmedDate) + '</span>') +
          '</div>' +
        '</div>';

      var confirmBtn = document.getElementById('confirmReceivedBtn');
      if (confirmBtn) {
        confirmBtn.addEventListener('click', function () {
          var res = global.DaraGoState.confirmSellerSettlementReceipt(ctx.sellerId, st.settlementId);
          if (!res.ok) {
            global.DaraGoUI.showToast(res.message, 'warning');
            return;
          }
          global.DaraGoUI.showToast('Seller receipt confirmed.');
          render();
        });
      }
    }

    render();
  }

  /* ------------------------------------------------------------------------
     6. SELLER PROFILE & SETTINGS
     ------------------------------------------------------------------------ */
  function initSellerProfile() {
    var ctx = global.DaraGoSeller.requireSellerAuth();
    if (!ctx) return;
    global.DaraGoSeller.mountSellerShell('settings', ctx.sellerId);

    document.getElementById('spUsername').textContent = ctx.user.username ? '@' + ctx.user.username : 'Unavailable';
    var roleEl = document.getElementById('spRoleLabel');
    if (roleEl) roleEl.textContent = 'Demo Seller';
    document.getElementById('spStatus').textContent = ctx.user.sellerStatus || 'Active';
    document.getElementById('spEmail').textContent = ctx.user.email || 'Unavailable';
    document.getElementById('spPhone').textContent = ctx.user.mobile || 'Unavailable';

    var form = document.getElementById('sellerChangePwForm');
    var errEl = document.getElementById('spPwError');
    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        if (errEl) errEl.classList.add('d-none');
        var cur = document.getElementById('spCurPw').value;
        var next = document.getElementById('spNewPw').value;
        var conf = document.getElementById('spConfPw').value;
        if (next !== conf) {
          if (errEl) {
            errEl.textContent = 'New passwords do not match.';
            errEl.classList.remove('d-none');
          }
          return;
        }
        var res = global.DaraGoState.changeSellerPassword(ctx.user.userId, cur, next);
        if (!res.ok) {
          if (errEl) {
            errEl.textContent = res.message;
            errEl.classList.remove('d-none');
          }
          return;
        }
        form.reset();
        global.DaraGoUI.showToast('Password updated in localStorage.');
      });
    }

    var logoutBtn = document.getElementById('sellerProfileLogoutBtn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', function () {
        global.DaraGoState.logoutSeller();
        global.location.href = 'login.html';
      });
    }
  }

  /* ------------------------------------------------------------------------
     7. SELLER NOTIFICATIONS
     ------------------------------------------------------------------------ */
  function initSellerNotifications() {
    var ctx = global.DaraGoSeller.requireSellerAuth();
    if (!ctx) return;
    global.DaraGoSeller.mountSellerShell('notifications', ctx.sellerId);

    var listEl = document.getElementById('sellerNotificationsList');
    var filterEl = document.getElementById('sellerNotifFilter');
    var markAllBtn = document.getElementById('sellerMarkAllReadBtn');

    var iconMap = {
      'New Order Notifications': 'shopping_bag',
      'Order Status Updates': 'receipt_long',
      'Shipment Updates': 'local_shipping',
      'Settlement Updates': 'account_balance_wallet',
      'Admin Announcements': 'campaign',
      'System Notifications': 'info'
    };

    function render() {
      var cat = filterEl ? filterEl.value : 'All';
      var list = global.DaraGoState.getSellerNotifications(ctx.sellerId).filter(function (n) {
        return cat === 'All' || n.category === cat;
      });
      if (!listEl) return;
      if (!list.length) {
        listEl.innerHTML = global.DaraGoUI.renderEmptyState({
          icon: 'notifications_off',
          title: 'No seller notifications',
          message: 'No notifications match the selected category.'
        });
        return;
      }

      listEl.innerHTML = list.map(function (n) {
        return (
          '<article class="dg-card p-3 d-flex flex-column gap-2" style="' + (n.read ? '' : 'border-color:var(--dg-primary);background:var(--dg-surface-low);') + '">' +
            '<div class="d-flex align-items-start justify-content-between gap-2">' +
              '<div class="d-flex align-items-center gap-2">' +
                '<span class="material-symbols-outlined" style="font-size:20px;color:var(--dg-primary);">' + (iconMap[n.category] || 'notifications') + '</span>' +
                '<div>' +
                  '<div class="dg-label-sm text-secondary">' + esc(n.category) + ' &bull; ' + fmtDate(n.date) + '</div>' +
                  '<h2 class="dg-title-md mb-0">' + esc(n.title) + '</h2>' +
                '</div>' +
              '</div>' +
              '<div class="d-flex align-items-center gap-2">' +
                '<span class="dg-badge ' + (n.read ? 'dg-badge-primary' : 'dg-badge-accent') + '">' + (n.read ? 'Read' : 'Unread') + '</span>' +
                (!n.read ? '<button type="button" class="dg-btn dg-btn-outline dg-btn-sm" data-sn-read="' + esc(n.notificationId) + '">Mark as Read</button>' : '') +
              '</div>' +
            '</div>' +
            '<p class="dg-body-md text-secondary mb-0">' + esc(n.message) + '</p>' +
          '</article>'
        );
      }).join('');

      listEl.querySelectorAll('[data-sn-read]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          global.DaraGoState.markSellerNotificationRead(ctx.sellerId, btn.getAttribute('data-sn-read'));
          render();
        });
      });
    }

    if (filterEl) filterEl.addEventListener('change', render);
    if (markAllBtn) {
      markAllBtn.addEventListener('click', function () {
        global.DaraGoState.markAllSellerNotificationsRead(ctx.sellerId);
        render();
        global.DaraGoUI.showToast('All seller notifications marked as read.');
      });
    }

    render();
  }

  global.DaraGoSellerOps = {
    initSellerOrders: initSellerOrders,
    initSellerOrderDetails: initSellerOrderDetails,
    initSellerShipments: initSellerShipments,
    initSellerSettlements: initSellerSettlements,
    initSellerSettlementDetails: initSellerSettlementDetails,
    initSellerProfile: initSellerProfile,
    initSellerNotifications: initSellerNotifications
  };
})(window);
