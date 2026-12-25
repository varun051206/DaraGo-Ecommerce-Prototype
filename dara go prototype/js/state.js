/**
 * DaraGo Prototype — Centralized Demo State (localStorage)
 * NOTE: Client-side demo persistence only. Not a real database,
 * authentication service, payment gateway, or shipment backend.
 */
(function (global) {
  'use strict';

  var STORAGE_KEY = 'darago_prototype_state_v1';

  var DEFAULT_STATE = {
    meta: {
      prototypeMode: true,
      dbConnected: false,
      dbNotice: 'Database not connected',
      activeRole: 'Demo User',
      activeUserId: 'USR-1001',
      activeSellerId: 'SEL-2001',
      lastUpdated: '2026-12-25T00:00:00Z'
    },
    roles: {
      demoUser: {
        roleLabel: 'Demo User',
        defaultUserId: 'USR-1001'
      },
      demoSeller: {
        roleLabel: 'Demo Seller',
        defaultSellerId: 'SEL-2001'
      },
      admin: {
        roleLabel: 'Admin',
        adminId: 'ADM-001'
      }
    },
    users: [
      {
        userId: 'USR-1001',
        username: 'demouser01',
        roleLabel: 'Demo User',
        fullName: 'Demo User 01',
        email: 'demouser@darago.demo',
        mobile: '9000000001',
        password: 'DemoUser@123',
        passwordLastUpdated: null,
        sellerStatus: 'None',
        sellerId: null
      },
      {
        userId: 'USR-1002',
        username: 'demoseller01',
        roleLabel: 'Demo User',
        fullName: 'Demo User 02',
        email: 'demoselleruser@darago.demo',
        mobile: '9000000002',
        password: 'DemoUser@123',
        passwordLastUpdated: null,
        sellerStatus: 'Active',
        sellerId: 'SEL-2001'
      }
    ],
    customerAuth: {
      isLoggedIn: false,
      userId: null,
      username: null,
      email: null,
      fullName: null
    },
    sellerAuth: {
      isLoggedIn: false,
      userId: null,
      username: null,
      sellerId: null
    },
    adminAuth: {
      isLoggedIn: false,
      adminId: null,
      username: null
    },
    sellers: [
      {
        sellerId: 'SEL-2001',
        userId: 'USR-1002',
        username: 'demoseller01',
        roleLabel: 'Demo Seller',
        storeLabel: 'Demo Seller Store 01',
        status: 'Active'
      }
    ],
    sellerInvitations: [
      {
        invitationId: 'INV-1001',
        userId: 'USR-1001',
        username: 'demouser01',
        mobile: '9000000001',
        status: 'Pending', // Pending | Accepted | Rejected
        invitedBy: 'ADM-001',
        createdAt: '2026-12-25T08:00:00Z'
      }
    ],
    settlements: [],
    sellerNotifications: {
      'SEL-2001': [
        {
          notificationId: 'SNTF-SYS-2001',
          sellerId: 'SEL-2001',
          category: 'System Notifications',
          title: 'Seller Portal Active',
          message: 'Database not connected. Seller orders, shipments, and settlements are stored in browser localStorage.',
          read: false,
          date: '2026-12-25T08:00:00Z'
        }
      ]
    },
    adminNotifications: [
      {
        notificationId: 'ANTF-SYS-001',
        category: 'System notifications',
        title: 'Admin Portal Ready',
        message: 'Database not connected. Promotions, settlements, and shipments are stored in browser localStorage.',
        read: false,
        date: '2026-12-25T08:00:00Z'
      }
    ],
    products: [
      {
        productId: 'PRD-001',
        sku: 'SKU-001',
        title: 'Lorem ipsum retail 01',
        description: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Demo retail product.',
        productType: 'Retail',
        catalogType: 'Retail',
        category: 'Category A',
        price: 399.0,
        moq: 1,
        stock: 25,
        published: true,
        inStock: true,
        ownerType: 'Seller',
        sellerId: 'SEL-2001',
        badge: 'Retail',
        imageUrl: '',
        imageAvailable: false
      },
      {
        productId: 'PRD-002',
        sku: 'SKU-002',
        title: 'Lorem ipsum retail 02',
        description: 'Sed do eiusmod tempor incididunt ut labore et dolore. Demo retail product.',
        productType: 'Retail',
        catalogType: 'Retail',
        category: 'Category B',
        price: 899.0,
        moq: 1,
        stock: 40,
        published: true,
        inStock: true,
        ownerType: 'Admin',
        sellerId: null,
        badge: 'Retail',
        imageUrl: '',
        imageAvailable: false
      },
      {
        productId: 'PRD-003',
        sku: 'SKU-003',
        title: 'Lorem ipsum retail 03',
        description: 'Ut enim ad minim veniam, quis nostrud exercitation. Demo retail product.',
        productType: 'Retail',
        catalogType: 'Retail',
        category: 'Category C',
        price: 1499.0,
        moq: 1,
        stock: 18,
        published: true,
        inStock: true,
        ownerType: 'Seller',
        sellerId: 'SEL-2001',
        badge: 'Retail',
        imageUrl: '',
        imageAvailable: false
      },
      {
        productId: 'PRD-004',
        sku: 'SKU-004',
        title: 'Lorem ipsum retail 04',
        description: 'Duis aute irure dolor in reprehenderit in voluptate. Demo retail product.',
        productType: 'Retail',
        catalogType: 'Retail',
        category: 'Category D',
        price: 2299.0,
        moq: 1,
        stock: 12,
        published: true,
        inStock: true,
        ownerType: 'Admin',
        sellerId: null,
        badge: 'Retail',
        imageUrl: '',
        imageAvailable: false
      },
      {
        productId: 'PRD-005',
        sku: 'SKU-005',
        title: 'Lorem ipsum bulk 01',
        description: 'Lorem ipsum dolor sit amet, wholesale pack placeholder. Demo wholesale product.',
        productType: 'Wholesale',
        catalogType: 'Wholesale',
        category: 'Category A',
        price: 6500.0,
        moq: 10,
        stock: 100,
        published: true,
        inStock: true,
        ownerType: 'Seller',
        sellerId: 'SEL-2001',
        badge: 'Wholesale',
        imageUrl: '',
        imageAvailable: false
      },
      {
        productId: 'PRD-006',
        sku: 'SKU-006',
        title: 'Lorem ipsum bulk 02',
        description: 'Consectetur adipiscing elit, wholesale unit placeholder. Demo wholesale product.',
        productType: 'Wholesale',
        catalogType: 'Wholesale',
        category: 'Category B',
        price: 12500.0,
        moq: 20,
        stock: 80,
        published: true,
        inStock: true,
        ownerType: 'Admin',
        sellerId: null,
        badge: 'Wholesale',
        imageUrl: '',
        imageAvailable: false
      },
      {
        productId: 'PRD-007',
        sku: 'SKU-007',
        title: 'Lorem ipsum bulk 03',
        description: 'Sed do eiusmod tempor incididunt, bulk placeholder. Demo wholesale product.',
        productType: 'Wholesale',
        catalogType: 'Wholesale',
        category: 'Category C',
        price: 19500.0,
        moq: 25,
        stock: 60,
        published: true,
        inStock: true,
        ownerType: 'Seller',
        sellerId: 'SEL-2001',
        badge: 'Wholesale',
        imageUrl: '',
        imageAvailable: false
      },
      {
        productId: 'PRD-008',
        sku: 'SKU-008',
        title: 'Lorem ipsum bulk 04',
        description: 'Ut enim ad minim veniam, wholesale placeholder. Demo wholesale product.',
        productType: 'Wholesale',
        catalogType: 'Wholesale',
        category: 'Category D',
        price: 27500.0,
        moq: 50,
        stock: 120,
        published: true,
        inStock: true,
        ownerType: 'Admin',
        sellerId: null,
        badge: 'Wholesale',
        imageUrl: '',
        imageAvailable: false
      }
    ],
    promotions: [],
    cart: [],
    appliedCoupon: null,
    checkoutAddress: null,
    pendingPayment: null,
    lastCreatedOrderId: null,
    orders: [],
    wishlists: {},
    savedAddresses: {},
    notifications: {
      'USR-1001': [
        {
          notificationId: 'NTF-INV-1001',
          userId: 'USR-1001',
          category: 'Seller Promotion Invitations',
          title: 'Seller Promotion Invitation',
          message: 'Admin invited your Demo User account (@demouser01) to activate Demo Seller access. Email delivery via Google Apps Script is not connected.',
          invitationId: 'INV-1001',
          read: false,
          date: '2026-12-25T08:00:00Z'
        },
        {
          notificationId: 'NTF-SYS-1001',
          userId: 'USR-1001',
          category: 'System Notifications',
          title: 'Prototype Account Ready',
          message: 'Database not connected. All account data is persisted locally in browser localStorage.',
          read: false,
          date: '2026-12-25T08:00:00Z'
        }
      ]
    },
    integrations: {
      database: { connected: false, message: 'Database not connected' },
      razorpay: { connected: false, message: 'Simulated Razorpay payment only' },
      shiprocket: { connected: false, message: 'Shiprocket integration not connected' },
      barcodeCamera: { connected: false, message: 'Barcode camera scanner unavailable in prototype' },
      email: { connected: false, message: 'Email service not connected' }
    }
  };

  function normalizeUsername(val) {
    return String(val || '').trim().toLowerCase().replace(/^@+/, '');
  }

  function isValidUsername(val) {
    return /^[a-z0-9_.-]{3,30}$/.test(normalizeUsername(val));
  }

  function migrateUsernameIdentity(parsed) {
    if (!parsed || !Array.isArray(parsed.users)) return;
    var used = {};
    parsed.users.forEach(function (u) {
      if (u.username && isValidUsername(u.username)) {
        u.username = normalizeUsername(u.username);
        used[u.username] = true;
      }
    });
    parsed.users.forEach(function (u, idx) {
      if (!u.username || !isValidUsername(u.username)) {
        var base = '';
        if (u.userId === 'USR-1001') base = 'demouser01';
        else if (u.userId === 'USR-1002') base = 'demoseller01';
        else if (u.email) base = String(u.email).split('@')[0].toLowerCase().replace(/[^a-z0-9_.-]/g, '');
        else if (u.fullName) base = String(u.fullName).toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
        if (!base || base.length < 3) base = 'user' + (idx + 1);
        var candidate = base.slice(0, 24);
        var n = 1;
        while (used[candidate]) {
          candidate = base.slice(0, 20) + String(n++);
        }
        u.username = candidate;
        used[candidate] = true;
      }
    });
    if (Array.isArray(parsed.sellers)) {
      parsed.sellers.forEach(function (sel) {
        var u = parsed.users.find(function (x) { return x.userId === sel.userId; });
        if (u && u.username) sel.username = u.username;
      });
    }
    if (Array.isArray(parsed.sellerInvitations)) {
      parsed.sellerInvitations.forEach(function (inv) {
        var u = parsed.users.find(function (x) { return x.userId === inv.userId; });
        if (u && u.username) inv.username = u.username;
      });
    }
    if (parsed.customerAuth && parsed.customerAuth.isLoggedIn && parsed.customerAuth.userId) {
      var cu = parsed.users.find(function (x) { return x.userId === parsed.customerAuth.userId; });
      if (cu) parsed.customerAuth.username = cu.username;
    }
    if (parsed.sellerAuth && parsed.sellerAuth.isLoggedIn && parsed.sellerAuth.userId) {
      var su = parsed.users.find(function (x) { return x.userId === parsed.sellerAuth.userId; });
      if (su) parsed.sellerAuth.username = su.username;
    }
    if (parsed.notifications && Array.isArray(parsed.notifications['USR-1001'])) {
      parsed.notifications['USR-1001'].forEach(function (n) {
        if (n.notificationId === 'NTF-INV-1001' && typeof n.message === 'string' && n.message.indexOf('USR-1001') !== -1) {
          n.message = n.message.replace('(USR-1001)', '(@demouser01)');
        }
      });
    }
  }

  function getSellerUsernameBySellerId(state, sellerId) {
    var s = state || loadState();
    var sel = (s.sellers || []).find(function (x) { return x.sellerId === sellerId; });
    if (!sel) return null;
    if (sel.username) return sel.username;
    var u = (s.users || []).find(function (x) { return x.userId === sel.userId; });
    return u ? u.username : null;
  }

  function updateCustomerUsername(userId, newUsernameInput) {
    var state = loadState();
    var nextUsername = normalizeUsername(newUsernameInput);
    if (!isValidUsername(nextUsername)) {
      return { ok: false, message: 'Username must be 3–30 characters using lowercase letters, numbers, ".", "_" or "-".' };
    }
    var user = state.users.find(function (u) { return u.userId === userId; });
    if (!user) return { ok: false, message: 'Account not found.' };
    var conflict = state.users.some(function (u) {
      return u.userId !== userId && normalizeUsername(u.username) === nextUsername;
    });
    if (conflict) {
      return { ok: false, message: 'That username is already taken. Choose another.' };
    }
    user.username = nextUsername;
    (state.sellers || []).forEach(function (sel) {
      if (sel.userId === userId) sel.username = nextUsername;
    });
    (state.sellerInvitations || []).forEach(function (inv) {
      if (inv.userId === userId) inv.username = nextUsername;
    });
    if (state.customerAuth && state.customerAuth.userId === userId) {
      state.customerAuth.username = nextUsername;
    }
    if (state.sellerAuth && state.sellerAuth.userId === userId) {
      state.sellerAuth.username = nextUsername;
    }
    saveState(state);
    return { ok: true, user: user };
  }

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadState() {
    try {
      var raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        var initial = clone(DEFAULT_STATE);
        saveState(initial);
        return initial;
      }
      var parsed = JSON.parse(raw);
      if (!parsed || !parsed.meta) return clone(DEFAULT_STATE);
      if (!parsed.wishlists) parsed.wishlists = {};
      if (!parsed.savedAddresses) parsed.savedAddresses = {};
      if (!parsed.notifications) parsed.notifications = clone(DEFAULT_STATE.notifications);
      if (!parsed.sellerNotifications) parsed.sellerNotifications = clone(DEFAULT_STATE.sellerNotifications);
      if (!Array.isArray(parsed.adminNotifications)) parsed.adminNotifications = clone(DEFAULT_STATE.adminNotifications);
      if (!Array.isArray(parsed.promotions)) parsed.promotions = [];
      if (!parsed.sellerAuth) parsed.sellerAuth = { isLoggedIn: false, userId: null, sellerId: null };
      if (!parsed.adminAuth) parsed.adminAuth = { isLoggedIn: false, adminId: null, username: null };
      if (!Array.isArray(parsed.settlements)) parsed.settlements = [];
      if (!Array.isArray(parsed.orders)) parsed.orders = [];
      if (Array.isArray(parsed.products)) {
        parsed.products.forEach(function (p) {
          if (typeof p.published !== 'boolean') p.published = true;
          if (typeof p.stock !== 'number') p.stock = 25;
        });
      }
      migrateUsernameIdentity(parsed);
      return parsed;
    } catch (err) {
      return clone(DEFAULT_STATE);
    }
  }

  function saveState(nextState) {
    try {
      nextState.meta.lastUpdated = new Date().toISOString();
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
    } catch (err) {
      // Ignore storage quota errors in restricted environments
    }
    return nextState;
  }

  function resetState() {
    var fresh = clone(DEFAULT_STATE);
    saveState(fresh);
    return fresh;
  }

  function setActiveRole(roleName) {
    var allowed = ['Demo User', 'Demo Seller', 'Admin'];
    if (allowed.indexOf(roleName) === -1) return loadState();
    var state = loadState();
    state.meta.activeRole = roleName;
    return saveState(state);
  }

  function getActiveUser(state) {
    var s = state || loadState();
    return s.users.find(function (u) {
      return u.userId === s.meta.activeUserId;
    }) || s.users[0];
  }

  function getActiveSeller(state) {
    var s = state || loadState();
    return s.sellers.find(function (sel) {
      return sel.sellerId === s.meta.activeSellerId;
    }) || null;
  }

  function getProductsBySeller(sellerId, state) {
    var s = state || loadState();
    return s.products.filter(function (p) {
      return p.ownerType === 'Seller' && p.sellerId === sellerId;
    });
  }

  /**
   * Owner Payment Status and Seller Receipt Confirmation are independent.
   * Settlement is Completed ONLY when both are confirmed.
   */
  function getSettlementComputedStatus(settlement) {
    if (!settlement) return 'Pending';
    var ownerPaid = settlement.ownerPaymentStatus === 'Paid';
    var sellerConf = settlement.sellerReceiptStatus === 'Confirmed';
    if (ownerPaid && sellerConf) return 'Settlement Completed';
    if (ownerPaid && !sellerConf) return 'Awaiting Seller Confirmation';
    if (!ownerPaid && sellerConf) return 'Awaiting Owner Payment';
    return 'Pending';
  }

  function addPlaceholderCartItem(productId, qty) {
    var state = loadState();
    var product = state.products.find(function (p) { return p.productId === productId; });
    if (!product) return state;

    var minQty = product.moq || 1;
    var addQty = Math.max(minQty, Number(qty) || minQty);

    var existing = state.cart.find(function (c) { return c.productId === productId; });
    if (existing) {
      existing.quantity += addQty;
    } else {
      state.cart.push({
        productId: product.productId,
        sku: product.sku,
        title: product.title,
        productType: product.productType || product.catalogType,
        catalogType: product.catalogType || product.productType,
        ownerType: product.ownerType || 'Admin',
        sellerId: product.sellerId || null,
        price: product.price,
        moq: minQty,
        quantity: addQty
      });
    }
    return saveState(state);
  }

  function getActivePromotions(state) {
    var s = state || loadState();
    var list = Array.isArray(s.promotions) ? s.promotions : [];
    return list.filter(function (promo) {
      return promo && promo.published === true && promo.active === true;
    }).slice(0, 10);
  }

  function getProductsByType(productType, state) {
    var s = state || loadState();
    return s.products.filter(function (p) {
      return (p.productType || p.catalogType) === productType && p.published !== false;
    });
  }

  function getCartCount(state) {
    var s = state || loadState();
    return s.cart.reduce(function (sum, item) {
      return sum + (Number(item.quantity) || 0);
    }, 0);
  }

  function updateCartItemQty(productId, delta) {
    var state = loadState();
    var item = state.cart.find(function (c) { return c.productId === productId; });
    if (!item) return state;
    var minQty = item.moq || 1;
    item.quantity = Math.max(minQty, (Number(item.quantity) || minQty) + delta);
    return saveState(state);
  }

  function removeCartItem(productId) {
    var state = loadState();
    state.cart = state.cart.filter(function (c) { return c.productId !== productId; });
    if (!state.cart.length) state.appliedCoupon = null;
    return saveState(state);
  }

  function getCartTotals(state) {
    var s = state || loadState();
    var subtotal = s.cart.reduce(function (sum, item) {
      return sum + (Number(item.price) || 0) * (Number(item.quantity) || 0);
    }, 0);
    var discount = 0;
    if (s.appliedCoupon && typeof s.appliedCoupon.discountAmount === 'number') {
      discount = Math.min(subtotal, Math.max(0, s.appliedCoupon.discountAmount));
    }
    return {
      subtotal: subtotal,
      discount: discount,
      total: Math.max(0, subtotal - discount)
    };
  }

  function createOrderFromPendingPayment() {
    var state = loadState();
    if (!state.pendingPayment) {
      if (state.lastCreatedOrderId) {
        return state.orders.find(function (o) { return o.orderId === state.lastCreatedOrderId; }) || null;
      }
      return null;
    }

    // Prevent duplicate order creation for the same payment token on refresh
    var existing = state.orders.find(function (o) {
      return o.paymentToken === state.pendingPayment.token;
    });
    if (existing) {
      state.pendingPayment = null;
      saveState(state);
      return existing;
    }

    var totals = getCartTotals(state);
    var orderId = 'ORD-' + String(1001 + state.orders.length);
    var billId = 'BILL-' + String(1001 + state.orders.length);
    var user = getActiveUser(state);
    var userId = (state.customerAuth && state.customerAuth.userId) || (user && user.userId) || 'USR-1001';
    var order = {
      orderId: orderId,
      billId: billId,
      shippingId: 'Unavailable',
      courierService: 'Unavailable',
      paymentToken: state.pendingPayment.token,
      userId: userId,
      items: clone(state.cart),
      address: clone(state.checkoutAddress),
      subtotal: totals.subtotal,
      discount: totals.discount,
      total: totals.total,
      paymentGateway: 'Razorpay (Simulated)',
      paymentStatus: 'Paid (Simulated)',
      ownerPaymentStatus: 'Pending',
      sellerReceiptStatus: 'Pending',
      orderStatus: 'Order Placed',
      createdAt: new Date().toISOString()
    };

    state.orders.unshift(order);
    state.lastCreatedOrderId = orderId;
    state.cart = [];
    state.appliedCoupon = null;
    state.pendingPayment = null;

    if (!state.notifications) state.notifications = {};
    if (!Array.isArray(state.notifications[userId])) state.notifications[userId] = [];
    state.notifications[userId].unshift({
      notificationId: 'NTF-' + orderId,
      userId: userId,
      category: 'Order Notifications',
      title: 'Order Placed: ' + orderId,
      message: 'Simulated Razorpay payment confirmed for ' + orderId + ' (Bill ID: ' + billId + ').',
      orderId: orderId,
      read: false,
      date: new Date().toISOString()
    });

    // Create seller-scoped settlement records & seller notifications (no duplicates)
    var sellerBuckets = {};
    (order.items || []).forEach(function (item) {
      var prod = state.products.find(function (p) { return p.productId === item.productId; });
      var sid = item.sellerId || (prod && prod.sellerId) || null;
      var oType = item.ownerType || (prod && prod.ownerType) || 'Admin';
      if (oType === 'Seller' && sid) {
        if (!sellerBuckets[sid]) sellerBuckets[sid] = [];
        sellerBuckets[sid].push(item);
      }
    });

    if (!Array.isArray(state.settlements)) state.settlements = [];
    if (!state.sellerNotifications) state.sellerNotifications = {};

    Object.keys(sellerBuckets).forEach(function (sid) {
      var sItems = sellerBuckets[sid];
      var exists = state.settlements.some(function (st) {
        return st.orderId === orderId && st.sellerId === sid;
      });
      if (!exists) {
        var sAmount = sItems.reduce(function (sum, it) {
          return sum + (Number(it.price) || 0) * (Number(it.quantity) || 0);
        }, 0);
        var pNames = sItems.map(function (it) { return it.title; }).join(', ');
        var pTypes = sItems.map(function (it) { return it.productType || it.catalogType || 'Retail'; })
          .filter(function (v, idx, arr) { return arr.indexOf(v) === idx; }).join(' / ');

        state.settlements.unshift({
          settlementId: 'SET-' + String(5001 + state.settlements.length),
          orderId: orderId,
          sellerId: sid,
          productNames: pNames,
          productType: pTypes,
          orderAmount: sAmount,
          settlementAmount: null, // No commission rule configured in prototype
          ownerPaymentStatus: 'Pending',
          sellerReceiptStatus: 'Pending',
          paymentDate: null,
          sellerConfirmedDate: null,
          createdAt: new Date().toISOString()
        });
      }

      if (!Array.isArray(state.sellerNotifications[sid])) state.sellerNotifications[sid] = [];
      var sNotifId = 'SNTF-ORD-' + orderId + '-' + sid;
      if (!state.sellerNotifications[sid].some(function (n) { return n.notificationId === sNotifId; })) {
        state.sellerNotifications[sid].unshift({
          notificationId: sNotifId,
          sellerId: sid,
          category: 'New Order Notifications',
          title: 'New Order: ' + orderId,
          message: 'Order ' + orderId + ' includes your seller product(s).',
          orderId: orderId,
          read: false,
          date: new Date().toISOString()
        });
      }
    });

    saveState(state);
    return order;
  }

  function getCurrentCustomerId(state) {
    var s = state || loadState();
    if (s.customerAuth && s.customerAuth.isLoggedIn && s.customerAuth.userId) {
      return s.customerAuth.userId;
    }
    return null;
  }

  function getWishlistUserId(state) {
    var s = state || loadState();
    return getCurrentCustomerId(s) || (s.meta && s.meta.activeUserId) || 'USR-1001';
  }

  function getCustomerWishlist(userId, state) {
    var s = state || loadState();
    if (!userId || !s.wishlists) return [];
    var ids = Array.isArray(s.wishlists[userId]) ? s.wishlists[userId] : [];
    return ids.map(function (id) {
      return s.products.find(function (p) { return p.productId === id; });
    }).filter(Boolean);
  }

  function isProductInWishlist(productId, state) {
    var s = state || loadState();
    var userId = getWishlistUserId(s);
    if (!s.wishlists || !Array.isArray(s.wishlists[userId])) return false;
    return s.wishlists[userId].indexOf(productId) !== -1;
  }

  function toggleWishlistItem(productId) {
    var state = loadState();
    var userId = getWishlistUserId(state);
    if (!state.wishlists) state.wishlists = {};
    if (!Array.isArray(state.wishlists[userId])) state.wishlists[userId] = [];
    var idx = state.wishlists[userId].indexOf(productId);
    var added = false;
    if (idx === -1) {
      state.wishlists[userId].push(productId);
      added = true;
    } else {
      state.wishlists[userId].splice(idx, 1);
    }
    saveState(state);
    return { added: added, state: state };
  }

  function removeWishlistItem(productId) {
    var state = loadState();
    var userId = getCurrentCustomerId(state) || state.meta.activeUserId || 'USR-1001';
    if (!state.wishlists || !Array.isArray(state.wishlists[userId])) return state;
    state.wishlists[userId] = state.wishlists[userId].filter(function (id) { return id !== productId; });
    return saveState(state);
  }

  function getCustomerAddresses(userId, state) {
    var s = state || loadState();
    if (!userId || !s.savedAddresses) return [];
    return Array.isArray(s.savedAddresses[userId]) ? s.savedAddresses[userId] : [];
  }

  function saveCustomerAddress(addrInput) {
    var state = loadState();
    var userId = getCurrentCustomerId(state);
    if (!userId) return { ok: false, reason: 'Login required' };
    if (!state.savedAddresses) state.savedAddresses = {};
    if (!Array.isArray(state.savedAddresses[userId])) state.savedAddresses[userId] = [];

    var list = state.savedAddresses[userId];
    if (addrInput.addressId) {
      var idx = list.findIndex(function (a) { return a.addressId === addrInput.addressId; });
      if (idx !== -1) {
        list[idx] = Object.assign({}, list[idx], addrInput);
      }
    } else {
      var newAddr = Object.assign({}, addrInput, {
        addressId: 'ADR-' + Date.now(),
        isDefault: list.length === 0 || Boolean(addrInput.isDefault)
      });
      if (newAddr.isDefault) {
        list.forEach(function (a) { a.isDefault = false; });
      }
      list.push(newAddr);
    }
    saveState(state);
    return { ok: true, state: state };
  }

  function deleteCustomerAddress(addressId) {
    var state = loadState();
    var userId = getCurrentCustomerId(state);
    if (!userId || !state.savedAddresses || !Array.isArray(state.savedAddresses[userId])) return state;
    var list = state.savedAddresses[userId].filter(function (a) { return a.addressId !== addressId; });
    if (list.length && !list.some(function (a) { return a.isDefault; })) {
      list[0].isDefault = true;
    }
    state.savedAddresses[userId] = list;
    return saveState(state);
  }

  function setDefaultAddress(addressId) {
    var state = loadState();
    var userId = getCurrentCustomerId(state);
    if (!userId || !state.savedAddresses || !Array.isArray(state.savedAddresses[userId])) return state;
    state.savedAddresses[userId].forEach(function (a) {
      a.isDefault = (a.addressId === addressId);
    });
    return saveState(state);
  }

  function getCustomerNotifications(userId, state) {
    var s = state || loadState();
    if (!userId || !s.notifications) return [];
    return Array.isArray(s.notifications[userId]) ? s.notifications[userId] : [];
  }

  function markNotificationRead(notifId) {
    var state = loadState();
    var userId = getCurrentCustomerId(state);
    if (!userId || !state.notifications || !Array.isArray(state.notifications[userId])) return state;
    var item = state.notifications[userId].find(function (n) { return n.notificationId === notifId; });
    if (item) item.read = true;
    return saveState(state);
  }

  function markAllNotificationsRead() {
    var state = loadState();
    var userId = getCurrentCustomerId(state);
    if (!userId || !state.notifications || !Array.isArray(state.notifications[userId])) return state;
    state.notifications[userId].forEach(function (n) { n.read = true; });
    return saveState(state);
  }

  function respondToSellerInvitation(invitationId, decision) {
    var state = loadState();
    var userId = getCurrentCustomerId(state);
    if (!userId) return { ok: false, message: 'Customer login required.' };

    var inv = state.sellerInvitations.find(function (i) { return i.invitationId === invitationId; });
    if (!inv) return { ok: false, message: 'Invitation not found.' };
    if (inv.userId !== userId) {
      return { ok: false, message: 'You cannot respond to another user\'s invitation.' };
    }
    if (inv.status !== 'Pending') {
      return { ok: false, message: 'Invitation has already been ' + inv.status.toLowerCase() + '.' };
    }

    var user = state.users.find(function (u) { return u.userId === userId; });
    if (!user) return { ok: false, message: 'User account not found.' };

    if (decision === 'Accepted') {
      if (user.sellerStatus === 'Active' && user.sellerId) {
        return { ok: false, message: 'Seller access is already active for this account.' };
      }
      var newSellerId = 'SEL-' + String(2001 + state.sellers.length);
      inv.status = 'Accepted';
      inv.username = user.username;
      user.sellerStatus = 'Active';
      user.sellerId = newSellerId;
      state.sellers.push({
        sellerId: newSellerId,
        userId: user.userId,
        username: user.username,
        roleLabel: 'Demo Seller',
        storeLabel: 'Demo Seller Store ' + String(state.sellers.length + 1).padStart(2, '0'),
        status: 'Active'
      });
      state.meta.activeRole = 'Demo Seller';
      state.meta.activeSellerId = newSellerId;
    } else if (decision === 'Rejected') {
      inv.status = 'Rejected';
      user.sellerStatus = 'None';
      state.meta.activeRole = 'Demo User';
    } else {
      return { ok: false, message: 'Invalid invitation decision.' };
    }

    var list = state.notifications[userId] || [];
    var notif = list.find(function (n) { return n.invitationId === invitationId; });
    if (notif) notif.read = true;

    if (!Array.isArray(state.adminNotifications)) state.adminNotifications = [];
    var adminNotifId = 'ANTF-INV-' + invitationId + '-' + decision;
    if (!state.adminNotifications.some(function (n) { return n.notificationId === adminNotifId; })) {
      state.adminNotifications.unshift({
        notificationId: adminNotifId,
        category: decision === 'Accepted' ? 'Seller invitation accepted' : 'Seller invitation rejected',
        title: 'Seller Invitation ' + decision + ': ' + invitationId,
        message: 'Customer @' + (user.username || 'user') + ' ' + decision.toLowerCase() + ' seller invitation ' + invitationId + (decision === 'Accepted' ? ' (Seller access active).' : '.'),
        read: false,
        date: new Date().toISOString()
      });
    }

    saveState(state);
    return { ok: true, decision: decision, user: user, state: state };
  }

  /* ------------------------------------------------------------------------
     SELLER PORTAL AUTH, OWNERSHIP & ANALYTICS (Batch 5)
     ------------------------------------------------------------------------ */
  function loginSeller(usernameInput, password) {
    var state = loadState();
    var uname = normalizeUsername(usernameInput);
    var pw = String(password || '');
    if (!uname || !pw) {
      return { ok: false, message: 'Enter your registered username and password.' };
    }

    var user = state.users.find(function (u) {
      return normalizeUsername(u.username) === uname && u.password === pw;
    });

    if (!user) {
      return { ok: false, message: 'Invalid username or password in localStorage demo accounts.' };
    }

    var sellerRec = state.sellers.find(function (sel) { return sel.sellerId === user.sellerId; });
    if (user.sellerStatus !== 'Active' || !user.sellerId || !sellerRec || sellerRec.status !== 'Active') {
      return {
        ok: false,
        message: 'Access denied. Only an active Demo Seller (via accepted Admin invitation) can access the Seller Portal.'
      };
    }

    state.sellerAuth = {
      isLoggedIn: true,
      userId: user.userId,
      username: user.username,
      sellerId: user.sellerId
    };
    state.meta.activeRole = 'Demo Seller';
    state.meta.activeUserId = user.userId;
    state.meta.activeSellerId = user.sellerId;
    saveState(state);
    return { ok: true, user: user, sellerId: user.sellerId };
  }

  function logoutSeller() {
    var state = loadState();
    state.sellerAuth = { isLoggedIn: false, userId: null, sellerId: null };
    state.meta.activeRole = 'Demo User';
    return saveState(state);
  }

  function getSellerScopedMetrics(sellerId, daysFilter, typeFilter, state) {
    var s = state || loadState();
    var days = Number(daysFilter) || 30;
    var cutoff = Date.now() - days * 86400000;

    var sellerProducts = getProductsBySeller(sellerId, s);
    var productOwnerMap = {};
    sellerProducts.forEach(function (p) {
      productOwnerMap[p.productId] = p;
    });

    var totalSales = 0;
    var totalRevenue = 0;
    var retailOrders = 0;
    var retailRevenue = 0;
    var wholesaleOrders = 0;
    var wholesaleRevenue = 0;
    var matchedOrderIds = {};
    var productAgg = {};

    (s.orders || []).forEach(function (order) {
      var ts = order.createdAt ? new Date(order.createdAt).getTime() : Date.now();
      if (isNaN(ts) || ts < cutoff) return;

      var orderHasRetail = false;
      var orderHasWholesale = false;
      var orderMatched = false;

      (order.items || []).forEach(function (item) {
        var prod = productOwnerMap[item.productId];
        if (!prod) return;

        var pType = item.productType || prod.productType || 'Retail';
        if (typeFilter && typeFilter !== 'All' && pType !== typeFilter) return;

        orderMatched = true;
        var qty = Number(item.quantity) || 0;
        var rev = (Number(item.price) || 0) * qty;
        totalSales += qty;
        totalRevenue += rev;

        if (pType === 'Wholesale') {
          orderHasWholesale = true;
          wholesaleRevenue += rev;
        } else {
          orderHasRetail = true;
          retailRevenue += rev;
        }

        if (!productAgg[item.productId]) {
          productAgg[item.productId] = {
            productId: item.productId,
            title: prod.title || item.title,
            productType: pType,
            unitsSold: 0,
            revenue: 0
          };
        }
        productAgg[item.productId].unitsSold += qty;
        productAgg[item.productId].revenue += rev;
      });

      if (orderMatched) {
        matchedOrderIds[order.orderId] = true;
        if (orderHasRetail) retailOrders += 1;
        if (orderHasWholesale) wholesaleOrders += 1;
      }
    });

    var topProducts = Object.keys(productAgg).map(function (k) { return productAgg[k]; });
    topProducts.sort(function (a, b) { return b.revenue - a.revenue || b.unitsSold - a.unitsSold; });

    return {
      totalSales: totalSales,
      totalRevenue: totalRevenue,
      totalOrders: Object.keys(matchedOrderIds).length,
      retailOrders: retailOrders,
      retailRevenue: retailRevenue,
      wholesaleOrders: wholesaleOrders,
      wholesaleRevenue: wholesaleRevenue,
      topProducts: topProducts,
      hasRecords: Object.keys(matchedOrderIds).length > 0
    };
  }

  function addSellerProduct(sellerId, data) {
    var state = loadState();
    if (!sellerId) return { ok: false, message: 'Seller authentication required.' };
    var title = String(data.title || '').trim();
    var desc = String(data.description || '').trim();
    var pType = data.productType === 'Wholesale' ? 'Wholesale' : (data.productType === 'Retail' ? 'Retail' : '');
    var price = Number(data.price);
    var stock = Number(data.stock);

    if (!title || !desc || !pType || isNaN(price) || price < 0 || isNaN(stock) || stock < 0) {
      return { ok: false, message: 'Please provide valid required fields, numeric price >= 0, stock >= 0, and Product Type.' };
    }

    var dup = state.products.some(function (p) {
      return p.sellerId === sellerId && p.title.toLowerCase() === title.toLowerCase() && (p.productType || p.catalogType) === pType;
    });
    if (dup) {
      return { ok: false, message: 'A product with this name and type already exists in your catalog.' };
    }

    var nextNum = state.products.length + 1;
    var productId = 'PRD-' + String(nextNum).padStart(3, '0') + '-' + String(Date.now()).slice(-3);
    var sku = 'SKU-' + String(nextNum).padStart(3, '0');
    var imgUrl = String(data.imageUrl || '').trim();

    var product = {
      productId: productId,
      sku: sku,
      title: title,
      description: desc,
      productType: pType,
      catalogType: pType,
      category: String(data.category || 'Category A'),
      price: price,
      moq: pType === 'Wholesale' ? Math.max(1, Number(data.moq) || 10) : 1,
      stock: Math.floor(stock),
      published: data.published !== false,
      inStock: Math.floor(stock) > 0,
      ownerType: 'Seller',
      sellerId: sellerId,
      badge: pType,
      imageUrl: imgUrl,
      imageAvailable: Boolean(imgUrl)
    };

    state.products.unshift(product);
    saveState(state);
    return { ok: true, product: product };
  }

  function updateSellerProduct(sellerId, productId, data) {
    var state = loadState();
    var product = state.products.find(function (p) { return p.productId === productId; });
    if (!product) return { ok: false, message: 'Product not found.' };
    if (product.ownerType !== 'Seller' || product.sellerId !== sellerId) {
      return { ok: false, message: 'Access denied: you can only modify your own products.' };
    }

    var title = String(data.title || '').trim();
    var desc = String(data.description || '').trim();
    var pType = data.productType === 'Wholesale' ? 'Wholesale' : (data.productType === 'Retail' ? 'Retail' : '');
    var price = Number(data.price);
    var stock = Number(data.stock);

    if (!title || !desc || !pType || isNaN(price) || price < 0 || isNaN(stock) || stock < 0) {
      return { ok: false, message: 'Please provide valid required fields, numeric price >= 0, stock >= 0, and Product Type.' };
    }

    var imgUrl = String(data.imageUrl || '').trim();
    product.title = title;
    product.description = desc;
    product.productType = pType;
    product.catalogType = pType;
    product.badge = pType;
    product.category = String(data.category || product.category || 'Category A');
    product.price = price;
    product.stock = Math.floor(stock);
    product.inStock = product.stock > 0;
    product.moq = pType === 'Wholesale' ? Math.max(1, Number(data.moq) || product.moq || 10) : 1;
    product.published = Boolean(data.published);
    product.imageUrl = imgUrl;
    product.imageAvailable = Boolean(imgUrl);

    saveState(state);
    return { ok: true, product: product };
  }

  function deleteSellerProduct(sellerId, productId) {
    var state = loadState();
    var product = state.products.find(function (p) { return p.productId === productId; });
    if (!product) return { ok: false, message: 'Product not found.' };
    if (product.ownerType !== 'Seller' || product.sellerId !== sellerId) {
      return { ok: false, message: 'Access denied: cannot delete another owner\'s product.' };
    }
    state.products = state.products.filter(function (p) { return p.productId !== productId; });
    saveState(state);
    return { ok: true };
  }

  /* ------------------------------------------------------------------------
     SELLER ORDERS, SHIPMENTS, SETTLEMENTS, PROFILE & NOTIFICATIONS (Batch 6)
     ------------------------------------------------------------------------ */
  function getSellerOrders(sellerId, state) {
    var s = state || loadState();
    var prodMap = {};
    s.products.forEach(function (p) { prodMap[p.productId] = p; });

    var result = [];
    (s.orders || []).forEach(function (order) {
      var sellerItems = (order.items || []).filter(function (item) {
        var prod = prodMap[item.productId];
        var sid = item.sellerId || (prod && prod.sellerId) || null;
        var oType = item.ownerType || (prod && prod.ownerType) || 'Admin';
        return oType === 'Seller' && sid === sellerId;
      });
      if (!sellerItems.length) return;

      var sellerAmount = sellerItems.reduce(function (sum, it) {
        return sum + (Number(it.price) || 0) * (Number(it.quantity) || 0);
      }, 0);
      var totalQty = sellerItems.reduce(function (sum, it) {
        return sum + (Number(it.quantity) || 0);
      }, 0);
      var types = sellerItems.map(function (it) { return it.productType || it.catalogType || 'Retail'; })
        .filter(function (v, idx, arr) { return arr.indexOf(v) === idx; });

      var settlement = (s.settlements || []).find(function (st) {
        return st.orderId === order.orderId && st.sellerId === sellerId;
      });

      result.push({
        orderId: order.orderId,
        createdAt: order.createdAt,
        userId: order.userId,
        customerName: (order.address && order.address.fullName) ? order.address.fullName : 'Unavailable',
        address: order.address || null,
        billId: order.billId || 'Unavailable',
        shippingId: order.shippingId || 'Unavailable',
        courierService: order.courierService || 'Unavailable',
        orderStatus: order.orderStatus || 'Order Placed',
        paymentStatus: order.paymentStatus || 'Paid (Simulated)',
        sellerItems: sellerItems,
        totalQuantity: totalQty,
        sellerAmount: sellerAmount,
        productTypes: types,
        settlementStatus: settlement ? getSettlementComputedStatus(settlement) : 'Pending'
      });
    });

    return result;
  }

  function updateSellerShipment(sellerId, orderId, data) {
    var state = loadState();
    var validStatuses = ['Order Placed', 'Processing', 'Shipped', 'Out for Delivery', 'Delivered'];
    var nextStatus = data.orderStatus;
    if (validStatuses.indexOf(nextStatus) === -1) {
      return { ok: false, message: 'Invalid shipment status.' };
    }

    var order = (state.orders || []).find(function (o) { return o.orderId === orderId; });
    if (!order) return { ok: false, message: 'Order not found.' };

    var sellerOwnsItem = (order.items || []).some(function (item) {
      var prod = state.products.find(function (p) { return p.productId === item.productId; });
      var sid = item.sellerId || (prod && prod.sellerId) || null;
      return sid === sellerId;
    });
    if (!sellerOwnsItem) {
      return { ok: false, message: 'Access denied: order does not belong to your seller account.' };
    }

    var tracking = String(data.shippingId || '').trim();
    var courier = String(data.courierService || '').trim();
    if (!tracking || !courier) {
      return { ok: false, message: 'Shipping ID / Tracking Code and Courier Service are required.' };
    }

    // Update ONLY shippingId, courierService, and orderStatus (never touch billId, paymentStatus, or settlements)
    order.shippingId = tracking;
    order.courierService = courier;
    order.orderStatus = nextStatus;

    if (!state.notifications) state.notifications = {};
    if (!Array.isArray(state.notifications[order.userId])) state.notifications[order.userId] = [];
    state.notifications[order.userId].unshift({
      notificationId: 'NTF-SHP-' + orderId + '-' + Date.now(),
      userId: order.userId,
      category: 'Shipment Updates',
      title: 'Shipment Updated: ' + orderId,
      message: 'Status: ' + nextStatus + ' • Shipping ID: ' + tracking + ' (' + courier + ').',
      orderId: orderId,
      read: false,
      date: new Date().toISOString()
    });

    if (!state.sellerNotifications) state.sellerNotifications = {};
    if (!Array.isArray(state.sellerNotifications[sellerId])) state.sellerNotifications[sellerId] = [];
    state.sellerNotifications[sellerId].unshift({
      notificationId: 'SNTF-SHP-' + orderId + '-' + Date.now(),
      sellerId: sellerId,
      category: 'Shipment Updates',
      title: 'Shipment Saved: ' + orderId,
      message: 'Updated status to ' + nextStatus + ' (Tracking: ' + tracking + ').',
      orderId: orderId,
      read: false,
      date: new Date().toISOString()
    });

    saveState(state);
    return { ok: true, order: order };
  }

  function getSellerSettlements(sellerId, state) {
    var s = state || loadState();
    return (s.settlements || []).filter(function (st) { return st.sellerId === sellerId; });
  }

  function confirmSellerSettlementReceipt(sellerId, settlementId) {
    var state = loadState();
    var settlement = (state.settlements || []).find(function (st) { return st.settlementId === settlementId; });
    if (!settlement) return { ok: false, message: 'Settlement record not found.' };
    if (settlement.sellerId !== sellerId) {
      return { ok: false, message: 'Access denied: you can only confirm receipt for your own settlement.' };
    }
    if (settlement.sellerReceiptStatus === 'Confirmed') {
      return { ok: false, message: 'Receipt has already been confirmed.' };
    }

    // Seller can ONLY update sellerReceiptStatus; never ownerPaymentStatus
    settlement.sellerReceiptStatus = 'Confirmed';
    settlement.sellerConfirmedDate = new Date().toISOString();

    if (!state.sellerNotifications) state.sellerNotifications = {};
    if (!Array.isArray(state.sellerNotifications[sellerId])) state.sellerNotifications[sellerId] = [];
    state.sellerNotifications[sellerId].unshift({
      notificationId: 'SNTF-SET-' + settlementId,
      sellerId: sellerId,
      category: 'Settlement Updates',
      title: 'Receipt Confirmed: ' + settlementId,
      message: 'Seller receipt confirmed. Overall status: ' + getSettlementComputedStatus(settlement) + '.',
      read: false,
      date: new Date().toISOString()
    });

    saveState(state);
    return { ok: true, settlement: settlement };
  }

  function changeSellerPassword(userId, currentPw, newPw) {
    var state = loadState();
    var user = state.users.find(function (u) { return u.userId === userId; });
    if (!user) return { ok: false, message: 'Account not found.' };
    if (user.password !== currentPw) return { ok: false, message: 'Current password is incorrect.' };
    if (!newPw || newPw.length < 6) return { ok: false, message: 'New password must be at least 6 characters.' };
    user.password = newPw;
    user.passwordLastUpdated = new Date().toISOString();
    saveState(state);
    return { ok: true };
  }

  function getSellerNotifications(sellerId, state) {
    var s = state || loadState();
    if (!sellerId || !s.sellerNotifications) return [];
    return Array.isArray(s.sellerNotifications[sellerId]) ? s.sellerNotifications[sellerId] : [];
  }

  function markSellerNotificationRead(sellerId, notifId) {
    var state = loadState();
    var list = state.sellerNotifications && state.sellerNotifications[sellerId];
    if (!Array.isArray(list)) return state;
    var item = list.find(function (n) { return n.notificationId === notifId; });
    if (item) item.read = true;
    return saveState(state);
  }

  function markAllSellerNotificationsRead(sellerId) {
    var state = loadState();
    var list = state.sellerNotifications && state.sellerNotifications[sellerId];
    if (!Array.isArray(list)) return state;
    list.forEach(function (n) { n.read = true; });
    return saveState(state);
  }

  /* ------------------------------------------------------------------------
     ADMIN PORTAL AUTH, DASHBOARD, SELLER MANAGEMENT & CATALOG (Batch 7)
     ------------------------------------------------------------------------ */
  function loginAdmin(username, password) {
    var state = loadState();
    var u = String(username || '').trim();
    var p = String(password || '');
    if (u !== 'admin' || p !== 'admin@1234') {
      return { ok: false, message: 'Invalid Admin credentials.' };
    }
    state.adminAuth = {
      isLoggedIn: true,
      adminId: 'ADM-001',
      username: 'admin'
    };
    state.meta.activeRole = 'Admin';
    saveState(state);
    return { ok: true, adminId: 'ADM-001' };
  }

  function logoutAdmin() {
    var state = loadState();
    state.adminAuth = { isLoggedIn: false, adminId: null, username: null };
    state.meta.activeRole = 'Demo User';
    return saveState(state);
  }

  function getAdminProductAnalytics(daysFilter, state) {
    var s = state || loadState();
    var days = Number(daysFilter) || 30;
    var cutoff = Date.now() - days * 86400000;

    var adminProducts = (s.products || []).filter(function (p) {
      return p.ownerType === 'Admin' && p.published !== false;
    });
    var adminProductMap = {};
    adminProducts.forEach(function (p) {
      adminProductMap[p.productId] = p;
    });

    var totalSales = 0;
    var totalRevenue = 0;
    var retailOrders = 0;
    var retailRevenue = 0;
    var wholesaleOrders = 0;
    var wholesaleRevenue = 0;
    var matchedOrderIds = {};
    var productAgg = {};
    var trendMap = {};

    (s.orders || []).forEach(function (order) {
      var oStatus = String(order.orderStatus || '').toLowerCase();
      var pStatus = String(order.paymentStatus || '').toLowerCase();
      if (oStatus === 'cancelled' || oStatus === 'failed' || pStatus === 'failed' || pStatus === 'cancelled') {
        return;
      }

      var rawDate = order.createdAt || order.orderDate;
      var ts = rawDate ? new Date(rawDate).getTime() : Date.now();
      if (isNaN(ts) || ts < cutoff) return;

      var dayKey = new Date(ts).toISOString().slice(0, 10);
      var orderHasRetail = false;
      var orderHasWholesale = false;
      var orderMatched = false;

      (order.items || []).forEach(function (item) {
        var prod = adminProductMap[item.productId];
        if (!prod) return;

        var pType = (item.productType || prod.productType || 'Retail') === 'Wholesale' ? 'Wholesale' : 'Retail';
        orderMatched = true;
        var qty = Number(item.quantity) || 0;
        var rev = (Number(item.price) || 0) * qty;
        totalSales += qty;
        totalRevenue += rev;
        trendMap[dayKey] = (trendMap[dayKey] || 0) + rev;

        if (pType === 'Wholesale') {
          orderHasWholesale = true;
          wholesaleRevenue += rev;
        } else {
          orderHasRetail = true;
          retailRevenue += rev;
        }

        if (!productAgg[item.productId]) {
          productAgg[item.productId] = {
            productId: item.productId,
            title: prod.title || item.name || item.title || 'Admin Product',
            productType: pType,
            unitsSold: 0,
            revenue: 0
          };
        }
        productAgg[item.productId].unitsSold += qty;
        productAgg[item.productId].revenue += rev;
      });

      if (orderMatched) {
        matchedOrderIds[order.orderId] = true;
        if (orderHasRetail) retailOrders += 1;
        if (orderHasWholesale) wholesaleOrders += 1;
      }
    });

    var topProducts = Object.keys(productAgg).map(function (k) { return productAgg[k]; });
    topProducts.sort(function (a, b) { return b.unitsSold - a.unitsSold || b.revenue - a.revenue; });

    var trendPoints = Object.keys(trendMap).sort().map(function (k) {
      return { date: k, revenue: trendMap[k] };
    });

    return {
      days: days,
      totalSales: totalSales,
      totalRevenue: totalRevenue,
      totalOrders: Object.keys(matchedOrderIds).length,
      retailOrders: retailOrders,
      retailRevenue: retailRevenue,
      wholesaleOrders: wholesaleOrders,
      wholesaleRevenue: wholesaleRevenue,
      topProducts: topProducts,
      trendPoints: trendPoints,
      hasRecords: Object.keys(matchedOrderIds).length > 0
    };
  }

  function getAdminDashboardMetrics(state) {
    var s = state || loadState();
    var registeredUsers = (s.users || []).length;
    var approvedSellers = (s.sellers || []).filter(function (sel) { return sel.status === 'Active'; }).length;
    var publishedAdminProducts = (s.products || []).filter(function (p) {
      return p.ownerType === 'Admin' && p.published !== false;
    }).length;
    var activePromotions = getActivePromotions(s).length;
    var pendingInvitations = (s.sellerInvitations || []).filter(function (i) { return i.status === 'Pending'; }).length;
    var pendingSettlements = (s.settlements || []).filter(function (st) {
      return getSettlementComputedStatus(st) !== 'Settlement Completed';
    }).length;

    return {
      registeredUsers: registeredUsers,
      approvedSellers: approvedSellers,
      publishedAdminProducts: publishedAdminProducts,
      activePromotions: activePromotions,
      pendingInvitations: pendingInvitations,
      pendingSettlements: pendingSettlements
    };
  }

  function sendSellerInvitation(usernameInput, mobileInput) {
    var state = loadState();
    var uname = normalizeUsername(usernameInput);
    var mob = String(mobileInput || '').trim();
    if (!uname || !mob) {
      return { ok: false, message: 'Both existing customer username and registered mobile number are required.' };
    }

    var user = state.users.find(function (u) {
      return normalizeUsername(u.username) === uname;
    });
    if (!user) {
      return { ok: false, message: 'No existing Demo User found with username @' + uname + '.' };
    }
    if (String(user.mobile || '').trim() !== mob) {
      return { ok: false, message: 'Registered mobile number does not match username @' + uname + '.' };
    }
    if (user.sellerStatus === 'Active' && user.sellerId) {
      return { ok: false, message: 'Customer @' + user.username + ' already has active Seller access.' };
    }

    var pendingExists = (state.sellerInvitations || []).some(function (i) {
      return i.userId === user.userId && i.status === 'Pending';
    });
    if (pendingExists) {
      return { ok: false, message: 'A Pending seller invitation already exists for @' + user.username + '.' };
    }

    var invId = 'INV-' + String(1001 + (state.sellerInvitations || []).length);
    var invitation = {
      invitationId: invId,
      userId: user.userId,
      username: user.username,
      mobile: user.mobile,
      status: 'Pending',
      invitedBy: 'ADM-001',
      emailIntegration: {
        provider: 'Google Apps Script (Not Connected)',
        recipientEmail: user.email || 'Unavailable',
        emailSent: false
      },
      createdAt: new Date().toISOString()
    };

    state.sellerInvitations.unshift(invitation);

    if (!state.notifications) state.notifications = {};
    if (!Array.isArray(state.notifications[user.userId])) state.notifications[user.userId] = [];
    state.notifications[user.userId].unshift({
      notificationId: 'NTF-' + invId,
      userId: user.userId,
      category: 'Seller Promotion Invitations',
      title: 'Seller Promotion Invitation (' + invId + ')',
      message: 'Admin invited your Demo User account (@' + user.username + ') to activate Demo Seller access. Email delivery via Google Apps Script is not connected.',
      invitationId: invId,
      read: false,
      date: new Date().toISOString()
    });

    saveState(state);
    return { ok: true, invitation: invitation };
  }

  function setSellerAccountStatus(sellerId, nextStatus) {
    var state = loadState();
    if (nextStatus !== 'Active' && nextStatus !== 'Inactive') {
      return { ok: false, message: 'Invalid seller status.' };
    }
    var seller = (state.sellers || []).find(function (s) { return s.sellerId === sellerId; });
    if (!seller) return { ok: false, message: 'Seller not found.' };
    seller.status = nextStatus;

    var user = state.users.find(function (u) { return u.userId === seller.userId; });
    if (user) {
      user.sellerStatus = nextStatus === 'Active' ? 'Active' : 'Inactive';
    }

    if (nextStatus !== 'Active' && state.sellerAuth && state.sellerAuth.sellerId === sellerId) {
      state.sellerAuth = { isLoggedIn: false, userId: null, sellerId: null };
    }

    saveState(state);
    return { ok: true, seller: seller };
  }

  function removeSellerAccess(sellerId) {
    var state = loadState();
    var seller = (state.sellers || []).find(function (s) { return s.sellerId === sellerId; });
    if (!seller) return { ok: false, message: 'Seller not found.' };

    var user = state.users.find(function (u) { return u.userId === seller.userId; });
    if (user) {
      user.sellerStatus = 'None';
      user.sellerId = null;
    }

    state.sellers = state.sellers.filter(function (s) { return s.sellerId !== sellerId; });
    if (state.sellerAuth && state.sellerAuth.sellerId === sellerId) {
      state.sellerAuth = { isLoggedIn: false, userId: null, sellerId: null };
    }
    saveState(state);
    return { ok: true };
  }

  function getAdminProducts(state) {
    var s = state || loadState();
    return (s.products || []).filter(function (p) { return p.ownerType === 'Admin'; });
  }

  function addAdminProduct(data) {
    var state = loadState();
    var title = String(data.title || '').trim();
    var desc = String(data.description || '').trim();
    var pType = data.productType === 'Wholesale' ? 'Wholesale' : (data.productType === 'Retail' ? 'Retail' : '');
    var price = Number(data.price);
    var stock = Number(data.stock);

    if (!title || !desc || !pType || isNaN(price) || price < 0 || isNaN(stock) || stock < 0) {
      return { ok: false, message: 'Provide valid required fields, numeric price >= 0, stock >= 0, and Product Type.' };
    }

    var dup = state.products.some(function (p) {
      return p.ownerType === 'Admin' && p.title.toLowerCase() === title.toLowerCase() && (p.productType || p.catalogType) === pType;
    });
    if (dup) {
      return { ok: false, message: 'An Admin product with this name and type already exists.' };
    }

    var nextNum = state.products.length + 1;
    var productId = 'PRD-ADM-' + String(nextNum).padStart(3, '0') + '-' + String(Date.now()).slice(-3);
    var sku = 'ADM-' + String(nextNum).padStart(3, '0');
    var imgUrl = String(data.imageUrl || '').trim();

    var product = {
      productId: productId,
      sku: sku,
      title: title,
      description: desc,
      productType: pType,
      catalogType: pType,
      category: String(data.category || 'Category A'),
      price: price,
      moq: pType === 'Wholesale' ? Math.max(1, Number(data.moq) || 10) : 1,
      stock: Math.floor(stock),
      published: data.published !== false,
      inStock: Math.floor(stock) > 0,
      ownerType: 'Admin',
      sellerId: null,
      badge: pType,
      imageUrl: imgUrl,
      imageAvailable: Boolean(imgUrl)
    };

    state.products.unshift(product);
    saveState(state);
    return { ok: true, product: product };
  }

  function updateAdminProduct(productId, data) {
    var state = loadState();
    var product = state.products.find(function (p) { return p.productId === productId; });
    if (!product) return { ok: false, message: 'Product not found.' };
    if (product.ownerType !== 'Admin') {
      return { ok: false, message: 'Access denied: Admin cannot modify Seller-owned products.' };
    }

    var title = String(data.title || '').trim();
    var desc = String(data.description || '').trim();
    var pType = data.productType === 'Wholesale' ? 'Wholesale' : (data.productType === 'Retail' ? 'Retail' : '');
    var price = Number(data.price);
    var stock = Number(data.stock);

    if (!title || !desc || !pType || isNaN(price) || price < 0 || isNaN(stock) || stock < 0) {
      return { ok: false, message: 'Provide valid required fields, numeric price >= 0, stock >= 0, and Product Type.' };
    }

    var imgUrl = String(data.imageUrl || '').trim();
    product.title = title;
    product.description = desc;
    product.productType = pType;
    product.catalogType = pType;
    product.badge = pType;
    product.category = String(data.category || product.category || 'Category A');
    product.price = price;
    product.stock = Math.floor(stock);
    product.inStock = product.stock > 0;
    product.moq = pType === 'Wholesale' ? Math.max(1, Number(data.moq) || product.moq || 10) : 1;
    product.published = Boolean(data.published);
    product.imageUrl = imgUrl;
    product.imageAvailable = Boolean(imgUrl);

    saveState(state);
    return { ok: true, product: product };
  }

  function deleteAdminProduct(productId) {
    var state = loadState();
    var product = state.products.find(function (p) { return p.productId === productId; });
    if (!product) return { ok: false, message: 'Product not found.' };
    if (product.ownerType !== 'Admin') {
      return { ok: false, message: 'Access denied: Admin cannot delete Seller-owned products.' };
    }
    state.products = state.products.filter(function (p) { return p.productId !== productId; });
    saveState(state);
    return { ok: true };
  }

  function toggleAdminPublish(productId) {
    var state = loadState();
    var product = state.products.find(function (p) { return p.productId === productId; });
    if (!product || product.ownerType !== 'Admin') return { ok: false, message: 'Access denied.' };
    product.published = !(product.published !== false);
    saveState(state);
    return { ok: true, product: product };
  }

  /* ------------------------------------------------------------------------
     ADMIN PORTAL — PROMOTIONS, SETTLEMENTS, SHIPMENTS & NOTIFICATIONS (Batch 8)
     ------------------------------------------------------------------------ */
  function requireAdminStateGuard(state) {
    var s = state || loadState();
    return Boolean(s.adminAuth && s.adminAuth.isLoggedIn && s.meta && s.meta.activeRole === 'Admin');
  }

  function getAllPromotions(state) {
    var s = state || loadState();
    return Array.isArray(s.promotions) ? s.promotions : [];
  }

  function addPromotion(data) {
    var state = loadState();
    if (!requireAdminStateGuard(state)) return { ok: false, message: 'Admin authentication required.' };

    var title = String(data.title || '').trim();
    var description = String(data.description || '').trim();
    var discountMessage = String(data.discountMessage || '').trim();
    var couponCode = String(data.couponCode || '').trim().toUpperCase();
    var imageUrl = String(data.imageUrl || '').trim();
    var published = Boolean(data.published);
    var active = Boolean(data.active);

    if (!title || !description || !discountMessage) {
      return { ok: false, message: 'Promotion Title, Description, and Discount Message are required.' };
    }

    if (published && active && getActivePromotions(state).length >= 10) {
      return { ok: false, message: 'Maximum limit of 10 active published promotions reached. Deactivate or unpublish an existing promotion first.' };
    }

    var dup = (state.promotions || []).some(function (p) {
      return p.title.toLowerCase() === title.toLowerCase();
    });
    if (dup) {
      return { ok: false, message: 'A promotion with this title already exists.' };
    }

    var promo = {
      promotionId: 'PRM-' + String(101 + (state.promotions || []).length) + '-' + String(Date.now()).slice(-3),
      title: title,
      description: description,
      discountMessage: discountMessage,
      couponCode: couponCode || '',
      discountAmount: Number(data.discountAmount) || 0,
      imageUrl: imageUrl,
      published: published,
      active: active,
      createdAt: new Date().toISOString()
    };

    if (!Array.isArray(state.promotions)) state.promotions = [];
    state.promotions.unshift(promo);
    saveState(state);
    return { ok: true, promotion: promo };
  }

  function updatePromotion(promotionId, data) {
    var state = loadState();
    if (!requireAdminStateGuard(state)) return { ok: false, message: 'Admin authentication required.' };

    var promo = (state.promotions || []).find(function (p) { return p.promotionId === promotionId; });
    if (!promo) return { ok: false, message: 'Promotion not found.' };

    var title = String(data.title || '').trim();
    var description = String(data.description || '').trim();
    var discountMessage = String(data.discountMessage || '').trim();
    var couponCode = String(data.couponCode || '').trim().toUpperCase();
    var imageUrl = String(data.imageUrl || '').trim();
    var published = Boolean(data.published);
    var active = Boolean(data.active);

    if (!title || !description || !discountMessage) {
      return { ok: false, message: 'Promotion Title, Description, and Discount Message are required.' };
    }

    var wasLive = Boolean(promo.published && promo.active);
    var willBeLive = Boolean(published && active);
    if (!wasLive && willBeLive && getActivePromotions(state).length >= 10) {
      return { ok: false, message: 'Maximum limit of 10 active published promotions reached. Deactivate another promotion first.' };
    }

    promo.title = title;
    promo.description = description;
    promo.discountMessage = discountMessage;
    promo.couponCode = couponCode || '';
    promo.discountAmount = Number(data.discountAmount) || 0;
    promo.imageUrl = imageUrl;
    promo.published = published;
    promo.active = active;

    saveState(state);
    return { ok: true, promotion: promo };
  }

  function togglePromotionActive(promotionId) {
    var state = loadState();
    if (!requireAdminStateGuard(state)) return { ok: false, message: 'Admin authentication required.' };

    var promo = (state.promotions || []).find(function (p) { return p.promotionId === promotionId; });
    if (!promo) return { ok: false, message: 'Promotion not found.' };

    var nextActive = !promo.active;
    if (nextActive && promo.published && getActivePromotions(state).length >= 10) {
      return { ok: false, message: 'Maximum limit of 10 active published promotions reached. Cannot activate another.' };
    }

    promo.active = nextActive;
    saveState(state);
    return { ok: true, promotion: promo };
  }

  function deletePromotion(promotionId) {
    var state = loadState();
    if (!requireAdminStateGuard(state)) return { ok: false, message: 'Admin authentication required.' };
    state.promotions = (state.promotions || []).filter(function (p) { return p.promotionId !== promotionId; });
    saveState(state);
    return { ok: true };
  }

  function getAllSettlements(state) {
    var s = state || loadState();
    return Array.isArray(s.settlements) ? s.settlements : [];
  }

  function markSettlementOwnerPaid(settlementId) {
    var state = loadState();
    if (!requireAdminStateGuard(state)) return { ok: false, message: 'Admin authentication required.' };

    var st = (state.settlements || []).find(function (x) { return x.settlementId === settlementId; });
    if (!st) return { ok: false, message: 'Settlement record not found.' };
    if (st.ownerPaymentStatus === 'Paid') {
      return { ok: false, message: 'Owner payment has already been marked as Paid.' };
    }

    // Admin updates ONLY ownerPaymentStatus and paymentDate; never sellerReceiptStatus
    st.ownerPaymentStatus = 'Paid';
    st.paymentDate = new Date().toISOString();

    if (!Array.isArray(state.adminNotifications)) state.adminNotifications = [];
    var antfId = 'ANTF-SET-' + settlementId;
    if (!state.adminNotifications.some(function (n) { return n.notificationId === antfId; })) {
      var sellerUname = getSellerUsernameBySellerId(state, st.sellerId);
      state.adminNotifications.unshift({
        notificationId: antfId,
        category: 'Settlement updates',
        title: 'Owner Payment Marked Paid: ' + settlementId,
        message: 'Marked Owner Payment as Paid for @' + (sellerUname || 'seller') + ' (Order ' + st.orderId + '). Status: ' + getSettlementComputedStatus(st) + '.',
        read: false,
        date: new Date().toISOString()
      });
    }

    if (!state.sellerNotifications) state.sellerNotifications = {};
    if (!Array.isArray(state.sellerNotifications[st.sellerId])) state.sellerNotifications[st.sellerId] = [];
    state.sellerNotifications[st.sellerId].unshift({
      notificationId: 'SNTF-PAY-' + settlementId,
      sellerId: st.sellerId,
      category: 'Settlement Updates',
      title: 'Owner Payment Paid: ' + settlementId,
      message: 'Admin marked Owner Payment as Paid. Please confirm receipt in Settlements.',
      read: false,
      date: new Date().toISOString()
    });

    saveState(state);
    return { ok: true, settlement: st };
  }

  function getAllOrdersForAdminShipments(state) {
    var s = state || loadState();
    return Array.isArray(s.orders) ? s.orders : [];
  }

  function updateAdminShipment(orderId, data) {
    var state = loadState();
    if (!requireAdminStateGuard(state)) return { ok: false, message: 'Admin authentication required.' };

    var validStatuses = ['Order Placed', 'Processing', 'Shipped', 'Out for Delivery', 'Delivered'];
    var nextStatus = data.orderStatus;
    if (validStatuses.indexOf(nextStatus) === -1) {
      return { ok: false, message: 'Invalid shipment status.' };
    }

    var order = (state.orders || []).find(function (o) { return o.orderId === orderId; });
    if (!order) return { ok: false, message: 'Order not found.' };

    var tracking = String(data.shippingId || '').trim();
    var courier = String(data.courierService || '').trim();
    if (!tracking || !courier) {
      return { ok: false, message: 'Tracking Code and Courier Service are required.' };
    }

    // Update ONLY shippingId, courierService, and orderStatus (preserve billId, paymentStatus, settlements)
    order.shippingId = tracking;
    order.courierService = courier;
    order.orderStatus = nextStatus;

    if (!state.notifications) state.notifications = {};
    if (!Array.isArray(state.notifications[order.userId])) state.notifications[order.userId] = [];
    state.notifications[order.userId].unshift({
      notificationId: 'NTF-ASHP-' + orderId + '-' + Date.now(),
      userId: order.userId,
      category: 'Shipment Updates',
      title: 'Shipment Updated: ' + orderId,
      message: 'Status: ' + nextStatus + ' • Tracking: ' + tracking + ' (' + courier + ').',
      orderId: orderId,
      read: false,
      date: new Date().toISOString()
    });

    if (!Array.isArray(state.adminNotifications)) state.adminNotifications = [];
    state.adminNotifications.unshift({
      notificationId: 'ANTF-SHP-' + orderId + '-' + Date.now(),
      category: 'Shipment updates',
      title: 'Admin Shipment Updated: ' + orderId,
      message: 'Updated ' + orderId + ' to ' + nextStatus + ' (Tracking: ' + tracking + ').',
      read: false,
      date: new Date().toISOString()
    });

    saveState(state);
    return { ok: true, order: order };
  }

  function getAdminNotifications(state) {
    var s = state || loadState();
    return Array.isArray(s.adminNotifications) ? s.adminNotifications : [];
  }

  function markAdminNotificationRead(notifId) {
    var state = loadState();
    if (!requireAdminStateGuard(state)) return state;
    var item = (state.adminNotifications || []).find(function (n) { return n.notificationId === notifId; });
    if (item) item.read = true;
    return saveState(state);
  }

  function markAllAdminNotificationsRead() {
    var state = loadState();
    if (!requireAdminStateGuard(state)) return state;
    (state.adminNotifications || []).forEach(function (n) { n.read = true; });
    return saveState(state);
  }

  function stepSellerStock(sellerId, productId, delta) {
    var state = loadState();
    var product = state.products.find(function (p) { return p.productId === productId; });
    if (!product || product.ownerType !== 'Seller' || product.sellerId !== sellerId) return { ok: false };
    product.stock = Math.max(0, (Number(product.stock) || 0) + delta);
    product.inStock = product.stock > 0;
    saveState(state);
    return { ok: true, product: product };
  }

  function toggleSellerPublish(sellerId, productId) {
    var state = loadState();
    var product = state.products.find(function (p) { return p.productId === productId; });
    if (!product || product.ownerType !== 'Seller' || product.sellerId !== sellerId) return { ok: false };
    product.published = !(product.published !== false);
    saveState(state);
    return { ok: true, product: product };
  }

  /* ------------------------------------------------------------------------
     ADMIN PORTAL — PROMOTIONS, SETTLEMENTS, SHIPMENTS & NOTIFICATIONS (Batch 8)
     ------------------------------------------------------------------------ */
  function requireAdminStateGuard(state) {
    var s = state || loadState();
    return Boolean(s.adminAuth && s.adminAuth.isLoggedIn && s.meta && s.meta.activeRole === 'Admin');
  }

  function getAllPromotions(state) {
    var s = state || loadState();
    return Array.isArray(s.promotions) ? s.promotions : [];
  }

  function addPromotion(data) {
    var state = loadState();
    if (!requireAdminStateGuard(state)) return { ok: false, message: 'Admin authentication required.' };

    var title = String(data.title || '').trim();
    var description = String(data.description || '').trim();
    var discountMessage = String(data.discountMessage || '').trim();
    var couponCode = String(data.couponCode || '').trim().toUpperCase();
    var imageUrl = String(data.imageUrl || '').trim();
    var published = Boolean(data.published);
    var active = Boolean(data.active);

    if (!title || !description || !discountMessage) {
      return { ok: false, message: 'Promotion Title, Description, and Discount Message are required.' };
    }

    if (published && active && getActivePromotions(state).length >= 10) {
      return { ok: false, message: 'Maximum limit of 10 active published promotions reached. Deactivate or unpublish an existing promotion first.' };
    }

    var dup = (state.promotions || []).some(function (p) {
      return p.title.toLowerCase() === title.toLowerCase();
    });
    if (dup) {
      return { ok: false, message: 'A promotion with this title already exists.' };
    }

    var promo = {
      promotionId: 'PRM-' + String(101 + (state.promotions || []).length) + '-' + String(Date.now()).slice(-3),
      title: title,
      description: description,
      discountMessage: discountMessage,
      couponCode: couponCode || '',
      discountAmount: Number(data.discountAmount) || 0,
      imageUrl: imageUrl,
      published: published,
      active: active,
      createdAt: new Date().toISOString()
    };

    if (!Array.isArray(state.promotions)) state.promotions = [];
    state.promotions.unshift(promo);
    saveState(state);
    return { ok: true, promotion: promo };
  }

  function updatePromotion(promotionId, data) {
    var state = loadState();
    if (!requireAdminStateGuard(state)) return { ok: false, message: 'Admin authentication required.' };

    var promo = (state.promotions || []).find(function (p) { return p.promotionId === promotionId; });
    if (!promo) return { ok: false, message: 'Promotion not found.' };

    var title = String(data.title || '').trim();
    var description = String(data.description || '').trim();
    var discountMessage = String(data.discountMessage || '').trim();
    var couponCode = String(data.couponCode || '').trim().toUpperCase();
    var imageUrl = String(data.imageUrl || '').trim();
    var published = Boolean(data.published);
    var active = Boolean(data.active);

    if (!title || !description || !discountMessage) {
      return { ok: false, message: 'Promotion Title, Description, and Discount Message are required.' };
    }

    var wasLive = Boolean(promo.published && promo.active);
    var willBeLive = Boolean(published && active);
    if (!wasLive && willBeLive && getActivePromotions(state).length >= 10) {
      return { ok: false, message: 'Maximum limit of 10 active published promotions reached. Deactivate another promotion first.' };
    }

    promo.title = title;
    promo.description = description;
    promo.discountMessage = discountMessage;
    promo.couponCode = couponCode || '';
    promo.discountAmount = Number(data.discountAmount) || 0;
    promo.imageUrl = imageUrl;
    promo.published = published;
    promo.active = active;

    saveState(state);
    return { ok: true, promotion: promo };
  }

  function togglePromotionActive(promotionId) {
    var state = loadState();
    if (!requireAdminStateGuard(state)) return { ok: false, message: 'Admin authentication required.' };

    var promo = (state.promotions || []).find(function (p) { return p.promotionId === promotionId; });
    if (!promo) return { ok: false, message: 'Promotion not found.' };

    var nextActive = !promo.active;
    if (nextActive && promo.published && getActivePromotions(state).length >= 10) {
      return { ok: false, message: 'Maximum limit of 10 active published promotions reached. Cannot activate another.' };
    }

    promo.active = nextActive;
    saveState(state);
    return { ok: true, promotion: promo };
  }

  function deletePromotion(promotionId) {
    var state = loadState();
    if (!requireAdminStateGuard(state)) return { ok: false, message: 'Admin authentication required.' };
    state.promotions = (state.promotions || []).filter(function (p) { return p.promotionId !== promotionId; });
    saveState(state);
    return { ok: true };
  }

  function getAllSettlements(state) {
    var s = state || loadState();
    return Array.isArray(s.settlements) ? s.settlements : [];
  }

  function markSettlementOwnerPaid(settlementId) {
    var state = loadState();
    if (!requireAdminStateGuard(state)) return { ok: false, message: 'Admin authentication required.' };

    var st = (state.settlements || []).find(function (x) { return x.settlementId === settlementId; });
    if (!st) return { ok: false, message: 'Settlement record not found.' };
    if (st.ownerPaymentStatus === 'Paid') {
      return { ok: false, message: 'Owner payment has already been marked as Paid.' };
    }

    // Admin updates ONLY ownerPaymentStatus and paymentDate; never sellerReceiptStatus
    st.ownerPaymentStatus = 'Paid';
    st.paymentDate = new Date().toISOString();

    if (!Array.isArray(state.adminNotifications)) state.adminNotifications = [];
    var antfId = 'ANTF-SET-' + settlementId;
    if (!state.adminNotifications.some(function (n) { return n.notificationId === antfId; })) {
      var sellerUname = getSellerUsernameBySellerId(state, st.sellerId);
      state.adminNotifications.unshift({
        notificationId: antfId,
        category: 'Settlement updates',
        title: 'Owner Payment Marked Paid: ' + settlementId,
        message: 'Marked Owner Payment as Paid for @' + (sellerUname || 'seller') + ' (Order ' + st.orderId + '). Status: ' + getSettlementComputedStatus(st) + '.',
        read: false,
        date: new Date().toISOString()
      });
    }

    if (!state.sellerNotifications) state.sellerNotifications = {};
    if (!Array.isArray(state.sellerNotifications[st.sellerId])) state.sellerNotifications[st.sellerId] = [];
    state.sellerNotifications[st.sellerId].unshift({
      notificationId: 'SNTF-PAY-' + settlementId,
      sellerId: st.sellerId,
      category: 'Settlement Updates',
      title: 'Owner Payment Paid: ' + settlementId,
      message: 'Admin marked Owner Payment as Paid. Please confirm receipt in Settlements.',
      read: false,
      date: new Date().toISOString()
    });

    saveState(state);
    return { ok: true, settlement: st };
  }

  function getAllOrdersForAdminShipments(state) {
    var s = state || loadState();
    return Array.isArray(s.orders) ? s.orders : [];
  }

  function updateAdminShipment(orderId, data) {
    var state = loadState();
    if (!requireAdminStateGuard(state)) return { ok: false, message: 'Admin authentication required.' };

    var validStatuses = ['Order Placed', 'Processing', 'Shipped', 'Out for Delivery', 'Delivered'];
    var nextStatus = data.orderStatus;
    if (validStatuses.indexOf(nextStatus) === -1) {
      return { ok: false, message: 'Invalid shipment status.' };
    }

    var order = (state.orders || []).find(function (o) { return o.orderId === orderId; });
    if (!order) return { ok: false, message: 'Order not found.' };

    var tracking = String(data.shippingId || '').trim();
    var courier = String(data.courierService || '').trim();
    if (!tracking || !courier) {
      return { ok: false, message: 'Tracking Code and Courier Service are required.' };
    }

    // Update ONLY shippingId, courierService, and orderStatus (preserve billId, paymentStatus, settlements)
    order.shippingId = tracking;
    order.courierService = courier;
    order.orderStatus = nextStatus;

    if (!state.notifications) state.notifications = {};
    if (!Array.isArray(state.notifications[order.userId])) state.notifications[order.userId] = [];
    state.notifications[order.userId].unshift({
      notificationId: 'NTF-ASHP-' + orderId + '-' + Date.now(),
      userId: order.userId,
      category: 'Shipment Updates',
      title: 'Shipment Updated: ' + orderId,
      message: 'Status: ' + nextStatus + ' • Tracking: ' + tracking + ' (' + courier + ').',
      orderId: orderId,
      read: false,
      date: new Date().toISOString()
    });

    if (!Array.isArray(state.adminNotifications)) state.adminNotifications = [];
    state.adminNotifications.unshift({
      notificationId: 'ANTF-SHP-' + orderId + '-' + Date.now(),
      category: 'Shipment updates',
      title: 'Admin Shipment Updated: ' + orderId,
      message: 'Updated ' + orderId + ' to ' + nextStatus + ' (Tracking: ' + tracking + ').',
      read: false,
      date: new Date().toISOString()
    });

    saveState(state);
    return { ok: true, order: order };
  }

  function getAdminNotifications(state) {
    var s = state || loadState();
    return Array.isArray(s.adminNotifications) ? s.adminNotifications : [];
  }

  function markAdminNotificationRead(notifId) {
    var state = loadState();
    if (!requireAdminStateGuard(state)) return state;
    var item = (state.adminNotifications || []).find(function (n) { return n.notificationId === notifId; });
    if (item) item.read = true;
    return saveState(state);
  }

  function markAllAdminNotificationsRead() {
    var state = loadState();
    if (!requireAdminStateGuard(state)) return state;
    (state.adminNotifications || []).forEach(function (n) { n.read = true; });
    return saveState(state);
  }

  // Initialize localStorage immediately on script load
  loadState();

  global.DaraGoState = {
    STORAGE_KEY: STORAGE_KEY,
    getState: loadState,
    saveState: saveState,
    resetState: resetState,
    setActiveRole: setActiveRole,
    getActiveUser: getActiveUser,
    getActiveSeller: getActiveSeller,
    getProductsBySeller: getProductsBySeller,
    getProductsByType: getProductsByType,
    getActivePromotions: getActivePromotions,
    getSettlementComputedStatus: getSettlementComputedStatus,
    addPlaceholderCartItem: addPlaceholderCartItem,
    getCartCount: getCartCount,
    updateCartItemQty: updateCartItemQty,
    removeCartItem: removeCartItem,
    getCartTotals: getCartTotals,
    createOrderFromPendingPayment: createOrderFromPendingPayment,
    getCurrentCustomerId: getCurrentCustomerId,
    getWishlistUserId: getWishlistUserId,
    getCustomerWishlist: getCustomerWishlist,
    isProductInWishlist: isProductInWishlist,
    toggleWishlistItem: toggleWishlistItem,
    removeWishlistItem: removeWishlistItem,
    getCustomerAddresses: getCustomerAddresses,
    saveCustomerAddress: saveCustomerAddress,
    deleteCustomerAddress: deleteCustomerAddress,
    setDefaultAddress: setDefaultAddress,
    getCustomerNotifications: getCustomerNotifications,
    markNotificationRead: markNotificationRead,
    markAllNotificationsRead: markAllNotificationsRead,
    respondToSellerInvitation: respondToSellerInvitation,
    loginSeller: loginSeller,
    logoutSeller: logoutSeller,
    getSellerScopedMetrics: getSellerScopedMetrics,
    addSellerProduct: addSellerProduct,
    updateSellerProduct: updateSellerProduct,
    deleteSellerProduct: deleteSellerProduct,
    stepSellerStock: stepSellerStock,
    toggleSellerPublish: toggleSellerPublish,
    getSellerOrders: getSellerOrders,
    updateSellerShipment: updateSellerShipment,
    getSellerSettlements: getSellerSettlements,
    confirmSellerSettlementReceipt: confirmSellerSettlementReceipt,
    changeSellerPassword: changeSellerPassword,
    getSellerNotifications: getSellerNotifications,
    markSellerNotificationRead: markSellerNotificationRead,
    markAllSellerNotificationsRead: markAllSellerNotificationsRead,
    loginAdmin: loginAdmin,
    logoutAdmin: logoutAdmin,
    getAdminDashboardMetrics: getAdminDashboardMetrics,
    getAdminProductAnalytics: getAdminProductAnalytics,
    sendSellerInvitation: sendSellerInvitation,
    setSellerAccountStatus: setSellerAccountStatus,
    removeSellerAccess: removeSellerAccess,
    getAdminProducts: getAdminProducts,
    addAdminProduct: addAdminProduct,
    updateAdminProduct: updateAdminProduct,
    deleteAdminProduct: deleteAdminProduct,
    toggleAdminPublish: toggleAdminPublish,
    getAllPromotions: getAllPromotions,
    addPromotion: addPromotion,
    updatePromotion: updatePromotion,
    togglePromotionActive: togglePromotionActive,
    deletePromotion: deletePromotion,
    getAllSettlements: getAllSettlements,
    markSettlementOwnerPaid: markSettlementOwnerPaid,
    getAllOrdersForAdminShipments: getAllOrdersForAdminShipments,
    updateAdminShipment: updateAdminShipment,
    getAdminNotifications: getAdminNotifications,
    markAdminNotificationRead: markAdminNotificationRead,
    markAllAdminNotificationsRead: markAllAdminNotificationsRead,
    normalizeUsername: normalizeUsername,
    isValidUsername: isValidUsername,
    updateCustomerUsername: updateCustomerUsername,
    getSellerUsernameBySellerId: getSellerUsernameBySellerId
  };
})(window);
