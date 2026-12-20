'use strict';

/* =====================================================
   LE CAFÉ — script.js
   Estrutura:
   1. CONFIGURAÇÕES (edite aqui)
   2. DADOS (produtos, eventos, galeria, mensagens)
   3. UTILITÁRIOS
   4. CARDÁPIO
   5. CARRINHO
   6. PAINÉIS (carrinho, checkout, lightbox)
   7. CHECKOUT / WHATSAPP
   8. GALERIA E EVENTOS
   9. INTERFACE (menu, animações, cabeçalho)
   10. INICIALIZAÇÃO
   ===================================================== */


/* =====================================================
   1. CONFIGURAÇÕES — PERSONALIZE AQUI
   ===================================================== */
const CONFIG = {
  // Número comercial no formato internacional, só dígitos. Ex.: '5579999999999'
  // (55 = Brasil, 79 = DDD de Aracaju, depois o número).
  // Deixe vazio até ter o número oficial: o WhatsApp abrirá sem contato definido.
  whatsappNumber: '',

  storeName: 'Le Café',
  locale: 'pt-BR',
  currency: 'BRL',

  // Mostra o aviso "itens e valores demonstrativos" no cardápio.
  // Troque para false quando substituir os produtos pelos reais.
  showDemoNotice: true,

  storageKey: 'lecafe_cart_v1'
};


/* =====================================================
   2. DADOS
   ===================================================== */

/* Categorias do cardápio (a ordem define a ordem dos filtros) */
const CATEGORIES = [
  'Bolos',
  'Doces artesanais',
  'Brownies',
  'Tortas',
  'Sobremesas',
  'Kits especiais',
  'Encomendas personalizadas'
];

/* ----------------------------------------------------
   PRODUTOS — DADOS DEMONSTRATIVOS
   Nomes, descrições, imagens e preços abaixo são EXEMPLOS.
   Substitua pelos dados comerciais reais do Le Café.
   - price: número (ex.: 12.5). Use null para "sob consulta" (vira botão de orçamento).
   - available: false mostra "Indisponível".
   - image: fotos ficam em assets/images/
   ---------------------------------------------------- */
const PRODUCTS = [
  { id: 'bolo-chocolate',     name: 'Bolo de Chocolate com Ganache', category: 'Bolos',            description: 'Massa úmida de chocolate com recheio e cobertura de ganache.',        price: 89.00, emoji: '🎂', color: '#E8D5C0', available: true },
  { id: 'docinhos-finos',     name: 'Docinhos Finos Sortidos',       category: 'Doces artesanais', description: 'Docinhos delicados, preparados em pequenas porções.',                 price: 42.00, emoji: '🍬', color: '#F3D9DC', available: true },
  { id: 'brownie-classico',   name: 'Brownie Clássico',              category: 'Brownies',         description: 'Úmido por dentro, casquinha crocante por fora.',                      price: 12.00, emoji: '🍫', color: '#D7C4B5', available: true },
  { id: 'torta-limao',        name: 'Torta de Limão',                category: 'Tortas',           description: 'Base amanteigada, creme cítrico e cobertura leve.',                   price: 79.00, emoji: '🥧', color: '#F3EBB8', available: true },
  { id: 'pudim',              name: 'Pudim Artesanal',               category: 'Sobremesas',       description: 'Textura cremosa com calda de caramelo.',                              price: 36.00, emoji: '🍮', color: '#F3E2BF', available: true },
  { id: 'kit-presente',       name: 'Kit Presente Afetivo',          category: 'Kits especiais',   description: 'Caixa especial com doces e mimos para presentear.',                   price: 98.00, emoji: '🎁', color: '#EBD3D6', available: true },
  { id: 'bolo-personalizado', name: 'Bolo Personalizado',            category: 'Encomendas personalizadas', description: 'Bolo ou mesa de doces sob medida para aniversários e comemorações. Solicite um orçamento.', price: null, emoji: '✨', color: '#E9D5C3', available: true }
];

/* ----------------------------------------------------
   EVENTOS — a primeira foto é a maior (destaque).
   Substitua títulos, legendas e descrições (alt) pelos reais.
   ---------------------------------------------------- */
const EVENTS = [
  { title: 'Casamentos',   caption: 'Cerimônias e recepções com flores, luz quente e muito afeto.', image: 'assets/images/evento-casamento.png',   alt: 'Casamento no Le Café' },
  { title: 'Celebrações',  caption: 'Mesas pensadas com afeto para cada história.',                 image: 'assets/images/evento-casamento-2.png', alt: 'Celebração no Le Café' }
];

/* ----------------------------------------------------
   GALERIA — 6 fotos (3 próprias + as 3 de eventos).
   Edite a legenda (caption) e a descrição (alt) conforme cada foto.
   ---------------------------------------------------- */
const GALLERY = [
  { image: 'assets/images/hero.png',               alt: 'Ambiente do Le Café',         caption: 'Ambientes' },
  { image: 'assets/images/evento-casamento.png',   alt: 'Casamento no Le Café',        caption: 'Casamentos' },
  { image: 'assets/images/evento-casamento-2.png', alt: 'Celebração no Le Café',       caption: 'Celebrações' }
];

/* Mensagens iniciais dos botões de orçamento (data-quote no HTML) */
const QUOTE_MESSAGES = {
  bolo: 'Olá, Le Café! Gostaria de solicitar um orçamento para um bolo personalizado.\n\nData do evento:\nNúmero de convidados:\nIdeias ou tema:',
  mesa: 'Olá, Le Café! Gostaria de solicitar um orçamento para uma mesa de doces.\n\nData do evento:\nNúmero de convidados:\nIdeias ou tema:',
  evento: 'Olá, Le Café! Gostaria de planejar um evento com vocês.\n\nTipo de evento:\nData:\nNúmero de convidados:',
  geral: 'Olá, Le Café! Gostaria de mais informações.'
};


/* =====================================================
   3. UTILITÁRIOS
   ===================================================== */
const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

const currencyFormatter = new Intl.NumberFormat(CONFIG.locale, { style: 'currency', currency: CONFIG.currency });
const formatPrice = (value) => currencyFormatter.format(value);

const isPriced = (product) => typeof product.price === 'number' && Number.isFinite(product.price);

function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[ch]));
}

function normalizeText(text) {
  return String(text).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}

/* Imagem provisória elegante, usada quando a foto ainda não existe em assets/images */
function placeholderImage(label) {
  const text = escapeHTML(String(label || '').slice(0, 42));
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800">` +
    `<rect width="800" height="800" fill="#E8D5C0"/>` +
    `<rect x="28" y="28" width="744" height="744" fill="none" stroke="#B28A55" stroke-width="2"/>` +
    `<rect x="44" y="44" width="712" height="712" fill="none" stroke="#B28A55" stroke-width="1" opacity=".6"/>` +
    `<text x="400" y="390" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-size="84" fill="#572B32">Le Café</text>` +
    `<text x="400" y="460" text-anchor="middle" font-family="Georgia,serif" font-size="26" fill="#51352D">${text}</text>` +
    `</svg>`;
  return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
}

/* Troca uma imagem que falhou pelo quadro provisório */
function applyFallback(img) {
  if (img.dataset.fallback) return;
  img.dataset.fallback = '1';

  /* Foto principal do topo: some e deixa o fundo vinho (o texto continua legível) */
  if (img.classList.contains('hero__img')) {
    img.style.display = 'none';
    return;
  }
  img.src = placeholderImage(img.alt);
}

function initImageFallback() {
  document.addEventListener('error', (event) => {
    if (event.target instanceof HTMLImageElement) applyFallback(event.target);
  }, true);

  /* Imagens que já falharam antes do script carregar */
  $$('img').forEach((img) => {
    if (img.complete && img.naturalWidth === 0) applyFallback(img);
  });
}

function whatsappUrl(text = '') {
  const number = String(CONFIG.whatsappNumber).replace(/\D/g, '');
  const base = number ? `https://wa.me/${number}` : 'https://wa.me/';
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

/* Abre um link em nova aba (funciona melhor que window.open com noopener) */
function openExternal(url) {
  const link = document.createElement('a');
  link.href = url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  document.body.appendChild(link);
  link.click();
  link.remove();
}

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (error) {
    return fallback;
  }
}

function saveJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    /* navegador sem armazenamento: o site continua funcionando sem persistência */
  }
}

let toastTimer = null;
function showToast(message) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2800);
}

const getProduct = (id) => PRODUCTS.find((product) => product.id === id);


/* =====================================================
   4. CARDÁPIO
   ===================================================== */
function productCardHTML(p) {
  const action = isPriced(p)
    ? `<button type="button" class="btn btn--primary menu-add" data-add="${escapeHTML(p.id)}">Adicionar ao carrinho</button>`
    : `<a class="btn btn--outline" href="https://wa.me/" data-quote="bolo" target="_blank" rel="noopener">Solicitar orçamento</a>`;
  const price = isPriced(p) ? formatPrice(p.price) : 'Sob consulta';
  return `
    <article class="item">
      <div class="item-visual" style="background:${escapeHTML(p.color)}" aria-hidden="true">${p.emoji}</div>
      <div class="item-info">
        <h3>${escapeHTML(p.name)}</h3>
        <p>${escapeHTML(p.description)}</p>
        <strong>${price}</strong>
        ${action}
      </div>
    </article>`;
}

function renderMenu() {
  const grid = $('#cardapioGrid');
  if (!grid) return;
  grid.innerHTML = PRODUCTS.map(productCardHTML).join('');
  grid.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-add]');
    if (btn) addToCart(btn.dataset.add);
  });
  const notice = $('#menuNotice');
  if (notice) notice.hidden = !CONFIG.showDemoNotice;
}



/* =====================================================
   5. CARRINHO
   ===================================================== */
const cart = { items: [] }; /* [{ id, qty }] */

function loadCart() {
  const saved = loadJSON(CONFIG.storageKey, []);
  cart.items = Array.isArray(saved)
    ? saved.filter((item) => item && typeof item.id === 'string' && Number.isInteger(item.qty) && item.qty > 0)
    : [];
}

function saveCart() {
  saveJSON(CONFIG.storageKey, cart.items);
}

/* Linhas válidas: produto ainda existe, tem preço e está disponível */
function getCartLines() {
  return cart.items
    .map((item) => ({ product: getProduct(item.id), qty: item.qty }))
    .filter((line) => line.product && isPriced(line.product));
}

const getCartCount = () => getCartLines().reduce((sum, line) => sum + line.qty, 0);
const getCartSubtotal = () => getCartLines().reduce((sum, line) => sum + line.product.price * line.qty, 0);
/* Entrega a combinar: o total é igual ao subtotal. */
const getCartTotal = () => getCartSubtotal();

function addToCart(id) {
  const product = getProduct(id);
  if (!product || !isPriced(product) || product.available === false) return;

  const existing = cart.items.find((item) => item.id === id);
  if (existing) existing.qty = Math.min(existing.qty + 1, 99);
  else cart.items.push({ id, qty: 1 });

  saveCart();
  updateCartUI(true);
  showToast(`${product.name} foi adicionado ao carrinho.`);
}

function changeQty(id, delta) {
  const item = cart.items.find((entry) => entry.id === id);
  if (!item) return;
  item.qty = Math.min(Math.max(item.qty + delta, 1), 99);
  saveCart();
  updateCartUI();
}

function removeFromCart(id) {
  cart.items = cart.items.filter((item) => item.id !== id);
  saveCart();
  updateCartUI();
}

function clearCart() {
  cart.items = [];
  saveCart();
  updateCartUI();
}

function cartItemHTML({ product, qty }) {
  return `
    <div class="cart-item">
      <div class="cart-item__thumb" style="background:${escapeHTML(product.color)};display:flex;align-items:center;justify-content:center;font-size:1.8rem" aria-hidden="true">${product.emoji}</div>
      <div>
        <p class="cart-item__name">${escapeHTML(product.name)}</p>
        <p class="cart-item__unit">${formatPrice(product.price)} cada</p>
        <div class="qty" role="group" aria-label="Quantidade de ${escapeHTML(product.name)}">
          <button type="button" data-dec="${escapeHTML(product.id)}" aria-label="Diminuir quantidade">−</button>
          <span aria-live="polite">${qty}</span>
          <button type="button" data-inc="${escapeHTML(product.id)}" aria-label="Aumentar quantidade">+</button>
        </div>
      </div>
      <div class="cart-item__side">
        <span class="cart-item__total">${formatPrice(product.price * qty)}</span>
        <button type="button" class="cart-item__remove" data-remove="${escapeHTML(product.id)}">Remover</button>
      </div>
    </div>`;
}

function updateCartUI(animate = false) {
  const lines = getCartLines();
  const count = getCartCount();

  const badge = $('#cartCount');
  badge.textContent = count;
  if (animate) {
    badge.classList.remove('bump');
    void badge.offsetWidth; /* reinicia a animação */
    badge.classList.add('bump');
  }

  $('#cartItems').innerHTML = lines.length
    ? lines.map(cartItemHTML).join('')
    : `<div class="cart-empty"><strong>Seu carrinho está vazio</strong><p>Escolha algo especial no cardápio.</p></div>`;

  $('#cartSubtotal').textContent = formatPrice(getCartSubtotal());
  $('#cartTotal').textContent = formatPrice(getCartTotal());

  const checkoutButton = $('#checkoutOpen');
  checkoutButton.disabled = lines.length === 0;
  $('#clearCart').hidden = lines.length === 0;
}

function initCart() {
  loadCart();
  updateCartUI();

  $('#cartOpen').addEventListener('click', () => openPanel('cartPanel'));

  $('#cartItems').addEventListener('click', (event) => {
    const inc = event.target.closest('[data-inc]');
    const dec = event.target.closest('[data-dec]');
    const remove = event.target.closest('[data-remove]');
    if (inc) changeQty(inc.dataset.inc, 1);
    if (dec) changeQty(dec.dataset.dec, -1);
    if (remove) removeFromCart(remove.dataset.remove);
  });

  $('#clearCart').addEventListener('click', () => {
    if (confirm('Deseja esvaziar o carrinho?')) clearCart();
  });

  $('#checkoutOpen').addEventListener('click', openCheckout);
}


/* =====================================================
   6. PAINÉIS (carrinho, checkout, lightbox)
   ===================================================== */
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
let activePanel = null;
let lastFocused = null;

function openPanel(id) {
  const panel = document.getElementById(id);
  if (!panel) return;

  if (activePanel && activePanel !== panel) closePanel(false);
  if (!activePanel) lastFocused = document.activeElement;

  panel.classList.add('is-open');
  panel.setAttribute('aria-hidden', 'false');
  document.body.classList.add('no-scroll');
  activePanel = panel;

  const target = $('[data-autofocus]', panel) || $(FOCUSABLE, panel);
  window.setTimeout(() => { if (target) target.focus(); }, 80);
}

function closePanel(restoreFocus = true) {
  if (!activePanel) return;
  activePanel.classList.remove('is-open');
  activePanel.setAttribute('aria-hidden', 'true');
  activePanel = null;
  document.body.classList.remove('no-scroll');
  if (restoreFocus && lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
}

function initPanels() {
  /* Fecha ao clicar no fundo ou em qualquer elemento com data-close */
  document.addEventListener('click', (event) => {
    if (event.target.closest('[data-close]')) closePanel();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (activePanel) closePanel();
      else closeMenu();
      return;
    }

    if (activePanel && activePanel.id === 'lightboxPanel') {
      if (event.key === 'ArrowRight') stepLightbox(1);
      if (event.key === 'ArrowLeft') stepLightbox(-1);
    }

    /* Mantém o foco do teclado dentro do painel aberto */
    if (event.key === 'Tab' && activePanel) {
      const items = $$(FOCUSABLE, activePanel).filter((el) => el.getClientRects().length > 0);
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });
}


/* =====================================================
   7. CHECKOUT / WHATSAPP
   ===================================================== */
function openCheckout() {
  if (!getCartLines().length) {
    showToast('Seu carrinho está vazio.');
    return;
  }
  const previousFocus = lastFocused;
  closePanel(false);
  openPanel('checkoutPanel');
  lastFocused = previousFocus || $('#cartOpen');

  const count = getCartCount();
  $('#checkoutSummary').textContent =
    `${count} ${count === 1 ? 'item' : 'itens'} · Total: ${formatPrice(getCartTotal())} (entrega a combinar)`;
  $('#formError').hidden = true;
}

function maskPhone(value) {
  const digits = value.replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 2) return digits;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

function toggleAddressFields() {
  const delivery = $('input[name="delivery"]:checked').value;
  $('#addressGroup').hidden = delivery !== 'Entrega';
}

function showFormError(message, fieldId) {
  const error = $('#formError');
  error.textContent = message;
  error.hidden = false;
  if (fieldId) $('#' + fieldId).focus();
}

function buildOrderMessage(data) {
  const lines = getCartLines();
  const itemsText = lines
    .map(({ product, qty }) =>
      `• ${qty}x ${product.name} — ${formatPrice(product.price)} cada = ${formatPrice(product.price * qty)}`)
    .join('\n');

  let text = `*Novo pedido — ${CONFIG.storeName}*\n\n`;
  text += `*Cliente:* ${data.name}\n`;
  text += `*Telefone:* ${data.phone}\n`;
  text += `*Recebimento:* ${data.delivery}\n`;
  if (data.delivery === 'Entrega') {
    text += `*Endereço:* ${data.address}\n`;
    if (data.complement) text += `*Complemento:* ${data.complement}\n`;
  }
  text += `*Pagamento:* ${data.payment}\n\n`;
  text += `*Itens do pedido*\n${itemsText}\n\n`;
  text += `Subtotal: ${formatPrice(getCartSubtotal())}\n`;
  text += `Entrega: a combinar\n`;
  text += `*Total: ${formatPrice(getCartTotal())}*`;
  if (data.notes) text += `\n\n*Observações:* ${data.notes}`;
  return text;
}

function handleCheckoutSubmit(event) {
  event.preventDefault();
  $('#formError').hidden = true;

  if (!getCartLines().length) {
    showFormError('Seu carrinho está vazio.');
    return;
  }

  const data = {
    name: $('#cName').value.trim(),
    phone: $('#cPhone').value.trim(),
    delivery: $('input[name="delivery"]:checked').value,
    address: $('#cAddress').value.trim(),
    complement: $('#cComplement').value.trim(),
    payment: $('#cPayment').value,
    notes: $('#cNotes').value.trim()
  };

  if (data.name.length < 3) return showFormError('Informe seu nome completo.', 'cName');
  if (data.phone.replace(/\D/g, '').length < 10) return showFormError('Informe um telefone válido com DDD.', 'cPhone');
  if (data.delivery === 'Entrega' && data.address.length < 8) return showFormError('Informe o endereço para entrega.', 'cAddress');

  openExternal(whatsappUrl(buildOrderMessage(data)));

  clearCart();
  $('#checkoutForm').reset();
  toggleAddressFields();
  closePanel(false);
  showToast('Pedido enviado ao WhatsApp. Obrigado!');
}

function initCheckout() {
  $('#checkoutForm').addEventListener('submit', handleCheckoutSubmit);
  $$('input[name="delivery"]').forEach((radio) => radio.addEventListener('change', toggleAddressFields));
  $('#cPhone').addEventListener('input', (event) => { event.target.value = maskPhone(event.target.value); });
  toggleAddressFields();
}

/* Links de WhatsApp espalhados pelo site (data-quote) */
function initQuoteLinks() {
  $$('[data-quote]').forEach((link) => {
    const message = QUOTE_MESSAGES[link.dataset.quote] || QUOTE_MESSAGES.geral;
    link.href = whatsappUrl(message);
  });
}


/* =====================================================
   8. GALERIA E EVENTOS
   ===================================================== */
let lightboxIndex = 0;

function renderEvents() {
  $('#eventGrid').innerHTML = EVENTS.map((event) => `
    <figure class="event reveal">
      <img src="${escapeHTML(event.image)}" alt="${escapeHTML(event.alt)}" loading="lazy">
      <figcaption>
        <strong>${escapeHTML(event.title)}</strong>
        <span>${escapeHTML(event.caption)}</span>
      </figcaption>
    </figure>`).join('');
}

function renderGallery() {
  $('#galleryGrid').innerHTML = GALLERY.map((photo, index) => `
    <button type="button" class="gallery__item reveal" data-index="${index}" aria-label="Ampliar foto: ${escapeHTML(photo.alt)}">
      <img src="${escapeHTML(photo.image)}" alt="${escapeHTML(photo.alt)}" loading="lazy">
      <span class="gallery__cap">${escapeHTML(photo.caption)}</span>
    </button>`).join('');
}

function showLightboxPhoto(index) {
  const total = GALLERY.length;
  lightboxIndex = (index + total) % total;
  const photo = GALLERY[lightboxIndex];

  const img = $('#lightboxImg');
  delete img.dataset.fallback; /* permite novo fallback para cada foto */
  img.src = photo.image;
  img.alt = photo.alt;

  $('#lightboxCaption').textContent = photo.caption;
  $('#lightboxCount').textContent = `${lightboxIndex + 1} / ${total}`;
}

function stepLightbox(direction) {
  showLightboxPhoto(lightboxIndex + direction);
}

function initGallery() {
  renderEvents();
  renderGallery();

  $('#galleryGrid').addEventListener('click', (event) => {
    const item = event.target.closest('[data-index]');
    if (!item) return;
    showLightboxPhoto(Number(item.dataset.index));
    openPanel('lightboxPanel');
  });

  $('#lightboxPrev').addEventListener('click', () => stepLightbox(-1));
  $('#lightboxNext').addEventListener('click', () => stepLightbox(1));
}


/* =====================================================
   9. INTERFACE (menu, animações, cabeçalho)
   ===================================================== */
function closeMenu() {
  const nav = $('#mainNav');
  const toggle = $('#menuToggle');
  nav.classList.remove('is-open');
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-label', 'Abrir menu');
}

function initMenuToggle() {
  const nav = $('#mainNav');
  const toggle = $('#menuToggle');

  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  });

  nav.addEventListener('click', (event) => {
    if (event.target.closest('a')) closeMenu();
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth >= 1000) closeMenu();
  });
}

function initHeaderScroll() {
  const header = $('#siteHeader');
  const update = () => header.classList.toggle('is-scrolled', window.scrollY > 10);
  update();
  window.addEventListener('scroll', update, { passive: true });
}

function initReveal() {
  const targets = $$('.reveal');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!('IntersectionObserver' in window) || reduceMotion) {
    targets.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  targets.forEach((el) => observer.observe(el));
}

/* Destaca no menu a seção que está visível */
function initActiveNav() {
  if (!('IntersectionObserver' in window)) return;

  const links = $$('#mainNav a');
  const map = new Map(links.map((link) => [link.getAttribute('href').slice(1), link]));
  const sections = Array.from(map.keys()).map((id) => document.getElementById(id)).filter(Boolean);

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      links.forEach((link) => link.removeAttribute('aria-current'));
      const active = map.get(entry.target.id);
      if (active) active.setAttribute('aria-current', 'true');
    });
  }, { rootMargin: '-45% 0px -50% 0px' });

  sections.forEach((section) => observer.observe(section));
}


/* =====================================================
   10. INICIALIZAÇÃO
   ===================================================== */
function init() {
  initImageFallback();
  renderMenu();
  initQuoteLinks();
  initCart();
  initCheckout();
  initGallery();
  initPanels();
  initMenuToggle();
  initHeaderScroll();
  initReveal();
  initActiveNav();

  $('#year').textContent = new Date().getFullYear();
}

document.addEventListener('DOMContentLoaded', init);