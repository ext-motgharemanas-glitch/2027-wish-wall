
(() => {
  function init() {
    const LOGO = "./61513884-0-Unacademy-Logo-RGB.webp";
    const SYMBOL = "./Unacademy-Symbol.png";
    const ICON = "./unnamed.jpg";
    const GIF = "./unacademy-lets-crack-it.gif?v=2";
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    // Official header logo
    const headerLogo = document.getElementById("brand-logo");

    if (headerLogo) {
      headerLogo.addEventListener("load", () => {
        headerLogo.hidden = false;
        const fallback = document.querySelector(".brand-fallback");
        if (fallback) fallback.hidden = true;
      });

      headerLogo.src = LOGO;
    }

    // Browser tab favicon
    let favicon = document.querySelector('link[rel="icon"]');

    if (!favicon) {
      favicon = document.createElement("link");
      favicon.rel = "icon";
      document.head.appendChild(favicon);
    }

    favicon.type = "image/jpeg";
    favicon.href = ICON;

    // Official brand symbol
    const photo = document.querySelector(".photo");

    if (photo) {
      const symbol = document.createElement("img");
      symbol.src = SYMBOL;
      symbol.alt = "";
      symbol.className = "brand-watermark";
      photo.appendChild(symbol);
    }

    // Let's Crack It animation
    function createGif() {
      const box = document.createElement("div");
      box.className = "crack-it-box";

      if (reduced.matches) {
        box.textContent = "Let's Crack It!";
      } else {
        const image = document.createElement("img");
        image.src = GIF;
        image.alt = "Let's Crack It!";
        image.className = "crack-it-gif";
        box.appendChild(image);
      }

      return box;
    }

    // Footer
    const footer = document.querySelector("footer");

    if (footer && !footer.querySelector(".crack-it-box")) {
      footer.appendChild(createGif());
    }

    // Opening and closing animation branding
    function updateAnimations() {
      document.querySelectorAll(
        ".animation-logo, .ww-sequence-brand"
      ).forEach(box => {
        if (box.dataset.branded) return;
        box.dataset.branded = "true";

        const image = document.createElement("img");
        image.src = LOGO;
        image.alt = "Unacademy";

        box.replaceChildren(image);
      });

      document.querySelectorAll(
        ".animation-closing, .ww-closing"
      ).forEach(screen => {
        if (screen.querySelector(".crack-it-box")) return;

        const box = screen.querySelector(".ww-sequence-inner")
          || screen;

        box.appendChild(createGif());
      });
    }

    new MutationObserver(updateAnimations).observe(document.body, {
      childList: true,
      subtree: true
    });

    updateAnimations();

    // Premium hover effects
    const style = document.createElement("style");

    style.textContent = `
      .logo {
        transition: transform .3s ease;
      }

      .brand-watermark {
        position: absolute;
        width: 75%;
        height: 75%;
        object-fit: contain;
        opacity: .14;
        pointer-events: none;
      }

      .photo-copy {
        z-index: 2;
      }

      .crack-it-box {
        display: flex;
        align-items: center;
        justify-content: center;
        width: fit-content;
        margin: 16px auto 0;
        padding: 6px;
        background: white;
        color: #1480D2;
        font-weight: 700;
        border-radius: 14px;
      }

      .crack-it-gif {
        display: block;
        width: 120px;
        max-width: 40vw;
        height: auto;
        object-fit: contain;
        transition: transform .3s ease;
      }

      .animation-closing h2 {
        font-size: clamp(32px, 6vw, 80px);
        margin: 20px 0;
      }

      .animation-closing .crack-it-gif,
      .ww-closing .crack-it-gif {
        width: min(100px, 18vh);
      }

      .animation-closing .crack-it-box,
      .ww-closing .crack-it-box {
        position: relative;
        z-index: 3;
        margin-top: 6px;
      }

      @media (hover: hover) and
      (prefers-reduced-motion: no-preference) {

        .logo:hover {
          transform: scale(1.06);
        }

        .wish-note:hover {
          transform: translateY(-10px)
                     rotate(0deg) scale(1.06);
          box-shadow: 0 20px 40px #164d7038;
          z-index: 10;
        }

        .hero-note {
          transition: transform .3s ease,
                      box-shadow .3s ease;
        }

        .hero-note:hover {
          transform: translateY(-8px)
                     rotate(0deg) scale(1.06);
          z-index: 10;
        }

        .button:hover,
        .animation-button:hover {
          transform: translateY(-3px) scale(1.035);
          box-shadow: 0 8px 20px #123c6040;
        }

        .crack-it-gif:hover {
          transform: scale(1.06);
        }
      }
    `;

    document.head.appendChild(style);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
