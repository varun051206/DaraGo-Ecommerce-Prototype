/**
 * DaraGo Prototype — Customer Authentication (Batch 3)
 * Simulated client-side auth using localStorage only.
 * Not real authentication, database, or email delivery.
 */
(function (global) {
  'use strict';

  function getRedirectTarget() {
    var params = new URLSearchParams(global.location.search);
    return params.get('redirect') || 'checkout-address.html';
  }

  function showFormError(el, msg) {
    if (!el) return;
    var textEl = el.querySelector('[data-error-text]') || el;
    textEl.textContent = msg;
    el.classList.remove('d-none');
  }

  function hideFormError(el) {
    if (!el) return;
    el.classList.add('d-none');
  }

  function initLogin() {
    var form = document.getElementById('customerLoginForm');
    var emailEl = document.getElementById('loginEmail');
    var pwEl = document.getElementById('loginPassword');
    var toggleBtn = document.getElementById('toggleLoginPw');
    var toggleIcon = document.getElementById('toggleLoginPwIcon');
    var errorEl = document.getElementById('loginError');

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
      hideFormError(errorEl);

      var email = emailEl ? emailEl.value.trim().toLowerCase() : '';
      var pw = pwEl ? pwEl.value : '';

      if (!email || !pw) {
        showFormError(errorEl, 'Please enter both email and password.');
        return;
      }

      var state = global.DaraGoState.getState();
      var matched = state.users.find(function (u) {
        return (u.email || '').toLowerCase() === email && u.password === pw;
      });

      if (!matched) {
        showFormError(errorEl, 'Invalid demo credentials. Check your email/password or sign up for a new Demo User account.');
        return;
      }

      state.meta.activeRole = 'Demo User';
      state.meta.activeUserId = matched.userId;
      state.customerAuth = {
        isLoggedIn: true,
        userId: matched.userId,
        email: matched.email,
        fullName: matched.fullName || 'Demo User'
      };
      global.DaraGoState.saveState(state);
      global.DaraGoUI.showToast('Signed in as ' + matched.userId + ' (Demo User).');
      global.location.href = getRedirectTarget();
    });
  }

  function initSignup() {
    var form = document.getElementById('customerSignupForm');
    var nameEl = document.getElementById('signupName');
    var usernameEl = document.getElementById('signupUsername');
    var emailEl = document.getElementById('signupEmail');
    var phoneEl = document.getElementById('signupPhone');
    var pwEl = document.getElementById('signupPassword');
    var confirmEl = document.getElementById('signupConfirm');
    var errorEl = document.getElementById('signupError');

    if (!form) return;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      hideFormError(errorEl);

      var fullName = nameEl ? nameEl.value.trim() : '';
      var rawUsername = usernameEl ? usernameEl.value.trim() : '';
      var username = global.DaraGoState.normalizeUsername(rawUsername);
      var email = emailEl ? emailEl.value.trim().toLowerCase() : '';
      var phone = phoneEl ? phoneEl.value.trim() : '';
      var pw = pwEl ? pwEl.value : '';
      var confirm = confirmEl ? confirmEl.value : '';

      if (!fullName || !username || !email || !phone || !pw || !confirm) {
        showFormError(errorEl, 'All fields are required.');
        return;
      }
      if (!global.DaraGoState.isValidUsername(username)) {
        showFormError(errorEl, 'Username must be 3–30 characters using lowercase letters, numbers, ".", "_" or "-".');
        return;
      }
      if (pw.length < 6) {
        showFormError(errorEl, 'Password must be at least 6 characters.');
        return;
      }
      if (pw !== confirm) {
        showFormError(errorEl, 'Passwords do not match.');
        return;
      }

      var state = global.DaraGoState.getState();
      var usernameExists = state.users.some(function (u) {
        return global.DaraGoState.normalizeUsername(u.username) === username;
      });
      if (usernameExists) {
        showFormError(errorEl, 'This username is already taken. Please choose a different username.');
        return;
      }
      var exists = state.users.some(function (u) {
        return (u.email || '').toLowerCase() === email;
      });
      if (exists) {
        showFormError(errorEl, 'An account with this email already exists in localStorage.');
        return;
      }

      var newUserId = 'USR-' + String(1001 + state.users.length);
      var newUser = {
        userId: newUserId,
        username: username,
        roleLabel: 'Demo User',
        fullName: fullName,
        email: email,
        mobile: phone,
        password: pw,
        sellerStatus: 'None',
        sellerId: null
      };

      state.users.push(newUser);
      state.meta.activeRole = 'Demo User';
      state.meta.activeUserId = newUserId;
      state.customerAuth = {
        isLoggedIn: true,
        userId: newUserId,
        username: username,
        email: email,
        fullName: fullName
      };
      global.DaraGoState.saveState(state);

      global.DaraGoUI.showToast('Demo User account @' + username + ' created.');
      global.location.href = getRedirectTarget();
    });
  }

  function initForgotPassword() {
    var step1Form = document.getElementById('forgotStep1Form');
    var step2Form = document.getElementById('forgotStep2Form');
    var emailEl = document.getElementById('resetEmail');
    var codeDisplayEl = document.getElementById('simulatedCodeNotice');
    var codeInputEl = document.getElementById('resetCodeInput');
    var newPwEl = document.getElementById('resetNewPassword');
    var confirmPwEl = document.getElementById('resetConfirmPassword');
    var errorEl = document.getElementById('resetError');
    var successEl = document.getElementById('resetSuccess');

    var pendingEmail = null;
    var generatedCode = null;

    if (step1Form) {
      step1Form.addEventListener('submit', function (e) {
        e.preventDefault();
        hideFormError(errorEl);

        var email = emailEl ? emailEl.value.trim().toLowerCase() : '';
        if (!email) {
          showFormError(errorEl, 'Please enter your registered email address.');
          return;
        }

        var state = global.DaraGoState.getState();
        var user = state.users.find(function (u) {
          return (u.email || '').toLowerCase() === email;
        });
        if (!user) {
          showFormError(errorEl, 'No demo account found for that email in localStorage.');
          return;
        }

        pendingEmail = email;
        generatedCode = String(Math.floor(100000 + Math.random() * 900000));

        if (codeDisplayEl) {
          codeDisplayEl.innerHTML =
            '<strong>Email delivery not connected.</strong> Simulated one-time verification code: <code class="font-mono-code">' + generatedCode + '</code>';
          codeDisplayEl.classList.remove('d-none');
        }
        if (step2Form) step2Form.classList.remove('d-none');
      });
    }

    if (step2Form) {
      step2Form.addEventListener('submit', function (e) {
        e.preventDefault();
        hideFormError(errorEl);

        var enteredCode = codeInputEl ? codeInputEl.value.trim() : '';
        var newPw = newPwEl ? newPwEl.value : '';
        var confirmPw = confirmPwEl ? confirmPwEl.value : '';

        if (!enteredCode || enteredCode !== generatedCode) {
          showFormError(errorEl, 'Invalid verification code.');
          return;
        }
        if (!newPw || newPw.length < 6) {
          showFormError(errorEl, 'New password must be at least 6 characters.');
          return;
        }
        if (newPw !== confirmPw) {
          showFormError(errorEl, 'New passwords do not match.');
          return;
        }

        var state = global.DaraGoState.getState();
        var user = state.users.find(function (u) {
          return (u.email || '').toLowerCase() === pendingEmail;
        });
        if (user) {
          user.password = newPw;
          global.DaraGoState.saveState(state);
        }

        step2Form.classList.add('d-none');
        if (successEl) successEl.classList.remove('d-none');
        global.DaraGoUI.showToast('Demo password updated in localStorage.');
      });
    }
  }

  global.DaraGoAuth = {
    initLogin: initLogin,
    initSignup: initSignup,
    initForgotPassword: initForgotPassword
  };
})(window);
