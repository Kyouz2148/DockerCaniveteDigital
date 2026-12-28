// Canivete Digital — Shared Hero Carousel Shell for Tool Pages
(() => {
  const TOOLS = [
    {
      id: "compressor",
      title: "Compressor de Imagens",
      image: "assets/tools/compressor.jpg",
      accent: "#2f7bff",
      description: "Deixe suas imagens muito mais leves preservando a nitidez, tudo sem sair do navegador.",
      href: "compressor.html",
      category: "Imagens",
    },
    {
      id: "conversor",
      title: "Conversor de Arquivos",
      image: "assets/tools/conversor.jpg",
      accent: "#7b61ff",
      description: "Troque formatos de imagens e documentos em segundos sem instalar nada.",
      href: "conversor.html",
      category: "Imagens",
    },
    {
      id: "redimensionar",
      title: "Redimensionar Imagem",
      image: "assets/tools/redimensionar.jpg",
      accent: "#00c8ff",
      description: "Ajuste largura e altura em pixels ou porcentagem mantendo a proporção exata.",
      href: "redimensionar.html",
      category: "Imagens",
    },
    {
      id: "pdf-imagem",
      title: "PDF para Imagem",
      image: "assets/tools/pdf-imagem.jpg",
      accent: "#ff4114",
      description: "Converta páginas de PDF em JPG ou PNG e transforme imagens em PDF novamente.",
      href: "pdf-imagem.html",
      category: "PDFs",
    },
    {
      id: "pdf-organizar",
      title: "Unir e Dividir PDFs",
      image: "assets/tools/pdf-organizar.jpg",
      accent: "#e5231b",
      description: "Reorganize páginas, junte vários documentos ou extraia apenas o que precisa.",
      href: "pdf-organizar.html",
      category: "PDFs",
    },
    {
      id: "hospedagem",
      title: "Hospedagem de Imagens",
      image: "assets/tools/hospedagem.jpg",
      accent: "#4356c8",
      description: "Envie uma imagem leve e compartilhe por um link direto com expiração automática.",
      href: "hospedagem-imagens.html",
      category: "Utilidades",
    },
    {
      id: "qrcode",
      title: "Gerador de QR Code",
      image: "assets/tools/qrcode.jpg",
      accent: "#ff2f9c",
      description: "Crie QR Codes limpos e prontos para imprimir ou compartilhar para links, Wi-Fi e textos.",
      href: "qr-code.html",
      category: "Utilidades",
    },
    {
      id: "encurtador",
      title: "Encurtador de Links",
      image: "assets/tools/encurtador.jpg",
      accent: "#14307a",
      description: "Gere links curtos, limpos e fáceis de compartilhar, com contador de cliques no modo local.",
      href: "encurtador.html",
      category: "Utilidades",
    },
    {
      id: "sorteador",
      title: "Sorteador Rápido",
      image: "assets/tools/sorteador.jpg",
      accent: "#ff3b6b",
      description: "Sorteie nomes, equipes ou intervalos numéricos de forma instantânea e transparente.",
      href: "sorteador.html",
      category: "Utilidades",
    },
  ];

  const currentId = document.body.dataset.tool || "";
  const activeTool = TOOLS.find((t) => t.id === currentId) || TOOLS[0];

  document.documentElement.dataset.theme = "dark";
  document.documentElement.style.setProperty("--tool-accent", activeTool.accent);

  // Inject atmospheric full-bleed background stack
  const bg = document.createElement("div");
  bg.className = "td-bg";
  bg.setAttribute("aria-hidden", "true");
  bg.innerHTML = `
    <img class="td-bg-img" src="${activeTool.image}" alt="" draggable="false" />
    <div class="td-bg-color"></div>
    <div class="td-bg-multiply"></div>
    <div class="td-bg-wash"></div>
    <div class="td-bg-grain"></div>
  `;
  document.body.prepend(bg);

  // Inject Hero Carousel topbar
  const topbar = document.createElement("header");
  topbar.className = "hc-topbar";
  topbar.innerHTML = `
    <a class="hc-topbar-btn" href="https://kyouz.com.br/">
      <span aria-hidden="true">↖</span> Kyouz
    </a>
    <a class="hc-brand" href="index.html">Canivete Digital</a>
    <button id="hc-menu-btn" type="button" class="hc-topbar-btn" aria-haspopup="dialog" aria-controls="hc-menu">
      Menu <span aria-hidden="true">☰</span>
    </button>
  `;
  bg.insertAdjacentElement("afterend", topbar);

  // Inject fullscreen menu drawer grouped by category
  const groups = ["Imagens", "PDFs", "Utilidades"];
  const menuHtml = groups
    .map((group) => {
      const items = TOOLS.filter((t) => t.category === group);
      return `
        <div class="hc-menu-group">
          <h3>${group}</h3>
          ${items
            .map(
              (t) => `
                <a class="hc-menu-link" href="${t.href}"${t.id === currentId ? ' aria-current="page"' : ""}>
                  <strong>${t.title}</strong>
                  <span>${t.description}</span>
                </a>`
            )
            .join("")}
        </div>`;
    })
    .join("");

  const menu = document.createElement("aside");
  menu.id = "hc-menu";
  menu.className = "hc-menu-overlay";
  menu.setAttribute("role", "dialog");
  menu.setAttribute("aria-modal", "true");
  menu.setAttribute("aria-hidden", "true");
  menu.setAttribute("aria-label", "Todas as ferramentas");
  menu.innerHTML = `
    <div class="hc-menu-head">
      <a class="hc-brand" href="index.html">Canivete Digital</a>
      <button id="hc-menu-close" type="button" class="hc-menu-close">Fechar ✕</button>
    </div>
    <div class="hc-menu-grid">${menuHtml}</div>
    <div class="hc-menu-foot">
      <a href="index.html">Início</a>
      <a href="https://github.com/Kyouz2148/DockerCaniveteDigital" target="_blank" rel="noreferrer">GitHub ↗</a>
      <a href="https://kyouz.com.br/" target="_blank" rel="noreferrer">Portfólio Kyouz ↗</a>
      <a href="https://github.com/Kyouz2148/DockerCaniveteDigital.git" target="_blank" rel="noreferrer">Docker ↗</a>
    </div>
  `;
  document.body.appendChild(menu);

  const menuBtn = topbar.querySelector("#hc-menu-btn");
  const menuClose = menu.querySelector("#hc-menu-close");

  function openMenu() {
    menu.classList.add("is-open");
    menu.setAttribute("aria-hidden", "false");
    menuClose.focus({ preventScroll: true });
  }

  function closeMenu() {
    menu.classList.remove("is-open");
    menu.setAttribute("aria-hidden", "true");
    menuBtn.focus({ preventScroll: true });
  }

  menuBtn.addEventListener("click", openMenu);
  menuClose.addEventListener("click", closeMenu);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu.classList.contains("is-open")) {
      closeMenu();
    }
  });

  // Update back-link to point cleanly to the new home page (no dead #ferramentas hash)
  document.querySelectorAll('.back-link[href="index.html#ferramentas"]').forEach((link) => {
    link.setAttribute("href", "index.html");
  });

  // Use transparent animated coffee cup GIF in tool footers so it pops cleanly on dark button
  document.querySelectorAll('.coffee-lottie[src="assets/coffee-cup.gif"]').forEach((img) => {
    img.setAttribute("src", "assets/coffee-cup-transparent.gif");
  });

  // Add "Desenvolvido por Kyouz" credit line in tool page footer
  const footer = document.querySelector("footer.footer");
  if (footer && !footer.querySelector(".td-footer-credit")) {
    const credit = document.createElement("p");
    credit.className = "td-footer-credit";
    credit.innerHTML = 'Desenvolvido por <a href="https://kyouz.com.br/" target="_blank" rel="noopener noreferrer">Kyouz</a>';
    footer.appendChild(credit);
  }
})();
