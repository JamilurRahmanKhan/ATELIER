(function () {
  const currentPage = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();

  function getCleanLabel(el) {
    if (!el) return '';
    const clone = el.cloneNode(true);
    clone.querySelectorAll('.material-symbols-outlined, [data-cart-count]').forEach((node) => node.remove());
    return (clone.textContent || '')
      .replace(/[_•]/g, ' ')
      .replace(/[^a-zA-Z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
  }

  const PAGE_MAP = {
    'home': 'index.html',
    'shop': 'shop.html',
    'shop now': 'shop.html',
    'continue shopping': 'shop.html',
    'shop collection': 'shop.html',
    'all products': 'shop.html',
    'new arrivals': 'shop.html',
    'best sellers': 'shop.html',
    'explore categories': 'category-home-essentials.html',
    'view all categories': 'category-home-essentials.html',
    'home essentials': 'category-home-essentials.html',
    'shop decor': 'category-home-essentials.html',
    'decor': 'category-home-essentials.html',
    'view current sales': 'deals.html',
    'shop the sale': 'deals.html',
    'deals': 'deals.html',
    'deals offers': 'deals.html',
    'explore all deals': 'deals.html',
    'featured product': 'product-midnight-chronograph.html',
    'featured products': 'shop.html',
    'browse': 'shop.html',
    'browse the collection': 'shop.html',
    'our story': 'about.html',
    'about': 'about.html',
    'our journal': 'about.html',
    'contact': 'contact.html',
    'contact support': 'contact.html',
    'chat with an expert': 'contact.html',
    'submit inquiry': 'contact.html',
    'track order': 'order-success.html',
    'order tracking': 'order-success.html',
    'proceed to checkout': 'checkout.html',
    'checkout': 'checkout.html',
    'place order': 'order-success.html',
    'buy now': 'checkout.html',
    'shopping cart': 'cart.html',
    'cart': 'cart.html',
    'download invoice pdf': 'order-success.html',
    'contact our support team 24 7': 'contact.html',
    'accessories': 'shop.html'
  };

  const ACTIVE_GROUPS = {
    'index.html': ['index.html'],
    'shop.html': ['shop.html', 'product-midnight-chronograph.html', 'category-home-essentials.html'],
    'category-home-essentials.html': ['category-home-essentials.html'],
    'deals.html': ['deals.html'],
    'about.html': ['about.html'],
    'contact.html': ['contact.html'],
    'cart.html': ['cart.html', 'checkout.html', 'order-success.html']
  };

  function resolveRoute(label) {
    return PAGE_MAP[label] || null;
  }

  function initMobileMenu() {
    const menuBtn = document.querySelector('[data-menu-toggle]');
    const menu = document.getElementById('mobile-menu');
    if (!menuBtn || !menu) return;

    const openClass = 'is-open';

    function closeMenu() {
      menu.classList.add('hidden');
      menu.classList.remove(openClass);
      menuBtn.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('menu-open');
      const icon = menuBtn.querySelector('.material-symbols-outlined');
      if (icon) icon.textContent = 'menu';
    }

    function openMenu() {
      menu.classList.remove('hidden');
      requestAnimationFrame(() => menu.classList.add(openClass));
      menuBtn.setAttribute('aria-expanded', 'true');
      document.body.classList.add('menu-open');
      const icon = menuBtn.querySelector('.material-symbols-outlined');
      if (icon) icon.textContent = 'close';
    }

    menuBtn.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      const expanded = menuBtn.getAttribute('aria-expanded') === 'true';
      if (expanded) closeMenu();
      else openMenu();
    });

    menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', closeMenu));

    window.addEventListener('resize', function () {
      if (window.innerWidth >= 1024) closeMenu();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeMenu();
    });

    document.addEventListener('click', function (e) {
      if (menu.classList.contains('hidden')) return;
      if (!e.target.closest('#mobile-menu') && !e.target.closest('[data-menu-toggle]')) closeMenu();
    });
  }

  function initRoutes() {
    document.querySelectorAll('a, button').forEach((el) => {
      const label = getCleanLabel(el);
      const direct = resolveRoute(label);
      if (!direct) return;

      if (el.tagName === 'A') {
        const href = (el.getAttribute('href') || '').trim();
        if (!href || href === '#') el.setAttribute('href', direct);
      } else if (!el.hasAttribute('data-cart-action')) {
        el.setAttribute('data-route', direct);
        el.addEventListener('click', function () {
          window.location.href = direct;
        });
      }
    });

    document.querySelectorAll('a[href="#"]').forEach((a) => {
      const direct = resolveRoute(getCleanLabel(a));
      if (direct) a.setAttribute('href', direct);
    });
  }

  function initActiveNav() {
    document.querySelectorAll('.nav-link, .mobile-nav-link').forEach((link) => {
      const href = (link.getAttribute('href') || '').toLowerCase();
      Object.entries(ACTIVE_GROUPS).forEach(([navHref, pages]) => {
        if (href === navHref && pages.includes(currentPage)) link.classList.add('is-active');
      });
    });
  }

  function initCategoryTiles() {
    document.querySelectorAll('.group.cursor-pointer').forEach((tile) => {
      if (tile.querySelector('a, button')) return;
      const labelNode = tile.querySelector('p, h3, h4');
      const label = labelNode ? getCleanLabel(labelNode) : '';
      let route = null;
      if (['home', 'home living', 'decor', 'kitchenware', 'lighting', 'bedding', 'storage'].includes(label)) {
        route = 'category-home-essentials.html';
      } else if (['beauty', 'electronics', 'fashion', 'grocery', 'accessories'].includes(label)) {
        route = 'shop.html';
      }
      if (!route) return;
      tile.classList.add('category-tile');
      tile.setAttribute('role', 'link');
      tile.setAttribute('tabindex', '0');
      tile.addEventListener('click', () => {
        window.location.href = route;
      });
      tile.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          window.location.href = route;
        }
      });
    });
  }

  function initProductLinks() {
    const targets = new Set();
    document.querySelectorAll('[data-product-card="true"]').forEach((node) => {
      const card = node.closest('.group, .rounded-2xl, .rounded-xl, article, .bg-surface-container-lowest') || node;
      targets.add(card);
    });

    document.querySelectorAll('.group, article, .rounded-xl, .rounded-2xl').forEach((card) => {
      if (card.closest('header, footer, nav, aside')) return;
      const title = card.querySelector('h3, h4');
      const image = card.querySelector('img');
      const priceText = (card.textContent || '').replace(/\s+/g, ' ');
      if (!title || !image) return;
      if (!(/\$\d+/.test(priceText) || /add to cart/i.test(priceText) || /featured picks/i.test(document.body.textContent || ''))) return;
      if (title.textContent.trim().length < 2) return;
      targets.add(card);
    });

    targets.forEach((card) => {
      if (!card || card.dataset.linkBound === 'true') return;
      const title = card.querySelector('h1, h2, h3, h4');
      if (!title) return;
      card.dataset.linkBound = 'true';
      card.classList.add('product-link-card');
      card.setAttribute('role', 'link');
      card.setAttribute('tabindex', '0');
      const route = card.getAttribute('data-product-route') || 'product-midnight-chronograph.html';

      if (!title.querySelector('a')) {
        title.innerHTML = '<a class="product-title-link" href="' + route + '">' + title.innerHTML + '</a>';
      }

      const activate = function () {
        window.location.href = route;
      };

      card.addEventListener('click', (e) => {
        if (e.target.closest('button, a, input, select, textarea, label')) return;
        activate();
      });

      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          activate();
        }
      });
    });
  }

  function getCart() {
    try {
      return JSON.parse(localStorage.getItem('atelier-demo-cart') || '[]');
    } catch (e) {
      return [];
    }
  }

  function saveCart(cart) {
    localStorage.setItem('atelier-demo-cart', JSON.stringify(cart));
    updateCartCount();
  }

  function updateCartCount() {
    const count = getCart().reduce((sum, item) => sum + (item.qty || 1), 0);
    document.querySelectorAll('[data-cart-count]').forEach((el) => {
      el.textContent = count;
    });
  }

  function addDefaultItem(name) {
    const cart = getCart();
    const found = cart.find((item) => item.name === name);
    if (found) found.qty += 1;
    else cart.push({ name, qty: 1 });
    saveCart(cart);
  }

  function initCartButtons() {
    updateCartCount();
    document.querySelectorAll('button').forEach((btn) => {
      const txt = getCleanLabel(btn);
      if (txt === 'add to cart') {
        btn.setAttribute('data-cart-action', 'add');
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          const scope = btn.closest('.product-link-card, [data-product-card="true"], div, article, section');
          const titleEl = scope && scope.querySelector('h3, h2, h1, h4');
          addDefaultItem(titleEl ? titleEl.textContent.trim() : 'Atelier Item');
          const originalText = btn.dataset.originalText || btn.textContent;
          btn.dataset.originalText = originalText;
          btn.textContent = 'Added';
          btn.disabled = true;
          setTimeout(() => {
            btn.textContent = originalText;
            btn.disabled = false;
          }, 900);
        });
      }
    });
  }

  function initQuantityControls() {
    document.querySelectorAll('button').forEach((btn) => {
      const txt = getCleanLabel(btn);
      if (txt === 'add' || txt === 'remove') {
        btn.addEventListener('click', () => {
          const wrap = btn.parentElement;
          if (!wrap) return;
          const countNode = Array.from(wrap.children).find((n) => /^\d+$/.test((n.textContent || '').trim()));
          if (!countNode) return;
          let val = parseInt(countNode.textContent.trim(), 10) || 1;
          val = txt === 'add' ? val + 1 : Math.max(1, val - 1);
          countNode.textContent = String(val);
        });
      }
    });
  }

  function initAccordions() {
    document.querySelectorAll('button').forEach((btn) => {
      const txt = getCleanLabel(btn);
      if (
        txt.includes('how long does shipping typically take') ||
        txt.includes('what is your return policy') ||
        txt.includes('can i change my order after it s placed')
      ) {
        const next = btn.parentElement && btn.parentElement.querySelector('p');
        if (next) {
          next.style.display = 'none';
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            next.style.display = next.style.display === 'none' ? 'block' : 'none';
          });
        }
      }
    });
  }


  function initResponsiveLayout() {
    function apply() {
      const w = window.innerWidth || document.documentElement.clientWidth;
      document.documentElement.classList.toggle('is-mobile-view', w < 768);
      document.documentElement.classList.toggle('is-tablet-view', w >= 768 && w < 1024);

      document.querySelectorAll('.sticky').forEach((el) => {
        if (w < 1024) {
          el.dataset.originalPosition = el.dataset.originalPosition || el.style.position || '';
          el.style.position = 'static';
          el.style.top = 'auto';
        } else if (el.dataset.originalPosition !== undefined) {
          el.style.position = el.dataset.originalPosition;
        }
      });

      if (w < 768) {
        const page = document.querySelector('[data-page]');
        if (!page) return;
        const pageName = page.getAttribute('data-page') || '';

        const oversizeBlocks = page.querySelectorAll('main > *, section > *, aside > *');
        oversizeBlocks.forEach((el) => {
          if (el.scrollWidth > window.innerWidth + 24) {
            el.style.maxWidth = '100%';
          }
        });

        if (pageName === 'checkout_page') {
          page.querySelectorAll('.grid.grid-cols-1.md\:grid-cols-2.gap-4, .grid.grid-cols-2.gap-4, .grid.grid-cols-1.md\:grid-cols-3.gap-4').forEach((el) => {
            el.style.gridTemplateColumns = '1fr';
          });
          page.querySelectorAll('.col-span-2').forEach((el) => {
            el.style.gridColumn = 'auto';
          });
          const steps = page.querySelector('.flex.items-center.space-x-4.md\:space-x-12');
          if (steps) steps.style.minWidth = 'max-content';
        }

        if (pageName === 'shop_all_products') {
          const grid = page.querySelector('.grid.grid-cols-1.sm\:grid-cols-2.xl\:grid-cols-3.\32 xl\:grid-cols-4');
          if (grid) grid.style.gridTemplateColumns = '1fr';
        }
      }
    }

    apply();
    let timer = null;
    window.addEventListener('resize', function () {
      clearTimeout(timer);
      timer = setTimeout(apply, 120);
    });
    window.addEventListener('orientationchange', apply);
  }

  initMobileMenu();
  initRoutes();
  initActiveNav();
  initCategoryTiles();
  initProductLinks();
  initCartButtons();
  initQuantityControls();
  initAccordions();
  initResponsiveLayout();
})();
