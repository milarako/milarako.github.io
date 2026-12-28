import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import test from 'node:test';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = file => readFileSync(path.join(root, file), 'utf8');
const home = read('index.html'), contact = read('contact/index.html');
const css = read('css/style.css'), js = read('js/main.js');
const context = { window: {} };
vm.runInNewContext(read('js/site-data.js'), context);
const site = context.window.SITE;
new vm.Script(js);

test('Contact form is ready for an endpoint and retains direct contact links', () => {
  assert.match(contact, /<form class="tile" id="contact-form" aria-describedby="form-status">/);
  assert.match(contact, /name="name" required/);
  assert.match(contact, /name="phone" type="tel" required/);
  assert.match(contact, /type="checkbox" name="consent" required/);
  assert.match(contact, /data-link="phone"/);
  assert.match(contact, /data-link="email"/);
  assert.match(js, /email: 'mailto:' \+ s.email/);
  assert.match(site.phoneInternational, /^\+\d{8,15}$/);
  assert.match(site.email, /^[^\s@]+@[^\s@]+\.[^\s@]+$/);
  assert.equal(site.contactEndpoint, '');
  assert.match(js, /if \(!s.contactEndpoint\) \{\s*status.textContent = inactive;\s*return;/);
});

test('Both themes use the existing logo on a readable dark-theme surface', () => {
  assert.doesNotMatch(js, /logo-dark|MutationObserver/);
  assert.match(css, /html\[data-theme=dark\] \[data-theme-logo\]\{background:#f4f7fa/);
  assert.ok(existsSync(path.join(root, 'images/logo-light.webp')));
});

test('Navigation text has at least 4.5:1 contrast in both themes', () => {
  const luminance = hex => {
    const color = hex.match(/[a-f\d]{2}/gi).map(v => parseInt(v, 16) / 255);
    return color.map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)
      .reduce((sum, v, i) => sum + v * [.2126, .7152, .0722][i], 0);
  };
  for (const [foreground, background] of [
    ['102a43', 'ffffff'], ['08786f', 'ffffff'],
    ['edf5fc', '101d2b'], ['77ddd0', '101d2b']
  ]) {
    const values = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
    assert.ok((values[0] + .05) / (values[1] + .05) >= 4.5);
    assert.ok(read('css/variables.css').includes('#' + foreground));
  }
  for (const [, rule] of css.matchAll(/\.header nav a[^{]*\{([^}]+)\}/g)) {
    assert.doesNotMatch(rule, /opacity:/);
  }
});

test('Opening names the service and location, with calling as the first action', () => {
  assert.match(home, /MD Sistem · Sirig/);
  assert.match(home, /<h1>Vodoinstalacije,<br><span>grejanje i servis\.<\/span><\/h1>/);
  const actions = home.match(/<div class="actions">([\s\S]*?)<\/div>/)[1];
  assert.match(actions.trim(), /^<a class="button" data-link="phone">Pozovite nas/);
  assert.match(actions, /class="button secondary" href="#usluge"/);
});

test('Illustrations do not occupy a home gallery or claim to be completed work', () => {
  assert.doesNotMatch(home, /data-preview|preview-lightbox|gallery-grid/);
  assert.doesNotMatch(js, /data-preview|preview-lightbox/);
  assert.match(read('gallery/index.html'), /nisu fotografije izvedenih radova/);
});

test('Six services use three desktop columns', () => {
  assert.equal(site.services.length, 6);
  assert.match(css, /\.services\{display:grid;grid-template-columns:repeat\(3,minmax\(0,1fr\)\)/);
  assert.match(css, /\.services,\.gallery-grid,\.footer-grid\{grid-template-columns:repeat\(2,1fr\)/);
  assert.match(css, /\.hero-grid,\.services,\.gallery-grid,\.footer-grid,\.promo,\.trust\{grid-template-columns:1fr/);
});

test('Original snow is decorative, does not block clicks, and respects reduced motion', () => {
  assert.match(js, /if \(matchMedia\('\(prefers-reduced-motion: reduce\)'\)\.matches\) return;/);
  assert.match(js, /layer\.setAttribute\('aria-hidden', 'true'\)/);
  assert.match(js, /i < 34/);
  assert.match(css, /\.snow-layer\{[^}]*pointer-events:none/);
  assert.match(css, /@keyframes snowfall/);
});

test('All pages retain navigation, accessibility hooks and valid local assets', () => {
  for (const file of ['index.html', 'contact/index.html', 'gallery/index.html', 'vaillant/index.html', '404.html']) {
    const html = read(file);
    assert.equal((html.match(/<h1\b/g) || []).length, 1, file);
    assert.match(html, /class="skip" href="#main"/);
    assert.match(html, /id="menu"/);
    assert.match(html, /id="theme"/);
    for (const [, attribute, url] of html.matchAll(/\b(href|src)="([^"]*)"/g)) {
      if (!url || /^(?:https?:|mailto:|tel:)/.test(url)) continue;
      if (url.startsWith('#')) {
        assert.ok(html.includes(`id="${url.slice(1)}"`), `${file}: ${url}`);
        continue;
      }
      const local = url.startsWith('/') ? path.join(root, url.slice(1)) : path.resolve(root, path.dirname(file), url);
      assert.ok(existsSync(local), `${file}: missing ${attribute} ${url}`);
      if (statSync(local).isDirectory()) assert.ok(existsSync(path.join(local, 'index.html')));
    }
    for (const [, field] of html.matchAll(/data-field="([^"]+)"/g)) {
      assert.ok(Object.hasOwn(site, field), `${file}: unknown field ${field}`);
    }
  }
  for (const service of site.services) assert.ok(existsSync(path.join(root, service.image)));
});
