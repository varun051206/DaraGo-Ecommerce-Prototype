/**
 * DaraGo Prototype — Reusable UI Helpers (Bootstrap 5 + Vanilla JS)
 */
(function (global) {
  'use strict';

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatCurrency(amount) {
    var num = Number(amount) || 0;
    return '₹' + num.toFixed(2);
  }

  function renderStatusBadge(label, variant) {
    var v = variant || 'primary';
    return '<span class="dg-badge dg-badge-' + escapeHtml(v) + '" role="status">' + escapeHtml(label) + '</span>';
  }

  function renderNoticeBanner(message, variant) {
    var v = variant === 'warning' ? 'warning' : 'info';
    var icon = v === 'warning' ? 'database_off' : 'info';
    return (
      '<div class="dg-alert dg-alert-' + v + '" role="alert">' +
        '<div class="d-flex align-items-center gap-2">' +
          '<span class="material-symbols-outlined fs-5" aria-hidden="true">' + icon + '</span>' +
          '<span class="dg-body-md fw-semibold">' + escapeHtml(message) + '</span>' +
        '</div>' +
      '</div>'
    );
  }

  function renderEmptyState(opts) {
    var o = opts || {};
    var icon = escapeHtml(o.icon || 'inventory_2');
    var title = escapeHtml(o.title || 'No records available');
    var message = escapeHtml(o.message || 'Database not connected. Prototype placeholder state.');
    var actionBtn = o.actionLabel
      ? '<button type="button" class="dg-btn dg-btn-primary" data-empty-action="true">' + escapeHtml(o.actionLabel) + '</button>'
      : '';
    return (
      '<div class="dg-empty-state">' +
        '<div class="rounded-circle d-flex align-items-center justify-content-center" style="width:48px;height:48px;background:var(--dg-primary-container);color:var(--dg-primary);">' +
          '<span class="material-symbols-outlined" aria-hidden="true">' + icon + '</span>' +
        '</div>' +
        '<div>' +
          '<h3 class="dg-headline-sm mb-1">' + title + '</h3>' +
          '<p class="dg-body-md text-secondary mb-0">' + message + '</p>' +
        '</div>' +
        actionBtn +
      '</div>'
    );
  }

  function ensureToastContainer() {
    var container = document.getElementById('dgToastContainer');
    if (!container) {
      container = document.createElement('div');
      container.id = 'dgToastContainer';
      container.className = 'toast-container position-fixed bottom-0 end-0 p-3 dg-toast-container';
      document.body.appendChild(container);
    }
    return container;
  }

  function showToast(message, variant) {
    var container = ensureToastContainer();
    var v = variant || 'primary';
    var toastEl = document.createElement('div');
    toastEl.className = 'toast align-items-center border-0 show';
    toastEl.setAttribute('role', 'status');
    toastEl.setAttribute('aria-live', 'polite');
    toastEl.style.backgroundColor = v === 'warning' ? 'var(--dg-warning-container)' : 'var(--dg-deep-purple)';
    toastEl.style.color = v === 'warning' ? 'var(--dg-on-warning-container)' : 'var(--dg-white)';
    toastEl.style.borderRadius = 'var(--dg-radius-md)';

    toastEl.innerHTML =
      '<div class="d-flex align-items-center justify-content-between px-3 py-2 gap-2">' +
        '<div class="dg-body-md fw-semibold">' + escapeHtml(message) + '</div>' +
        '<button type="button" class="btn-close ' + (v === 'warning' ? '' : 'btn-close-white') + ' ms-2" aria-label="Close"></button>' +
      '</div>';

    container.appendChild(toastEl);

    var closeBtn = toastEl.querySelector('.btn-close');
    if (closeBtn) {
      closeBtn.addEventListener('click', function () {
        toastEl.remove();
      });
    }

    setTimeout(function () {
      if (toastEl.parentNode) toastEl.remove();
    }, 3200);
  }

  function openModal(opts) {
    var o = opts || {};
    var modalId = 'dgSharedModal';
    var existing = document.getElementById(modalId);
    if (existing) existing.remove();

    var wrapper = document.createElement('div');
    wrapper.innerHTML =
      '<div class="modal fade" id="' + modalId + '" tabindex="-1" aria-labelledby="' + modalId + 'Title" aria-hidden="true">' +
        '<div class="modal-dialog modal-dialog-centered">' +
          '<div class="modal-content dg-modal-content">' +
            '<div class="modal-header border-bottom">' +
              '<div>' +
                '<h2 class="modal-title dg-headline-sm mb-0" id="' + modalId + 'Title">' + escapeHtml(o.title || 'Prototype Dialog') + '</h2>' +
                (o.subtitle ? '<p class="dg-body-sm text-secondary mb-0 mt-1">' + escapeHtml(o.subtitle) + '</p>' : '') +
              '</div>' +
              '<button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>' +
            '</div>' +
            '<div class="modal-body">' + (o.bodyHtml || '') + '</div>' +
            '<div class="modal-footer bg-light border-top">' +
              (o.cancelText !== null ? '<button type="button" class="dg-btn dg-btn-outline dg-btn-sm" data-bs-dismiss="modal">' + escapeHtml(o.cancelText || 'Close') + '</button>' : '') +
              (o.confirmText ? '<button type="button" class="dg-btn dg-btn-primary dg-btn-sm" id="' + modalId + 'Confirm">' + escapeHtml(o.confirmText) + '</button>' : '') +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';

    document.body.appendChild(wrapper.firstElementChild);
    var modalEl = document.getElementById(modalId);
    var bsModal = new global.bootstrap.Modal(modalEl);

    if (o.confirmText && typeof o.onConfirm === 'function') {
      document.getElementById(modalId + 'Confirm').addEventListener('click', function () {
        o.onConfirm(bsModal);
      });
    }

    modalEl.addEventListener('hidden.bs.modal', function () {
      modalEl.remove();
    });

    bsModal.show();
    return bsModal;
  }

  function bindFormValidation(formEl, onValidSubmit) {
    if (!formEl) return;
    formEl.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!formEl.checkValidity()) {
        formEl.classList.add('was-validated');
        return;
      }
      if (typeof onValidSubmit === 'function') {
        onValidSubmit(new FormData(formEl), formEl);
      }
    });
  }

  global.DaraGoUI = {
    escapeHtml: escapeHtml,
    formatCurrency: formatCurrency,
    renderStatusBadge: renderStatusBadge,
    renderNoticeBanner: renderNoticeBanner,
    renderEmptyState: renderEmptyState,
    showToast: showToast,
    openModal: openModal,
    bindFormValidation: bindFormValidation
  };
})(window);
