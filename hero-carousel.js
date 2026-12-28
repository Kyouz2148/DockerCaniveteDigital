// Canivete Digital — Hero Carousel (vanilla port of @crafterui/hero-carousel)
const TOOLS = [
  {
    id: "compressor",
    title: "Compressor de\nImagens",
    image: "assets/tools/compressor.jpg",
    credit: "IMAGENS · NO NAVEGADOR",
    meta: ["JPG / PNG / WEBP", "LOCAL", "GRATUITO"],
    accent: "#2f7bff",
    description: "Deixe suas imagens muito mais leves preservando a nitidez, tudo sem sair do navegador.",
    href: "compressor.html",
    category: "Imagens",
  },
  {
    id: "conversor",
    title: "Conversor de\nArquivos",
    image: "assets/tools/conversor.jpg",
    credit: "IMAGENS · NO NAVEGADOR",
    meta: ["MULTI FORMATO", "LOCAL", "RÁPIDO"],
    accent: "#7b61ff",
    description: "Troque formatos de imagens e documentos em segundos sem instalar nada.",
    href: "conversor.html",
    category: "Imagens",
  },
  {
    id: "redimensionar",
    title: "Redimensionar\nImagem",
    image: "assets/tools/redimensionar.jpg",
    credit: "IMAGENS · NO NAVEGADOR",
    meta: ["PIXELS / %", "PROPORÇÃO", "GRATUITO"],
    accent: "#00c8ff",
    description: "Ajuste largura e altura em pixels ou porcentagem mantendo a proporção exata.",
    href: "redimensionar.html",
    category: "Imagens",
  },
  {
    id: "pdf-imagem",
    title: "PDF para\nImagem",
    image: "assets/tools/pdf-imagem.jpg",
    credit: "PDFS · NO NAVEGADOR",
    meta: ["JPG / PNG", "IDA E VOLTA", "LOCAL"],
    accent: "#ff4114",
    description: "Converta páginas de PDF em JPG ou PNG e transforme imagens em PDF novamente.",
    href: "pdf-imagem.html",
    category: "PDFs",
  },
  {
    id: "pdf-organizar",
    title: "Unir e Dividir\nPDFs",
    image: "assets/tools/pdf-organizar.jpg",
    credit: "PDFS · NO NAVEGADOR",
    meta: ["ORDENAR", "EXTRAIR", "PRIVADO"],
    accent: "#e5231b",
    description: "Reorganize páginas, junte vários documentos ou extraia apenas o que precisa.",
    href: "pdf-organizar.html",
    category: "PDFs",
  },
  {
    id: "hospedagem",
    title: "Hospedagem de\nImagens",
    image: "assets/tools/hospedagem.jpg",
    credit: "UTILIDADES · SERVIDOR",
    meta: ["ATÉ 500 KB", "ATÉ 7 DIAS", "LINK DIRETO"],
    accent: "#4356c8",
    description: "Envie uma imagem leve e compartilhe por um link direto com expiração automática.",
    href: "hospedagem-imagens.html",
    category: "Utilidades",
  },
  {
    id: "qrcode",
    title: "Gerador de\nQR Code",
    image: "assets/tools/qrcode.jpg",
    credit: "UTILIDADES · NO NAVEGADOR",
    meta: ["LINKS / WI-FI", "TEXTOS", "PNG / SVG"],
    accent: "#ff2f9c",
    description: "Crie QR Codes limpos e prontos para imprimir ou compartilhar para links, Wi-Fi e textos.",
    href: "qr-code.html",
    category: "Utilidades",
  },
  {
    id: "encurtador",
    title: "Encurtador de\nLinks",
    image: "assets/tools/encurtador.jpg",
    credit: "UTILIDADES · REDE / SERVIDOR",
    meta: ["IS.GD", "/S/CODIGO", "CLIQUES"],
    accent: "#14307a",
    description: "Gere links curtos, limpos e fáceis de compartilhar, com contador de cliques no modo local.",
    href: "encurtador.html",
    category: "Utilidades",
  },
  {
    id: "sorteador",
    title: "Sorteador\nRápido",
    image: "assets/tools/sorteador.jpg",
    credit: "UTILIDADES · NO NAVEGADOR",
    meta: ["NOMES", "NÚMEROS", "ALEATÓRIO"],
    accent: "#ff3b6b",
    description: "Sorteie nomes, equipes ou intervalos numéricos de forma instantânea e transparente.",
    href: "sorteador.html",
    category: "Utilidades",
  },
];

const CARD_H = 0.264;
const CARD_AR = 0.75;
const GAP_RATIO = 0.038;
const TITLE_RATIO = 0.067;
const LABEL_RATIO = 0.0103;
const PAD_RATIO = 0.017;
const WHEEL_THRESHOLD = 60;
const WHEEL_COOLDOWN = 420;

const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

const stage = document.getElementById("hc-stage");
const bgStack = document.getElementById("hc-bg-stack");
const headlineRow = document.getElementById("hc-headline-row");
const track = document.getElementById("hc-track");
const railCur = document.getElementById("hc-rail-cur");
const railTotal = document.getElementById("hc-rail-total");
const railBar = document.getElementById("hc-rail-bar");
const descEl = document.getElementById("hc-desc");
const descKickerEl = document.getElementById("hc-desc-kicker");
const menuOverlay = document.getElementById("hc-menu");
const menuBtn = document.getElementById("hc-menu-btn");
const menuClose = document.getElementById("hc-menu-close");
const menuGrid = document.getElementById("hc-menu-grid");

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let index = 4; // starts centered on the filmstrip (index 4 of 0..8)
let box = { w: 0, h: 0 };
let metrics = { fullH: 240, halfH: 120, cardW: 180, gap: 8, step: 188, pad: 24 };
let dragging = false;
let dragStartX = 0;
let dragStartOffset = 0;
let dragMoved = false;
let currentX = 0;
let wheelAcc = 0;
let wheelUntil = 0;

function xFor(i) {
  return box.w / 2 - (i * metrics.step + metrics.cardW / 2);
}

function setTrackX(px, animate = true) {
  currentX = px;
  track.style.transition = animate && !reducedMotion ? "transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)" : "none";
  track.style.transform = `translate3d(${px}px, 0, 0)`;
}

function measure() {
  box = { w: stage.clientWidth, h: stage.clientHeight };
  const fullH = clamp(box.h * CARD_H, 96, 360);
  const halfH = fullH / 2;
  const cardW = fullH * CARD_AR;
  const gap = Math.max(4, Math.round(cardW * GAP_RATIO));
  const step = cardW + gap;
  const pad = Math.max(16, Math.round(box.w * PAD_RATIO));
  const label = Math.max(9, Math.round(box.h * LABEL_RATIO));
  const titleSize = Math.max(28, Math.round(box.h * TITLE_RATIO));

  metrics = { fullH, halfH, cardW, gap, step, pad };
  stage.style.setProperty("--hc-full-h", `${fullH}px`);
  stage.style.setProperty("--hc-half-h", `${halfH}px`);
  stage.style.setProperty("--hc-card-w", `${cardW}px`);
  stage.style.setProperty("--hc-gap", `${gap}px`);
  stage.style.setProperty("--hc-pad", `${pad}px`);
  stage.style.setProperty("--hc-label", `${label}px`);
  stage.style.setProperty("--hc-label-btn", `${Math.max(11, Math.round(label * 1.15))}px`);
  stage.style.setProperty("--hc-label-brand", `${Math.max(12, Math.round(label * 1.35))}px`);
  stage.style.setProperty("--hc-title-size", `${titleSize}px`);
  stage.style.setProperty("--hc-head-pb", `${Math.round(box.h * 0.028)}px`);

  setTrackX(xFor(index), false);
}

function buildStaticLayers() {
  // Background slides
  bgStack.innerHTML = TOOLS.map(
    (tool, i) => `
      <div class="hc-bg-slide${i === index ? " is-active" : ""}" data-index="${i}">
        <img class="hc-bg-img" src="${tool.image}" alt="" aria-hidden="true" draggable="false" loading="${i === index ? "eager" : "lazy"}" decoding="async" />
        <div class="hc-bg-color" style="background-color:${tool.accent}"></div>
        <div class="hc-bg-multiply" style="background-color:${tool.accent}"></div>
      </div>`
  ).join("");

  // Filmstrip cards
  track.innerHTML = TOOLS.map(
    (tool, i) => `
      <button type="button" class="hc-card${i === index ? " is-active" : ""}" data-index="${i}" aria-label="${tool.title.replace(/\n/g, " ")}" aria-current="${i === index}">
        <img src="${tool.image}" alt="${tool.title.replace(/\n/g, " ")}" draggable="false" decoding="async" />
        <span class="hc-card-dim" aria-hidden="true"></span>
        <span class="hc-card-label" aria-hidden="true"><span>Abrir</span><span>↗</span></span>
      </button>`
  ).join("");

  // Menu grouped by category
  const groups = ["Imagens", "PDFs", "Utilidades"];
  menuGrid.innerHTML = groups
    .map((group) => {
      const items = TOOLS.filter((t) => t.category === group);
      return `
        <div class="hc-menu-group">
          <h3>${group}</h3>
          ${items
            .map(
              (t) => `
                <a class="hc-menu-link" href="${t.href}">
                  <strong>${t.title.replace(/\n/g, " ")}</strong>
                  <span>${t.description}</span>
                </a>`
            )
            .join("")}
        </div>`;
    })
    .join("");

  railTotal.textContent = String(TOOLS.length).padStart(2, "0");
  railBar.style.width = `${100 / TOOLS.length}%`;
}

function renderActive(animate = true) {
  const tool = TOOLS[index];
  bgStack.querySelectorAll(".hc-bg-slide").forEach((el, i) => {
    const active = i === index;
    el.classList.toggle("is-active", active);
    if (active) {
      const img = el.querySelector(".hc-bg-img");
      if (img && !reducedMotion) {
        img.style.animation = "none";
        void img.offsetWidth;
        img.style.animation = "";
      }
    }
  });

  track.querySelectorAll(".hc-card").forEach((card, i) => {
    const active = i === index;
    card.classList.toggle("is-active", active);
    card.setAttribute("aria-current", String(active));
  });

  const lines = tool.title
    .split("\n")
    .map((line) => `<span class="hc-title-line"><span>${line}</span></span>`)
    .join("");

  const meta = tool.meta
    .map((fact, i) => `<span class="hc-meta-fact" style="animation-delay:${0.12 + i * 0.06}s">${fact}</span>`)
    .join("");

  headlineRow.innerHTML = `
    <h1 class="hc-title">${lines}</h1>
    <div class="hc-credit-block">
      <p class="hc-credit">${tool.credit}</p>
      <p class="hc-preview-line">${tool.description}</p>
      <a class="hc-open-cta" href="${tool.href}">Abrir ferramenta <span aria-hidden="true">→</span></a>
    </div>
    <div class="hc-meta">${meta}</div>
  `;

  if (descKickerEl) {
    descKickerEl.textContent = `Prévia · ${tool.category}`;
  }
  descEl.textContent = tool.description;
  railCur.textContent = String(index + 1).padStart(2, "0");
  railBar.style.left = `${(index / TOOLS.length) * 100}%`;

  setTrackX(xFor(index), animate);
}

function go(next) {
  const clamped = clamp(next, 0, TOOLS.length - 1);
  if (clamped === index) {
    setTrackX(xFor(index), true);
    return;
  }
  index = clamped;
  renderActive(true);
}

// Click on card: focus if unfocused, open tool if already active
track.addEventListener("click", (e) => {
  if (dragMoved) {
    dragMoved = false;
    return;
  }
  const card = e.target.closest(".hc-card");
  if (!card) return;
  const i = Number(card.dataset.index);
  if (i === index) {
    window.location.href = TOOLS[i].href;
  } else {
    go(i);
  }
});

// Pointer drag / swipe
let lastMoveX = 0;
let lastMoveTime = 0;
let velocityX = 0;
let capturedPointerId = null;

track.addEventListener("pointerdown", (e) => {
  if (e.button !== 0 && e.pointerType === "mouse") return;
  dragging = true;
  dragMoved = false;
  dragStartX = e.clientX;
  dragStartOffset = currentX;
  lastMoveX = e.clientX;
  lastMoveTime = e.timeStamp;
  velocityX = 0;
  capturedPointerId = null;
});

track.addEventListener("pointermove", (e) => {
  if (!dragging) return;
  const dx = e.clientX - dragStartX;
  if (!dragMoved && Math.abs(dx) > 6) {
    dragMoved = true;
    track.classList.add("is-dragging");
    try {
      track.setPointerCapture(e.pointerId);
      capturedPointerId = e.pointerId;
    } catch {}
  }
  if (!dragMoved) return;

  const minX = xFor(TOOLS.length - 1);
  const maxX = xFor(0);
  let target = dragStartOffset + dx;
  if (target < minX) target = minX + (target - minX) * 0.16;
  if (target > maxX) target = maxX + (target - maxX) * 0.16;

  const dt = Math.max(1, e.timeStamp - lastMoveTime);
  velocityX = (e.clientX - lastMoveX) / dt;
  lastMoveX = e.clientX;
  lastMoveTime = e.timeStamp;
  setTrackX(target, false);
});

function endDrag(e) {
  if (!dragging) return;
  dragging = false;
  track.classList.remove("is-dragging");
  if (capturedPointerId !== null) {
    try { track.releasePointerCapture(capturedPointerId); } catch {}
    capturedPointerId = null;
  }
  if (!dragMoved) return;
  const thrown = currentX + velocityX * 140;
  const targetIndex = Math.round((box.w / 2 - thrown - metrics.cardW / 2) / metrics.step);
  go(targetIndex);
}

track.addEventListener("pointerup", endDrag);
track.addEventListener("pointercancel", endDrag);

// Wheel / trackpad scrolling
stage.addEventListener(
  "wheel",
  (e) => {
    if (menuOverlay.classList.contains("is-open")) return;
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    const stuck = (delta > 0 && index === TOOLS.length - 1) || (delta < 0 && index === 0);
    if (stuck) {
      wheelAcc = 0;
      return;
    }
    e.preventDefault();
    const now = e.timeStamp;
    if (now < wheelUntil) return;
    wheelAcc += delta;
    if (Math.abs(wheelAcc) < WHEEL_THRESHOLD) return;
    go(index + Math.sign(wheelAcc));
    wheelAcc = 0;
    wheelUntil = now + WHEEL_COOLDOWN;
  },
  { passive: false }
);

// Keyboard navigation
stage.addEventListener("keydown", (e) => {
  if (menuOverlay.classList.contains("is-open")) {
    if (e.key === "Escape") closeMenu();
    return;
  }
  if (e.key === "ArrowLeft") {
    e.preventDefault();
    go(index - 1);
  } else if (e.key === "ArrowRight") {
    e.preventDefault();
    go(index + 1);
  } else if (e.key === "Home") {
    e.preventDefault();
    go(0);
  } else if (e.key === "End") {
    e.preventDefault();
    go(TOOLS.length - 1);
  } else if (e.key === "Enter" && e.target === stage) {
    window.location.href = TOOLS[index].href;
  }
});

// Menu drawer
function openMenu() {
  menuOverlay.classList.add("is-open");
  menuOverlay.setAttribute("aria-hidden", "false");
  menuClose.focus({ preventScroll: true });
}

function closeMenu() {
  menuOverlay.classList.remove("is-open");
  menuOverlay.setAttribute("aria-hidden", "true");
  menuBtn.focus({ preventScroll: true });
}

menuBtn.addEventListener("click", openMenu);
menuClose.addEventListener("click", closeMenu);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && menuOverlay.classList.contains("is-open")) closeMenu();
});

buildStaticLayers();
measure();
renderActive(false);

const ro = new ResizeObserver(measure);
ro.observe(stage);

// Footer info popovers (Sobre / FAQ / Privacidade)
const POPOVER_CONTENT = {
  about: {
    title: "Sobre o Canivete Digital",
    body: `<p>O Canivete Digital reúne ferramentas rápidas e gratuitas para o dia a dia: compressão, conversão e redimensionamento de imagens, manipulação de PDFs, hospedagem temporária de imagens, QR Code, encurtador de links e sorteador.</p><p>Versão auto-hospedada (self-hosted) para funcionar direto no navegador, sem cadastro e sem complicação.</p>`,
  },
  faq: {
    title: "Perguntas frequentes",
    body: `<p><strong>Precisa criar conta?</strong> Não. Todas as ferramentas são gratuitas e abertas.</p><p><strong>Meus arquivos vão para algum servidor?</strong> Na maioria das ferramentas, tudo é processado localmente no seu navegador. Apenas o Encurtador de Links e a Hospedagem de Imagens usam o banco de dados do servidor (SQLite/PostgreSQL na versão Docker ou Cloudflare D1 na versão online).</p>`,
  },
  privacy: {
    title: "Privacidade",
    body: `<p>Ferramentas de imagem, PDF, QR Code e sorteador rodam inteiramente no seu navegador, sem enviar seus arquivos para terceiros.</p><p>Na hospedagem temporária de imagens, os arquivos expiram automaticamente em até 7 dias e podem ser removidos antes pelo próprio usuário.</p>`,
  },
};

const hcPopover = document.getElementById("hc-popover");
const hcPopoverTitle = document.getElementById("hc-popover-title");
const hcPopoverBody = document.getElementById("hc-popover-body");
const hcPopoverClose = document.getElementById("hc-popover-close");

function closePopover() {
  if (!hcPopover) return;
  hcPopover.hidden = true;
  hcPopover.setAttribute("aria-hidden", "true");
}

document.querySelectorAll("[data-hc-popup]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const key = btn.dataset.hcPopup;
    const data = POPOVER_CONTENT[key];
    if (!data || !hcPopover) return;
    const isSame = !hcPopover.hidden && hcPopoverTitle.textContent === data.title;
    if (isSame) {
      closePopover();
      return;
    }
    hcPopoverTitle.textContent = data.title;
    hcPopoverBody.innerHTML = data.body;
    hcPopover.hidden = false;
    hcPopover.setAttribute("aria-hidden", "false");
  });
});

if (hcPopoverClose) {
  hcPopoverClose.addEventListener("click", closePopover);
}

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && hcPopover && !hcPopover.hidden) {
    closePopover();
  }
});
