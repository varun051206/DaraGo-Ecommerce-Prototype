/**
 * DaraGo Prototype — Cart & Checkout Flow (Batch 3)
 * Handles Shopping Cart, Address Confirmation, Razorpay-only Payment Selection,
 * Payment Success (idempotent order creation), and Payment Failure.
 */
(function (global) {
  'use strict';

  function esc(val) {
    return global.DaraGoUI.escapeHtml(val);
  }

  function fmt(val) {
    return global.DaraGoUI.formatCurrency(val);
  }

  /* ------------------------------------------------------------------------
     1. SHOPPING CART
     ------------------------------------------------------------------------ */
  function initCart() {
    var listEl = document.getElementById('cartItemsList');
    var emptyEl = document.getElementById('cartEmptyState');
    var summaryPanel = document.getElementById('cartSummaryAside');
    var subtotalEl = document.getElementById('summarySubtotal');
    var discountEl = document.getElementById('summaryDiscount');
    var totalEl = document.getElementById('summaryTotal');
    var couponInput = document.getElementById('couponInput');
    var applyCouponBtn = document.getElementById('applyCouponBtn');
    var couponFeedback = document.getElementById('couponFeedback');
    var proceedBtn = document.getElementById('proceedToBuyBtn');

    function renderCart() {
      var state = global.DaraGoState.getState();
      var cart = state.cart || [];

      if (!cart.length) {
        if (listEl) listEl.innerHTML = '';
        if (emptyEl) emptyEl.classList.remove('d-none');
        if (summaryPanel) summaryPanel.classList.add('d-none');
        global.DaraGoLayout.updateCartBadges();
        return;
      }

      if (emptyEl) emptyEl.classList.add('d-none');
      if (summaryPanel) summaryPanel.classList.remove('d-none');

      if (listEl) {
        listEl.innerHTML = cart.map(function (item) {
          var isWholesale = (item.productType || item.catalogType) === 'Wholesale';
          var badgeClass = isWholesale ? 'dg-badge-accent' : 'dg-badge-primary';
          var typeLabel = isWholesale ? 'Wholesale' : 'Retail';
          var lineTotal = (Number(item.price) || 0) * (Number(item.quantity) || 1);
          return (
            '<article class="dg-card p-3 d-flex flex-column flex-sm-row align-items-start align-items-sm-center gap-3">' +
              '<a href="product-details.html?id=' + encodeURIComponent(item.productId) + '" class="dg-img-placeholder rounded-3 border flex-shrink-0" style="width:96px;height:96px;">' +
                '<span class="material-symbols-outlined" style="font-size:24px;color:var(--dg-primary);" aria-hidden="true">image_not_supported</span>' +
                '<span class="dg-body-sm text-secondary">Image not available</span>' +
              '</a>' +
              '<div class="flex-grow-1 min-w-0 d-flex flex-column gap-1">' +
                '<div class="d-flex flex-wrap align-items-center gap-2">' +
                  '<span class="dg-badge ' + badgeClass + '">' + typeLabel + '</span>' +
                  '<span class="font-mono-code text-secondary">' + esc(item.sku) + '</span>' +
                '</div>' +
                '<a href="product-details.html?id=' + encodeURIComponent(item.productId) + '" class="text-decoration-none"><h2 class="dg-title-md mb-0">' + esc(item.title) + '</h2></a>' +
                '<div class="dg-body-sm text-secondary tabular-nums">Unit: ' + fmt(item.price) + ' &bull; Line: <strong>' + fmt(lineTotal) + '</strong></div>' +
              '</div>' +
              '<div class="d-flex align-items-center gap-2 align-self-end align-self-sm-center">' +
                '<div class="dg-qty-stepper">' +
                  '<button type="button" data-qty-dec="' + esc(item.productId) + '" aria-label="Decrease quantity"><span class="material-symbols-outlined" style="font-size:18px;">remove</span></button>' +
                  '<span>' + item.quantity + '</span>' +
                  '<button type="button" data-qty-inc="' + esc(item.productId) + '" aria-label="Increase quantity"><span class="material-symbols-outlined" style="font-size:18px;">add</span></button>' +
                '</div>' +
                '<button type="button" class="dg-btn dg-btn-outline dg-btn-sm text-danger" data-remove-item="' + esc(item.productId) + '" aria-label="Remove product">' +
                  '<span class="material-symbols-outlined" style="font-size:18px;">delete</span>' +
                '</button>' +
              '</div>' +
            '</article>'
          );
        }).join('');

        listEl.querySelectorAll('[data-qty-dec]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            global.DaraGoState.updateCartItemQty(btn.getAttribute('data-qty-dec'), -1);
            renderCart();
          });
        });
        listEl.querySelectorAll('[data-qty-inc]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            global.DaraGoState.updateCartItemQty(btn.getAttribute('data-qty-inc'), 1);
            renderCart();
          });
        });
        listEl.querySelectorAll('[data-remove-item]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            global.DaraGoState.removeCartItem(btn.getAttribute('data-remove-item'));
            renderCart();
            global.DaraGoUI.showToast('Item removed from cart.');
          });
        });
      }

      var totals = global.DaraGoState.getCartTotals(state);
      if (subtotalEl) subtotalEl.textContent = fmt(totals.subtotal);
      if (discountEl) discountEl.textContent = '-' + fmt(totals.discount);
      if (totalEl) totalEl.textContent = fmt(totals.total);

      global.DaraGoLayout.updateCartBadges();
    }

    if (applyCouponBtn && couponInput) {
      applyCouponBtn.addEventListener('click', function () {
        var code = couponInput.value.trim().toUpperCase();
        var state = global.DaraGoState.getState();
        var activePromos = global.DaraGoState.getActivePromotions(state);

        var matchedPromo = activePromos.find(function (p) {
          return p.couponCode && String(p.couponCode).toUpperCase() === code;
        });

        if (!code) {
          if (couponFeedback) {
            couponFeedback.innerHTML = '<div class="dg-badge dg-badge-error">Please enter a coupon code.</div>';
          }
          return;
        }

        if (matchedPromo) {
          var discountAmount = Number(matchedPromo.discountAmount) || 0;
          state.appliedCoupon = {
            code: matchedPromo.couponCode,
            discountAmount: discountAmount
          };
          global.DaraGoState.saveState(state);
          if (couponFeedback) {
            couponFeedback.innerHTML = '<div class="dg-badge dg-badge-success">Coupon ' + esc(matchedPromo.couponCode) + ' applied.</div>';
          }
          renderCart();
        } else {
          state.appliedCoupon = null;
          global.DaraGoState.saveState(state);
          if (couponFeedback) {
            couponFeedback.innerHTML = '<div class="dg-badge dg-badge-error">Invalid or inactive coupon code. Only Admin-published active coupons are accepted.</div>';
          }
          renderCart();
        }
      });
    }

    if (proceedBtn) {
      proceedBtn.addEventListener('click', function () {
        var state = global.DaraGoState.getState();
        if (!state.cart.length) {
          global.DaraGoUI.showToast('Your cart is empty.', 'warning');
          return;
        }
        if (state.customerAuth && state.customerAuth.isLoggedIn) {
          global.location.href = 'checkout-address.html';
        } else {
          global.location.href = 'login.html?redirect=checkout-address.html';
        }
      });
    }

    renderCart();
  }

  /* ------------------------------------------------------------------------
     2. ADDRESS CONFIRMATION
     ------------------------------------------------------------------------ */
  function initAddressConfirmation() {
    var state = global.DaraGoState.getState();
    if (!state.customerAuth || !state.customerAuth.isLoggedIn) {
      global.location.href = 'login.html?redirect=checkout-address.html';
      return;
    }
    if (!state.cart.length) {
      global.location.href = 'cart.html';
      return;
    }

    var form = document.getElementById('addressConfirmForm');
    var fields = {
      fullName: document.getElementById('addrName'),
      phone: document.getElementById('addrPhone'),
      house: document.getElementById('addrHouse'),
      street: document.getElementById('addrStreet'),
      city: document.getElementById('addrCity'),
      stateName: document.getElementById('addrState'),
      pinCode: document.getElementById('addrPin')
    };
    var errorEl = document.getElementById('addrError');

    var initialAddr = state.checkoutAddress;
    if (!initialAddr && state.customerAuth && state.customerAuth.userId) {
      var saved = global.DaraGoState.getCustomerAddresses(state.customerAuth.userId, state);
      initialAddr = saved.find(function (a) { return a.isDefault; }) || saved[0] || null;
    }

    if (initialAddr) {
      Object.keys(fields).forEach(function (k) {
        if (fields[k] && initialAddr[k]) {
          fields[k].value = initialAddr[k];
        }
      });
    }

    function syncPreview() {
      var sumName = document.getElementById('sumName');
      var sumPhone = document.getElementById('sumPhone');
      var sumLine1 = document.getElementById('sumLine1');
      var sumLine2 = document.getElementById('sumLine2');

      if (sumName) sumName.textContent = (fields.fullName.value.trim()) || 'Recipient Name';
      if (sumPhone) sumPhone.textContent = (fields.phone.value.trim()) || 'Phone Number';
      if (sumLine1) sumLine1.textContent = (fields.house.value.trim() || 'House/Door No.') + ', ' + (fields.street.value.trim() || 'Street/Area');
      if (sumLine2) sumLine2.textContent = (fields.city.value.trim() || 'City') + ', ' + (fields.stateName.value.trim() || 'State') + ' - ' + (fields.pinCode.value.trim() || 'PIN Code');
    }

    Object.keys(fields).forEach(function (k) {
      if (fields[k]) fields[k].addEventListener('input', syncPreview);
    });
    syncPreview();

    var totals = global.DaraGoState.getCartTotals(state);
    var countEl = document.getElementById('addrItemCount');
    var payableEl = document.getElementById('addrPayableTotal');
    if (countEl) countEl.textContent = global.DaraGoState.getCartCount(state) + ' item(s)';
    if (payableEl) payableEl.textContent = fmt(totals.total);

    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var missing = Object.keys(fields).some(function (k) {
          return !fields[k] || !fields[k].value.trim();
        });
        if (missing) {
          if (errorEl) errorEl.classList.remove('d-none');
          return;
        }
        if (errorEl) errorEl.classList.add('d-none');

        var nextState = global.DaraGoState.getState();
        nextState.checkoutAddress = {
          fullName: fields.fullName.value.trim(),
          phone: fields.phone.value.trim(),
          house: fields.house.value.trim(),
          street: fields.street.value.trim(),
          city: fields.city.value.trim(),
          stateName: fields.stateName.value.trim(),
          pinCode: fields.pinCode.value.trim()
        };
        global.DaraGoState.saveState(nextState);
        global.location.href = 'checkout-payment.html';
      });
    }
  }

  /* ------------------------------------------------------------------------
     3. PAYMENT SELECTION (Razorpay-only simulated)
     ------------------------------------------------------------------------ */
  function initPaymentSelection() {
    var state = global.DaraGoState.getState();
    if (!state.customerAuth || !state.customerAuth.isLoggedIn) {
      global.location.href = 'login.html?redirect=checkout-address.html';
      return;
    }
    if (!state.cart.length) {
      global.location.href = 'cart.html';
      return;
    }
    if (!state.checkoutAddress) {
      global.location.href = 'checkout-address.html';
      return;
    }

    var totals = global.DaraGoState.getCartTotals(state);
    var totalEl = document.getElementById('paymentOrderTotal');
    var addrEl = document.getElementById('paymentAddressPreview');
    var payNowBtn = document.getElementById('payNowRazorpayBtn');
    var simFailBtn = document.getElementById('simulateFailureBtn');

    if (totalEl) totalEl.textContent = fmt(totals.total);
    if (addrEl) {
      var a = state.checkoutAddress;
      addrEl.textContent = a.fullName + ' • ' + a.house + ', ' + a.street + ', ' + a.city + ', ' + a.stateName + ' - ' + a.pinCode;
    }

    if (payNowBtn) {
      payNowBtn.addEventListener('click', function () {
        var s = global.DaraGoState.getState();
        s.pendingPayment = {
          token: 'PAY-' + Date.now(),
          gateway: 'Razorpay (Simulated)'
        };
        global.DaraGoState.saveState(s);
        global.location.href = 'payment-success.html';
      });
    }

    if (simFailBtn) {
      simFailBtn.addEventListener('click', function () {
        var s = global.DaraGoState.getState();
        s.pendingPayment = null;
        global.DaraGoState.saveState(s);
        global.location.href = 'payment-failure.html';
      });
    }
  }

  /* ------------------------------------------------------------------------
     4. PAYMENT SUCCESS (Idempotent)
     ------------------------------------------------------------------------ */
  function initPaymentSuccess() {
    var order = global.DaraGoState.createOrderFromPendingPayment();
    global.DaraGoLayout.updateCartBadges();

    var orderIdEl = document.getElementById('successOrderId');
    var amountEl = document.getElementById('successPaidAmount');
    var viewOrderBtn = document.getElementById('viewOrderBtn');

    if (order) {
      if (orderIdEl) orderIdEl.textContent = order.orderId;
      if (amountEl) amountEl.textContent = fmt(order.total);
    } else {
      if (orderIdEl) orderIdEl.textContent = 'No active order';
    }

    if (viewOrderBtn) {
      viewOrderBtn.addEventListener('click', function () {
        if (order && order.orderId) {
          global.location.href = 'order-details.html?id=' + encodeURIComponent(order.orderId);
        } else {
          global.location.href = 'my-orders.html';
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     5. PAYMENT FAILURE
     ------------------------------------------------------------------------ */
  function initPaymentFailure() {
    global.DaraGoLayout.updateCartBadges();
  }

  global.DaraGoCheckout = {
    initCart: initCart,
    initAddressConfirmation: initAddressConfirmation,
    initPaymentSelection: initPaymentSelection,
    initPaymentSuccess: initPaymentSuccess,
    initPaymentFailure: initPaymentFailure
  };
})(window);
