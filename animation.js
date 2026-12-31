
(() => {
  function init() {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    const style = document.createElement("style");

    style.textContent = `
      .wish-animation {
        position: fixed;
        inset: 0;
        z-index: 99999;
        background: #1480D2;
        color: white;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-direction: column;
        text-align: center;
        overflow: hidden;
        padding: 24px;
        box-sizing: border-box;
        font-family: Poppins, sans-serif;
      }

      .wish-animation h2 {
        color: white;
        font-size: clamp(36px, 6.5vw, 100px);
        font-weight: 700;
        line-height: 1.12;
        margin: 36px 0;
        animation: wishFadeIn 0.7s ease both;
        z-index: 2;
      }

      .wish-animation h2 span {
        color: #FFD147;
      }

      .animation-logo {
        background: white;
        padding: 12px 30px;
        border-radius: 16px;
        z-index: 2;
      }

      .animation-logo img {
        width: 170px;
        max-width: 60vw;
        display: block;
      }

      .animation-confetti {
        position: absolute;
        width: 15px;
        height: 8px;
        pointer-events: none;
        animation: wishConfetti 3s infinite alternate;
      }

      .animation-button {
        border: none;
        background: #FFD147;
        color: #22313F;
        border-radius: 50px;
        padding: 15px 32px;
        font: 700 16px Poppins, sans-serif;
        cursor: pointer;
        z-index: 2;
        margin: 8px;
        min-height: 44px;
      }

      .animation-back {
        background: transparent;
        border: 1px solid white;
        color: white;
      }

      .animation-exit {
        animation: wishSlideUp 0.6s ease forwards;
      }

      .animation-closing {
        animation: wishCircle 0.8s ease both;
      }

      @keyframes wishFadeIn {
        from {
          opacity: 0;
          transform: translateY(25px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }

      @keyframes wishSlideUp {
        to {
          transform: translateY(-100%);
        }
      }

      @keyframes wishCircle {
        from {
          clip-path: circle(0% at 100% 50%);
        }
        to {
          clip-path: circle(155% at 100% 50%);
        }
      }

      @keyframes wishConfetti {
        to {
          transform: translate(15px, 55px)
            rotate(90deg);
        }
      }

      @media (prefers-reduced-motion: reduce) {
        .wish-animation,
        .wish-animation * {
          animation: none !important;
        }

        .animation-confetti {
          display: none;
        }
      }
    `;

    document.head.appendChild(style);

    let active = false;

    function showAnimation(closing = false) {
      if (active) return;
      if (!closing && reduced.matches) return;

      active = true;

      const overlay = document.createElement("div");

      overlay.className = "wish-animation";

      if (closing) {
        overlay.classList.add("animation-closing");
        overlay.setAttribute("role", "dialog");
        overlay.setAttribute("aria-label", "Wish submitted");
      }

      const logo = document.createElement("div");
      logo.className = "animation-logo";

      const image = document.createElement("img");
      image.src = "./61513884-0-Unacademy-Logo-RGB.webp";
      image.alt = "Unacademy";

      image.onerror = () => {
        logo.textContent = "unacademy";
        logo.style.color = "#1480D2";
      };

      logo.appendChild(image);
      overlay.appendChild(logo);

      const heading = document.createElement("h2");

      heading.innerHTML = closing
        ? "What is your<br><span>2027 wish?</span>"
        : "One wall.<br>Every 202<span>7</span> wish.";

      overlay.appendChild(heading);

      const colors = [
        "#FFD147",
        "#FFFFFF",
        "#79D185",
        "#FF927B"
      ];

      for (let i = 0; i < 40; i++) {
        const particle = document.createElement("i");
        particle.className = "animation-confetti";
        particle.style.left = Math.random() * 100 + "%";
        particle.style.top = Math.random() * 100 + "%";
        particle.style.background = colors[i % 4];
        particle.style.animationDelay = 
          -(Math.random() * 3) + "s";

        overlay.appendChild(particle);
      }

      function close(target) {
        if (overlay.dataset.closing) return;
        overlay.dataset.closing = "yes";

        overlay.classList.add("animation-exit");

        setTimeout(() => {
          overlay.remove();
          active = false;

          if (target) {
            document.getElementById(target)?.scrollIntoView({
              behavior: reduced.matches ? "auto" : "smooth"
            });
          }
        }, reduced.matches ? 0 : 600);
      }

      if (closing) {
        const button = document.createElement("button");
        button.className = "animation-button";
        button.textContent = "Add your wish";
        button.onclick = () => close("pin");
        overlay.appendChild(button);

        const back = document.createElement("button");
        back.className =
          "animation-button animation-back";
        back.textContent = "Back to the wall";
        back.onclick = () => close("wall");
        overlay.appendChild(back);
      } else {
        setTimeout(() => close(), 2000);
      }

      document.body.appendChild(overlay);

      if (closing) {
        overlay.querySelector("button")?.focus();
      }
    }

    showAnimation();

    const status = document.getElementById("form-status");

    if (status) {
      let previousSuccess = false;

      const observer = new MutationObserver(() => {
        const success =
          status.classList.contains("success") &&
          status.textContent.trim() === "Your wish is pinned!";

        if (success && !previousSuccess) {
          setTimeout(() => {
            if (status.classList.contains("success")) {
              showAnimation(true);
            }
          }, 1200);
        }

        previousSuccess = success;
      });

      observer.observe(status, {
        attributes: true,
        childList: true,
        subtree: true,
        characterData: true
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
