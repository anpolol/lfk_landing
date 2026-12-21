(function () {
  'use strict';

  function qs(sel, root) {
    return (root || document).querySelector(sel);
  }

  function qsa(sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  }

  /* ---------- booking modal ---------- */
  function initBooking() {
    var openers = qsa('[data-book-open]');
    var overlay = qs('[data-book-modal]');
    if (!openers.length || !overlay) return;

    var dialog = qs('.spec-modal', overlay);
    var closeBtn = qs('[data-book-close]', overlay);
    var lastFocus = null;

    function focusables() {
      return qsa('a[href], button:not([disabled])', overlay).filter(function (el) {
        return el.offsetParent !== null || el === closeBtn;
      });
    }

    function open(e) {
      if (e) e.preventDefault();
      lastFocus = document.activeElement;
      overlay.classList.add('is-open');
      overlay.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      if (closeBtn) closeBtn.focus();
    }

    function close() {
      if (!overlay.classList.contains('is-open')) return;
      overlay.classList.remove('is-open');
      overlay.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
    }

    openers.forEach(function (btn) {
      btn.addEventListener('click', open);
    });

    if (closeBtn) closeBtn.addEventListener('click', close);

    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) close();
    });

    document.addEventListener('keydown', function (e) {
      if (!overlay.classList.contains('is-open')) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        close();
        return;
      }
      if (e.key !== 'Tab') return;
      var items = focusables();
      if (!items.length) return;
      var first = items[0];
      var last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });

    qsa('a.spec-modal-icon', overlay).forEach(function (a) {
      a.addEventListener('click', close);
    });
  }

  /* ---------- document lightbox ---------- */
  function initLightbox() {
    var triggers = qsa('[data-doc-lightbox]');
    if (!triggers.length) return;

    var box = document.createElement('div');
    box.className = 'spec-lightbox';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-hidden', 'true');
    box.setAttribute('aria-label', 'Просмотр документа');
    box.innerHTML =
      '<div class="spec-lightbox__bar">' +
      '<button type="button" data-lb-zoom-in>Увеличить</button>' +
      '<button type="button" data-lb-zoom-out>Уменьшить</button>' +
      '<button type="button" data-lb-close>Закрыть</button>' +
      '</div>' +
      '<div class="spec-lightbox__stage"><img alt=""></div>';
    document.body.appendChild(box);

    var stage = qs('.spec-lightbox__stage', box);
    var img = qs('img', stage);
    var btnIn = qs('[data-lb-zoom-in]', box);
    var btnOut = qs('[data-lb-zoom-out]', box);
    var btnClose = qs('[data-lb-close]', box);
    var lastFocus = null;
    var scale = 1;
    var minScale = 1;
    var maxScale = 4;

    function applyScale() {
      img.style.transform = 'scale(' + scale + ')';
    }

    function setScale(next) {
      scale = Math.min(maxScale, Math.max(minScale, next));
      applyScale();
    }

    function openFrom(trigger) {
      var href = trigger.getAttribute('href');
      if (!href) return;
      lastFocus = document.activeElement;
      var label = trigger.getAttribute('data-doc-label') || 'Документ';
      img.alt = label;
      img.removeAttribute('src');
      scale = 1;
      applyScale();
      img.onload = function () {
        var fit = Math.min(1, (stage.clientWidth - 24) / Math.max(img.naturalWidth, 1));
        minScale = Math.max(0.35, fit);
        scale = Math.max(minScale, Math.min(1, fit * 1.05));
        applyScale();
      };
      img.src = href;
      box.classList.add('is-open');
      box.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      btnClose.focus();
    }

    function close() {
      if (!box.classList.contains('is-open')) return;
      box.classList.remove('is-open');
      box.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      img.removeAttribute('src');
      if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
    }

    triggers.forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        openFrom(a);
      });
    });

    btnClose.addEventListener('click', close);
    btnIn.addEventListener('click', function () { setScale(scale + 0.25); });
    btnOut.addEventListener('click', function () { setScale(scale - 0.25); });

    box.addEventListener('click', function (e) {
      if (e.target === box || e.target === stage) close();
    });

    document.addEventListener('keydown', function (e) {
      if (!box.classList.contains('is-open')) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        close();
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      initBooking();
      initLightbox();
    });
  } else {
    initBooking();
    initLightbox();
  }
})();
