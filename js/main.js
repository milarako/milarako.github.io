(() => {
  'use strict';
  const s = window.SITE, root = document.body.dataset.root;
  const $ = q => document.querySelector(q);
  const all = q => [...document.querySelectorAll(q)];
  const el = (tag, cls, txt) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (txt !== undefined) n.textContent = txt;
    return n;
  };
  const links = {
    phone: 'tel:' + s.phoneInternational,
    phone2: 'tel:' + s.phone2.replace(/\D/g, ''),
    email: 'mailto:' + s.email,
    map: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(s.mapQuery)
  };
  all('[data-field]').forEach(n => n.textContent = s[n.dataset.field] || '');
  all('[data-link]').forEach(n => {
    n.href = links[n.dataset.link];
    if (n.dataset.link === 'map') {
      n.target = '_blank';
      n.rel = 'noopener noreferrer';
    }
  });
  all('[data-year]').forEach(n => n.textContent = new Date().getFullYear());
  all('[data-social]').forEach(n => {
    n.className = 'social';
    const accounts = [
      ['Instagram', s.instagram],
      ['Facebook', s.facebook],
      ['Viber', s.viber ? 'viber://chat?number=' + encodeURIComponent(s.phoneInternational) : ''],
      ['WhatsApp', s.whatsapp ? 'https://wa.me/' + s.phoneInternational.replace(/\D/g, '') : '']
    ];
    for (const [label, url] of accounts) {
      if (!url) continue;
      const link = el('a', '', label);
      link.href = url;
      if (url.startsWith('https:')) {
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
      }
      n.append(link);
    }
  });

  const theme = $('#theme');
  function themeLabel() {
    const dark = document.documentElement.dataset.theme === 'dark';
    theme.textContent = dark ? '☀' : '☾';
    theme.setAttribute('aria-label', dark ? 'Uključi svetlu temu' : 'Uključi tamnu temu');
  }
  themeLabel();
  theme.onclick = () => {
    const value = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = value;
    try { localStorage.setItem('md-theme', value); } catch (e) {}
    themeLabel();
  };

  const menu = $('#menu'), nav = $('#nav');
  function toggle(open) {
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Zatvori meni' : 'Otvori meni');
    menu.textContent = open ? '×' : '☰';
  }
  menu.onclick = () => toggle(menu.getAttribute('aria-expanded') !== 'true');
  nav.addEventListener('click', e => {
    if (e.target.closest('a')) toggle(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      toggle(false);
      menu.focus();
    }
  });
  matchMedia('(min-width: 901px)').addEventListener('change', () => toggle(false));

  function icon(item) {
    const n = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    n.setAttribute('viewBox', '0 0 24 24');
    n.setAttribute('aria-hidden', 'true');
    n.setAttribute('fill', 'none');
    n.setAttribute('stroke', item.color);
    n.setAttribute('stroke-width', '1.7');
    n.setAttribute('stroke-linecap', 'round');
    n.setAttribute('stroke-linejoin', 'round');
    const path = document.createElementNS(n.namespaceURI, 'path');
    path.setAttribute('d', item.path);
    n.append(path);
    return n;
  }
  all('[data-vaillant]').forEach(n => {
    const fallback = () => {
      n.replaceChildren(el('span', '', 'Vaillant'), el('small', '', 'Ovlašćeni servis · MD Sistem'));
    };
    if (s.vaillantLogo) {
      const image = el('img');
      image.src = root + s.vaillantLogo;
      image.alt = 'Vaillant';
      image.onerror = fallback;
      n.append(image);
    } else fallback();
  });
  const services = $('[data-services]');
  if (services) s.services.forEach(item => {
    const card = el('article', 'service-card'), image = el('div', 'service-icon');
    image.append(icon(item));
    card.append(image, el('h3', '', item.title), el('p', '', item.description));
    services.append(card);
  });

  function picture(item) {
    const image = el('img');
    image.src = root + item.image;
    image.alt = item.title + ' – ilustracija usluge';
    image.width = 640;
    image.height = 400;
    image.loading = 'lazy';
    image.addEventListener('error', () => {
      image.hidden = true;
      image.after(el('p', '', 'Slika nije dostupna.'));
    }, { once: true });
    return image;
  }
  const gallery = $('[data-gallery]');
  if (gallery) {
    const filters = $('[data-filters]'), dialog = $('#lightbox');
    const image = dialog.querySelector('img'), caption = dialog.querySelector('p');
    let selected = 'Sve', visible = [], index = 0, opener;
    function show() {
      const item = visible[index];
      if (!item) return;
      image.hidden = false;
      image.src = root + item.image;
      image.alt = item.title + ' – ilustracija usluge';
      caption.textContent = `${item.title} · ${index + 1}/${visible.length}`;
    }
    image.onerror = () => {
      image.hidden = true;
      caption.textContent = 'Slika nije dostupna.';
    };
    function move(delta) {
      index = (index + delta + visible.length) % visible.length;
      show();
    }
    function render(category) {
      selected = category;
      visible = s.services.filter(item => category === 'Sve' || item.category === category);
      gallery.replaceChildren();
      visible.forEach((item, i) => {
        const card = el('button', 'gallery-card');
        card.type = 'button';
        card.dataset.category = item.category;
        card.append(picture(item), el('strong', '', item.title));
        card.onclick = () => {
          opener = card;
          index = i;
          show();
          dialog.showModal();
          document.body.style.overflow = 'hidden';
        };
        gallery.append(card);
      });
      [...filters.children].forEach(n => {
        n.setAttribute('aria-pressed', String(n.dataset.category === selected));
      });
      $('[data-empty]').hidden = visible.length > 0;
    }
    const categories = ['Sve', ...new Set(s.services.map(item => item.category))];
    categories.forEach(category => {
      const button = el('button', '', category);
      button.type = 'button';
      button.dataset.category = category;
      button.onclick = () => render(category);
      filters.append(button);
    });
    const param = new URLSearchParams(location.search).get('category');
    render(categories.includes(param) ? param : 'Sve');
    dialog.querySelector('.close').onclick = () => dialog.close();
    dialog.querySelector('.prev').onclick = () => move(-1);
    dialog.querySelector('.next').onclick = () => move(1);
    dialog.addEventListener('click', e => {
      if (e.target === dialog) dialog.close();
    });
    dialog.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        move(e.key === 'ArrowLeft' ? -1 : 1);
      }
    });
    dialog.addEventListener('close', () => {
      document.body.style.overflow = '';
      opener?.focus();
    });
  }

  const form = $('#contact-form');
  if (form) {
    const select = $('[data-service-select]'), status = $('#form-status');
    const button = form.querySelector('button');
    s.services.forEach(item => {
      const option = el('option', '', item.title);
      option.value = item.title;
      select.append(option);
    });
    const service = new URLSearchParams(location.search).get('service');
    if (s.services.some(item => item.title === service)) select.value = service;
    const inactive = 'Forma trenutno nije aktivna. Pozovite nas telefonom ili pošaljite email.';
    if (!s.contactEndpoint) status.textContent = inactive;
    form.addEventListener('submit', async e => {
      e.preventDefault();
      if (!form.reportValidity() || button.disabled) return;
      const data = new FormData(form);
      if (!String(data.get('name')).trim() || !/[0-9]{3}/.test(String(data.get('phone')).replace(/\D/g, ''))) {
        status.textContent = 'Unesite ispravno ime i telefon.';
        return;
      }
      if (!s.contactEndpoint) {
        status.textContent = inactive;
        return;
      }
      button.disabled = true;
      status.textContent = 'Slanje…';
      try {
        const response = await fetch(s.contactEndpoint, {
          method: 'POST', body: data, headers: { Accept: 'application/json' }
        });
        if (!response.ok) throw Error();
        status.textContent = 'Upit je uspešno poslat.';
        form.reset();
      } catch (e) {
        status.textContent = 'Slanje nije uspelo. Pokušajte ponovo ili nas pozovite.';
      } finally {
        button.disabled = false;
      }
    });
  }

  const schema = el('script');
  schema.type = 'application/ld+json';
  schema.textContent = JSON.stringify({
    '@context': 'https://schema.org', '@type': 'LocalBusiness',
    name: s.name, url: s.siteUrl, telephone: s.phoneInternational, email: s.email,
    address: { '@type': 'PostalAddress', streetAddress: s.address },
    openingHours: 'Mo-Fr 08:00-16:00', image: s.siteUrl + 'images/logo-light.webp'
  });
  document.head.append(schema);
})();

(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const layer = document.createElement('div');
  layer.className = 'snow-layer';
  layer.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 34; i++) {
    const flake = document.createElement('span');
    flake.className = 'snowflake';
    flake.style.left = Math.random() * 100 + '%';
    flake.style.animationDuration = 8 + Math.random() * 10 + 's';
    flake.style.animationDelay = -Math.random() * 16 + 's';
    flake.style.opacity = .35 + Math.random() * .55;
    flake.style.fontSize = 8 + Math.random() * 12 + 'px';
    layer.append(flake);
  }
  document.body.append(layer);
})();
