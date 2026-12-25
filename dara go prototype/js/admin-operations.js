/**
 * DaraGo Prototype — Admin Operations (Batch 8)
 * Handles Admin Hero Content, Create Promotion, Edit Promotion,
 * Admin Settlements, Admin Settlement Details, Admin Shipments,
 * and Admin Notifications.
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
      previewEl.innerHTML = '<img src="' + esc(url) + '" alt="Promotion preview" style="max-height:120px;object-fit:contain;">';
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

  /* ------------------------------------------------------------------------
     1. ADMIN HERO CONTENT
     ------------------------------------------------------------------------ */
  function initHeroContent() {
    if (!global.DaraGoAdmin.requireAdminAuth()) return;
    global.DaraGoAdmin.mountAdminShell('hero');

    var listEl = document.getElementById('adminHeroList');
    var countBadge = document.getElementById('heroActiveLimitBadge');
    var limitBanner = document.getElementById('heroLimitWarning');
    var searchEl = document.getElementById('heroSearchInput');
    var filterBtns = document.querySelectorAll('[data-hero-filter]');
    var activeFilter = 'all';

    function render() {
      var all = global.DaraGoState.getAllPromotions();
      var liveCount = global.DaraGoState.getActivePromotions().length;
      if (countBadge) countBadge.textContent = liveCount + ' / 10 Active Published';
      if (limitBanner) limitBanner.classList.toggle('d-none', liveCount < 10);

      var q = searchEl ? searchEl.value.trim().toLowerCase() : '';
      var filtered = all.filter(function (p) {
        if (activeFilter === 'Active' && !(p.published && p.active)) return false;
        if (activeFilter === 'Inactive' && (p.published && p.active || !p.published)) return false;
        if (activeFilter === 'Draft' && p.published) return false;
        if (q) {
          var hay = (p.title + ' ' + p.description + ' ' + (p.couponCode || '')).toLowerCase();
          if (hay.indexOf(q) === -1) return false;
        }
        return true;
      });

      if (!listEl) return;
      if (!filtered.length) {
        listEl.innerHTML = global.DaraGoUI.renderEmptyState({
          icon: 'campaign',
          title: 'No promotions found',
          message: 'Create a promotion to display on the Customer Home hero carousel (max 10 active published).',
          actionLabel: 'Create Promotion'
        });
        var b = listEl.querySelector('[data-empty-action="true"]');
        if (b) b.addEventListener('click', function () { global.location.href = 'create-promotion.html'; });
        return;
      }

      listEl.innerHTML = filtered.map(function (p) {
        var pubLabel = p.published ? 'Published' : 'Draft';
        var actLabel = p.active ? 'Active' : 'Inactive';
        return (
          '<article class="dg-card p-3 d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">' +
            '<div class="d-flex align-items-start gap-3">' +
              '<div class="dg-img-placeholder rounded border flex-shrink-0" style="width:72px;height:56px;">' +
                '<span class="material-symbols-outlined" style="font-size:20px;color:var(--dg-primary);">' + (p.imageUrl ? 'image' : 'image_not_supported') + '</span>' +
              '</div>' +
              '<div class="d-flex flex-column gap-1">' +
                '<div class="d-flex flex-wrap gap-1">' +
                  '<span class="dg-badge ' + (p.published ? 'dg-badge-success' : 'dg-badge-warning') + '">' + pubLabel + '</span>' +
                  '<span class="dg-badge ' + (p.active ? 'dg-badge-primary' : 'dg-badge-error') + '">' + actLabel + '</span>' +
                  (p.couponCode ? '<span class="font-mono-code dg-badge dg-badge-accent">' + esc(p.couponCode) + '</span>' : '') +
                '</div>' +
                '<h2 class="dg-title-md mb-0">' + esc(p.title) + '</h2>' +
                '<div class="dg-body-sm text-secondary">' + esc(p.discountMessage) + ' &bull; ' + esc(p.description) + '</div>' +
              '</div>' +
            '</div>' +
            '<div class="d-flex flex-wrap gap-2">' +
              '<button type="button" class="dg-btn dg-btn-outline dg-btn-sm" data-promo-toggle="' + esc(p.promotionId) + '">' + (p.active ? 'Deactivate' : 'Activate') + '</button>' +
              '<a href="edit-promotion.html?id=' + encodeURIComponent(p.promotionId) + '" class="dg-btn dg-btn-secondary dg-btn-sm">Edit</a>' +
              '<button type="button" class="dg-btn dg-btn-outline dg-btn-sm text-danger" data-promo-del="' + esc(p.promotionId) + '">Delete</button>' +
            '</div>' +
          '</article>'
        );
      }).join('');

      listEl.querySelectorAll('[data-promo-toggle]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var res = global.DaraGoState.togglePromotionActive(btn.getAttribute('data-promo-toggle'));
          if (!res.ok) {
            global.DaraGoUI.showToast(res.message, 'warning');
            return;
          }
          render();
          global.DaraGoUI.showToast('Promotion status updated.');
        });
      });

      listEl.querySelectorAll('[data-promo-del]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var pid = btn.getAttribute('data-promo-del');
          global.DaraGoUI.openModal({
            title: 'Delete Promotion',
            subtitle: 'Confirm deletion',
            bodyHtml: '<p class="dg-body-md mb-0">Delete promotion <code>' + esc(pid) + '</code>?</p>',
            confirmText: 'Delete',
            cancelText: 'Cancel',
            onConfirm: function (modal) {
              global.DaraGoState.deletePromotion(pid);
              modal.hide();
              render();
              global.DaraGoUI.showToast('Promotion deleted.');
            }
          });
        });
      });
    }

    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeFilter = btn.getAttribute('data-hero-filter') || 'all';
        filterBtns.forEach(function (b) { b.classList.toggle('active', b === btn); });
        render();
      });
    });

    if (searchEl) searchEl.addEventListener('input', render);
    render();
  }

  /* ------------------------------------------------------------------------
     2 & 3. CREATE PROMOTION / EDIT PROMOTION
     ------------------------------------------------------------------------ */
  function initCreatePromotion() {
    if (!global.DaraGoAdmin.requireAdminAuth()) return;
    global.DaraGoAdmin.mountAdminShell('hero');

    var form = document.getElementById('createPromoForm');
    var errEl = document.getElementById('promoFormError');
    bindImagePreview(document.getElementById('promoImage'), document.getElementById('promoImagePreview'));

    if (!form) return;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (errEl) errEl.classList.add('d-none');

      var res = global.DaraGoState.addPromotion({
        title: document.getElementById('promoTitle').value,
        description: document.getElementById('promoDesc').value,
        discountMessage: document.getElementById('promoDiscount').value,
        couponCode: document.getElementById('promoCoupon').value,
        discountAmount: document.getElementById('promoDiscountAmt').value,
        imageUrl: document.getElementById('promoImage').value,
        published: document.getElementById('promoPublished').checked,
        active: document.getElementById('promoActive').checked
      });
      if (!res.ok) {
        if (errEl) {
          errEl.textContent = res.message;
          errEl.classList.remove('d-none');
        }
        return;
      }
      global.location.href = 'hero-content.html';
    });
  }

  function initEditPromotion() {
    if (!global.DaraGoAdmin.requireAdminAuth()) return;
    global.DaraGoAdmin.mountAdminShell('hero');

    var params = new URLSearchParams(global.location.search);
    var pid = params.get('id');
    var promo = global.DaraGoState.getAllPromotions().find(function (p) { return p.promotionId === pid; });
    var form = document.getElementById('editPromoForm');
    var notFoundEl = document.getElementById('promoNotFound');
    var errEl = document.getElementById('promoFormError');

    if (!promo) {
      if (form) form.classList.add('d-none');
      if (notFoundEl) notFoundEl.classList.remove('d-none');
      return;
    }

    document.getElementById('promoTitle').value = promo.title || '';
    document.getElementById('promoDesc').value = promo.description || '';
    document.getElementById('promoDiscount').value = promo.discountMessage || '';
    document.getElementById('promoCoupon').value = promo.couponCode || '';
    document.getElementById('promoDiscountAmt').value = Number(promo.discountAmount) || 0;
    document.getElementById('promoImage').value = promo.imageUrl || '';
    document.getElementById('promoPublished').checked = Boolean(promo.published);
    document.getElementById('promoActive').checked = Boolean(promo.active);
    bindImagePreview(document.getElementById('promoImage'), document.getElementById('promoImagePreview'));

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (errEl) errEl.classList.add('d-none');

      var res = global.DaraGoState.updatePromotion(promo.promotionId, {
        title: document.getElementById('promoTitle').value,
        description: document.getElementById('promoDesc').value,
        discountMessage: document.getElementById('promoDiscount').value,
        couponCode: document.getElementById('promoCoupon').value,
        discountAmount: document.getElementById('promoDiscountAmt').value,
        imageUrl: document.getElementById('promoImage').value,
        published: document.getElementById('promoPublished').checked,
        active: document.getElementById('promoActive').checked
      });
      if (!res.ok) {
        if (errEl) {
          errEl.textContent = res.message;
          errEl.classList.remove('d-none');
        }
        return;
      }
      global.location.href = 'hero-content.html';
    });

    var delBtn = document.getElementById('deletePromoBtn');
    if (delBtn) {
      delBtn.addEventListener('click', function () {
        global.DaraGoUI.openModal({
          title: 'Delete Promotion',
          subtitle: 'Confirm deletion',
          bodyHtml: '<p class="dg-body-md mb-0">Delete promotion <strong>' + esc(promo.title) + '</strong>?</p>',
          confirmText: 'Delete',
          cancelText: 'Cancel',
          onConfirm: function (modal) {
            global.DaraGoState.deletePromotion(promo.promotionId);
            modal.hide();
            global.location.href = 'hero-content.html';
          }
        });
      });
    }
  }

  /* ------------------------------------------------------------------------
     4 & 5. ADMIN SETTLEMENTS & SETTLEMENT DETAILS
     ------------------------------------------------------------------------ */
  function initAdminSettlements() {
    if (!global.DaraGoAdmin.requireAdminAuth()) return;
    global.DaraGoAdmin.mountAdminShell('settlements');

    var listEl = document.getElementById('adminSettlementsList');
    var searchEl = document.getElementById('admSetSearch');
    var statusEl = document.getElementById('admSetStatusFilter');

    function render() {
      var state = global.DaraGoState.getState();
      var q = searchEl ? searchEl.value.trim().toLowerCase() : '';
      var sf = statusEl ? statusEl.value : 'All';

      var list = global.DaraGoState.getAllSettlements(state).filter(function (st) {
        var computed = global.DaraGoState.getSettlementComputedStatus(st);
        if (sf !== 'All' && computed !== sf) return false;
        if (q) {
          var sUname = global.DaraGoState.getSellerUsernameBySellerId(state, st.sellerId) || '';
          var hay = (st.settlementId + ' ' + st.orderId + ' ' + sUname).toLowerCase();
          if (hay.indexOf(q) === -1) return false;
        }
        return true;
      });

      if (!listEl) return;
      if (!list.length) {
        listEl.innerHTML = global.DaraGoUI.renderEmptyState({
          icon: 'account_balance_wallet',
          title: 'No settlement records',
          message: 'Settlement records are generated when customer orders include seller-owned products.'
        });
        return;
      }

      listEl.innerHTML = list.map(function (st) {
        var computed = global.DaraGoState.getSettlementComputedStatus(st);
        var seller = (state.sellers || []).find(function (x) { return x.sellerId === st.sellerId; });
        var sellerUname = global.DaraGoState.getSellerUsernameBySellerId(state, st.sellerId);
        var sellerRef = sellerUname ? '@' + sellerUname : (seller ? seller.storeLabel : 'Unavailable');
        var amtLabel = st.settlementAmount == null ? 'Unavailable' : fmt(st.settlementAmount);
        var canPay = st.ownerPaymentStatus !== 'Paid';

        return (
          '<article class="dg-card p-3 p-lg-4 d-flex flex-column gap-3">' +
            '<div class="d-flex flex-wrap justify-content-between align-items-center gap-2 border-bottom pb-2">' +
              '<div class="d-flex flex-wrap align-items-center gap-2">' +
                '<span class="font-mono-code fw-semibold">' + esc(st.settlementId) + '</span>' +
                '<span class="font-mono-code text-secondary">Order: ' + esc(st.orderId) + '</span>' +
                '<span class="font-mono-code text-secondary">Seller: ' + esc(sellerRef) + '</span>' +
              '</div>' +
              '<span class="dg-badge ' + (computed === 'Settlement Completed' ? 'dg-badge-success' : 'dg-badge-accent') + '">' + esc(computed) + '</span>' +
            '</div>' +
            '<div class="row g-3 align-items-center">' +
              '<div class="col-6 col-md-3"><div class="dg-label-sm text-secondary">Settlement Amount</div><div class="dg-body-md fw-semibold">' + esc(amtLabel) + '</div></div>' +
              '<div class="col-6 col-md-3"><div class="dg-label-sm text-secondary">Owner Payment</div><div class="dg-body-md fw-semibold">' + esc(st.ownerPaymentStatus) + '</div></div>' +
              '<div class="col-6 col-md-3"><div class="dg-label-sm text-secondary">Seller Confirmation</div><div class="dg-body-md fw-semibold">' + esc(st.sellerReceiptStatus) + '</div></div>' +
              '<div class="col-6 col-md-3 text-md-end d-flex flex-wrap gap-2 justify-content-md-end">' +
                (canPay ? '<button type="button" class="dg-btn dg-btn-primary dg-btn-sm" data-adm-pay="' + esc(st.settlementId) + '">Mark as Paid</button>' : '') +
                '<a href="settlement-details.html?id=' + encodeURIComponent(st.settlementId) + '" class="dg-btn dg-btn-outline dg-btn-sm">Details</a>' +
              '</div>' +
            '</div>' +
          '</article>'
        );
      }).join('');

      listEl.querySelectorAll('[data-adm-pay]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var sid = btn.getAttribute('data-adm-pay');
          var res = global.DaraGoState.markSettlementOwnerPaid(sid);
          if (!res.ok) {
            global.DaraGoUI.showToast(res.message, 'warning');
            return;
          }
          render();
          global.DaraGoUI.showToast('Owner payment marked as Paid for ' + sid + '.');
        });
      });
    }

    if (searchEl) searchEl.addEventListener('input', render);
    if (statusEl) statusEl.addEventListener('change', render);
    render();
  }

  function initAdminSettlementDetails() {
    if (!global.DaraGoAdmin.requireAdminAuth()) return;
    global.DaraGoAdmin.mountAdminShell('settlements');

    var params = new URLSearchParams(global.location.search);
    var sid = params.get('id');
    var mount = document.getElementById('admSettlementDetailsMount');
    if (!mount) return;

    function render() {
      var state = global.DaraGoState.getState();
      var st = global.DaraGoState.getAllSettlements(state).find(function (x) { return x.settlementId === sid; });
      if (!st) {
        mount.innerHTML = global.DaraGoUI.renderEmptyState({
          icon: 'account_balance_wallet',
          title: 'Settlement not found',
          message: 'No settlement record matches the provided ID.',
          actionLabel: 'Back to Settlements'
        });
        var b = mount.querySelector('[data-empty-action="true"]');
        if (b) b.addEventListener('click', function () { global.location.href = 'settlements.html'; });
        return;
      }

      var seller = (state.sellers || []).find(function (x) { return x.sellerId === st.sellerId; });
      var sellerUname = global.DaraGoState.getSellerUsernameBySellerId(state, st.sellerId);
      var computed = global.DaraGoState.getSettlementComputedStatus(st);
      var amtLabel = st.settlementAmount == null ? 'Unavailable' : fmt(st.settlementAmount);
      var canPay = st.ownerPaymentStatus !== 'Paid';

      mount.innerHTML =
        '<div class="dg-card p-4 d-flex flex-column gap-3">' +
          '<div class="d-flex flex-wrap justify-content-between align-items-center gap-2 border-bottom pb-2">' +
            '<h2 class="dg-headline-sm mb-0">Settlement ' + esc(st.settlementId) + '</h2>' +
            '<span class="dg-badge ' + (computed === 'Settlement Completed' ? 'dg-badge-success' : 'dg-badge-accent') + '">' + esc(computed) + '</span>' +
          '</div>' +
          '<div class="row g-3 dg-body-md">' +
            '<div class="col-6 col-md-4"><span class="dg-body-sm text-secondary d-block">Settlement ID</span><span class="font-mono-code">' + esc(st.settlementId) + '</span></div>' +
            '<div class="col-6 col-md-4"><span class="dg-body-sm text-secondary d-block">Order ID</span><span class="font-mono-code">' + esc(st.orderId) + '</span></div>' +
            '<div class="col-6 col-md-4"><span class="dg-body-sm text-secondary d-block">Seller Username</span><span class="font-mono-code">' + esc(sellerUname ? '@' + sellerUname : 'Unavailable') + '</span></div>' +
            '<div class="col-12 col-md-6"><span class="dg-body-sm text-secondary d-block">Seller Store</span><span>' + esc(seller ? seller.storeLabel : 'Unavailable') + '</span></div>' +
            '<div class="col-6 col-md-3"><span class="dg-body-sm text-secondary d-block">Order Amount</span><span class="tabular-nums fw-semibold">' + fmt(st.orderAmount) + '</span></div>' +
            '<div class="col-6 col-md-3"><span class="dg-body-sm text-secondary d-block">Settlement Amount</span><span class="fw-semibold">' + esc(amtLabel) + '</span></div>' +
            '<div class="col-6 col-md-4"><span class="dg-body-sm text-secondary d-block">Owner Payment Status</span><span class="dg-badge dg-badge-primary">' + esc(st.ownerPaymentStatus) + '</span></div>' +
            '<div class="col-6 col-md-4"><span class="dg-body-sm text-secondary d-block">Seller Receipt Confirmation</span><span class="dg-badge dg-badge-accent">' + esc(st.sellerReceiptStatus) + '</span></div>' +
            '<div class="col-6 col-md-4"><span class="dg-body-sm text-secondary d-block">Payment Date</span><span>' + fmtDate(st.paymentDate) + '</span></div>' +
          '</div>' +
          '<div class="border-top pt-3 d-flex flex-wrap align-items-center justify-content-between gap-2">' +
            '<span class="dg-body-sm text-secondary">Admin can mark Owner Payment as Paid. Seller Receipt Confirmation is controlled only by Seller.</span>' +
            (canPay
              ? '<button type="button" id="admMarkPaidBtn" class="dg-btn dg-btn-primary">Mark as Paid</button>'
              : '<span class="dg-badge dg-badge-success">Owner Payment Paid on ' + fmtDate(st.paymentDate) + '</span>') +
          '</div>' +
        '</div>';

      var payBtn = document.getElementById('admMarkPaidBtn');
      if (payBtn) {
        payBtn.addEventListener('click', function () {
          global.DaraGoUI.openModal({
            title: 'Confirm Owner Payment',
            subtitle: 'Settlement ' + st.settlementId,
            bodyHtml: '<p class="dg-body-md mb-0">Mark Owner Payment Status as <strong>Paid</strong> for Seller <code>' + esc(sellerUname ? '@' + sellerUname : 'seller') + '</code>? Seller Receipt Confirmation remains independent.</p>',
            confirmText: 'Confirm Paid',
            cancelText: 'Cancel',
            onConfirm: function (modal) {
              var res = global.DaraGoState.markSettlementOwnerPaid(st.settlementId);
              modal.hide();
              if (!res.ok) {
                global.DaraGoUI.showToast(res.message, 'warning');
                return;
              }
              global.DaraGoUI.showToast('Owner Payment marked as Paid.');
              render();
            }
          });
        });
      }
    }

    render();
  }

  /* ------------------------------------------------------------------------
     6. ADMIN SHIPMENTS
     ------------------------------------------------------------------------ */
  function initAdminShipments() {
    if (!global.DaraGoAdmin.requireAdminAuth()) return;
    global.DaraGoAdmin.mountAdminShell('shipments');

    var orderSelect = document.getElementById('admShipOrderSelect');
    var billEl = document.getElementById('admShipBillId');
    var trackingEl = document.getElementById('admShipTracking');
    var courierEl = document.getElementById('admShipCourier');
    var statusEl = document.getElementById('admShipStatus');
    var form = document.getElementById('admShipmentForm');
    var errEl = document.getElementById('admShipError');
    var listEl = document.getElementById('admShipmentsList');
    var searchEl = document.getElementById('admShipSearch');
    var filterStatusEl = document.getElementById('admShipStatusFilter');
    var scanBtn = document.getElementById('admBarcodeScanBtn');
    var scanNotice = document.getElementById('admBarcodeNotice');

    function syncForm(orderId) {
      var ord = global.DaraGoState.getAllOrdersForAdminShipments().find(function (o) { return o.orderId === orderId; });
      if (!ord) return;
      if (billEl) billEl.value = ord.billId || 'Unavailable';
      if (trackingEl) trackingEl.value = (ord.shippingId && ord.shippingId !== 'Unavailable') ? ord.shippingId : '';
      if (courierEl) courierEl.value = (ord.courierService && ord.courierService !== 'Unavailable') ? ord.courierService : '';
      if (statusEl) statusEl.value = ord.orderStatus || 'Order Placed';
    }

    function render() {
      var orders = global.DaraGoState.getAllOrdersForAdminShipments();
      if (orderSelect) {
        if (!orders.length) {
          orderSelect.innerHTML = '<option value="">No eligible orders</option>';
        } else {
          var prevVal = orderSelect.value;
          orderSelect.innerHTML = orders.map(function (o) {
            return '<option value="' + esc(o.orderId) + '">' + esc(o.orderId) + ' (' + esc(o.orderStatus) + ')</option>';
          }).join('');
          if (prevVal && orders.some(function (o) { return o.orderId === prevVal; })) {
            orderSelect.value = prevVal;
          }
          syncForm(orderSelect.value);
        }
      }

      var q = searchEl ? searchEl.value.trim().toLowerCase() : '';
      var sf = filterStatusEl ? filterStatusEl.value : 'All';
      var filtered = orders.filter(function (o) {
        if (sf !== 'All' && o.orderStatus !== sf) return false;
        if (q) {
          var hay = (o.orderId + ' ' + (o.billId || '') + ' ' + (o.shippingId || '') + ' ' + (o.courierService || '')).toLowerCase();
          if (hay.indexOf(q) === -1) return false;
        }
        return true;
      });

      if (listEl) {
        if (!filtered.length) {
          listEl.innerHTML = global.DaraGoUI.renderEmptyState({
            icon: 'local_shipping',
            title: 'No shipments found',
            message: 'Eligible customer orders will appear here.'
          });
        } else {
          listEl.innerHTML = filtered.map(function (o) {
            var sellerNames = (o.items || []).map(function (i) {
              if (!i.sellerId) return null;
              var u = global.DaraGoState.getSellerUsernameBySellerId(null, i.sellerId);
              return u ? '@' + u : 'Seller';
            }).filter(Boolean);
            var uniqSellers = sellerNames.filter(function (v, idx, arr) { return arr.indexOf(v) === idx; }).join(', ') || 'Admin';
            return (
              '<article class="dg-card p-3 d-flex flex-column gap-2">' +
                '<div class="d-flex flex-wrap justify-content-between align-items-center gap-2">' +
                  '<span class="font-mono-code fw-semibold">' + esc(o.orderId) + '</span>' +
                  '<span class="dg-badge dg-badge-primary">' + esc(o.orderStatus) + '</span>' +
                '</div>' +
                '<div class="dg-body-sm text-secondary">Bill: <span class="font-mono-code">' + esc(o.billId) + '</span> &bull; Tracking: <span class="font-mono-code">' + esc(o.shippingId) + '</span></div>' +
                '<div class="dg-body-sm text-secondary">Seller: ' + esc(uniqSellers) + ' &bull; Courier: ' + esc(o.courierService) + ' &bull; Payment: ' + esc(o.paymentStatus) + '</div>' +
                '<div><button type="button" class="dg-btn dg-btn-outline dg-btn-sm" data-adm-load-ship="' + esc(o.orderId) + '">Load in Form</button></div>' +
              '</article>'
            );
          }).join('');

          listEl.querySelectorAll('[data-adm-load-ship]').forEach(function (b) {
            b.addEventListener('click', function () {
              var oid = b.getAttribute('data-adm-load-ship');
              if (orderSelect) orderSelect.value = oid;
              syncForm(oid);
            });
          });
        }
      }
    }

    if (orderSelect) orderSelect.addEventListener('change', function () { syncForm(orderSelect.value); });
    if (searchEl) searchEl.addEventListener('input', render);
    if (filterStatusEl) filterStatusEl.addEventListener('change', render);
    if (scanBtn && scanNotice) {
      scanBtn.addEventListener('click', function () {
        scanNotice.classList.remove('d-none');
        global.DaraGoUI.showToast('Camera barcode scanner is not connected.', 'warning');
      });
    }

    var shiprocketLink = document.getElementById('admShiprocketLink');
    if (shiprocketLink) {
      shiprocketLink.addEventListener('click', function (e) {
        e.preventDefault();
        global.DaraGoUI.showToast('Shiprocket API is not available in this prototype.', 'warning');
      });
    }

    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        if (errEl) errEl.classList.add('d-none');
        var res = global.DaraGoState.updateAdminShipment(orderSelect.value, {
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
        global.DaraGoUI.showToast('Admin shipment updated across Customer & Seller order records.');
        render();
      });
    }

    render();
  }

  /* ------------------------------------------------------------------------
     7. ADMIN NOTIFICATIONS
     ------------------------------------------------------------------------ */
  function initAdminNotifications() {
    if (!global.DaraGoAdmin.requireAdminAuth()) return;
    global.DaraGoAdmin.mountAdminShell('notifications');

    var listEl = document.getElementById('admNotificationsList');
    var filterEl = document.getElementById('admNotifFilter');
    var markAllBtn = document.getElementById('admMarkAllReadBtn');

    function render() {
      var cat = filterEl ? filterEl.value : 'All';
      var list = global.DaraGoState.getAdminNotifications().filter(function (n) {
        return cat === 'All' || n.category === cat;
      });
      if (!listEl) return;
      if (!list.length) {
        listEl.innerHTML = global.DaraGoUI.renderEmptyState({
          icon: 'notifications_off',
          title: 'No admin notifications',
          message: 'No notifications match the selected category.'
        });
        return;
      }

      listEl.innerHTML = list.map(function (n) {
        return (
          '<article class="dg-card p-3 d-flex flex-column gap-2" style="' + (n.read ? '' : 'border-color:var(--dg-primary);background:var(--dg-surface-low);') + '">' +
            '<div class="d-flex align-items-start justify-content-between gap-2">' +
              '<div>' +
                '<div class="dg-label-sm text-secondary">' + esc(n.category) + ' &bull; ' + fmtDate(n.date) + '</div>' +
                '<h2 class="dg-title-md mb-0">' + esc(n.title) + '</h2>' +
              '</div>' +
              '<div class="d-flex align-items-center gap-2">' +
                '<span class="dg-badge ' + (n.read ? 'dg-badge-primary' : 'dg-badge-accent') + '">' + (n.read ? 'Read' : 'Unread') + '</span>' +
                (!n.read ? '<button type="button" class="dg-btn dg-btn-outline dg-btn-sm" data-adm-nread="' + esc(n.notificationId) + '">Mark as Read</button>' : '') +
              '</div>' +
            '</div>' +
            '<p class="dg-body-md text-secondary mb-0">' + esc(n.message) + '</p>' +
          '</article>'
        );
      }).join('');

      listEl.querySelectorAll('[data-adm-nread]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          global.DaraGoState.markAdminNotificationRead(btn.getAttribute('data-adm-nread'));
          render();
        });
      });
    }

    if (filterEl) filterEl.addEventListener('change', render);
    if (markAllBtn) {
      markAllBtn.addEventListener('click', function () {
        global.DaraGoState.markAllAdminNotificationsRead();
        render();
        global.DaraGoUI.showToast('All admin notifications marked as read.');
      });
    }

    render();
  }

  global.DaraGoAdminOps = {
    initHeroContent: initHeroContent,
    initCreatePromotion: initCreatePromotion,
    initEditPromotion: initEditPromotion,
    initAdminSettlements: initAdminSettlements,
    initAdminSettlementDetails: initAdminSettlementDetails,
    initAdminShipments: initAdminShipments,
    initAdminNotifications: initAdminNotifications
  };
})(window);
