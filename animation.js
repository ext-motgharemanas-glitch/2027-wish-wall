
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

      /* Opening-only party poppers. All decorative pieces stay behind the copy. */
      .party-burst {
        position: absolute;
        inset: 0;
        overflow: hidden;
        pointer-events: none;
        z-index: 1;
        --launch-height: 26%;
      }
      .party-popper {
        position: absolute;
        bottom: 12%;
        width: clamp(42px, 6.5vw, 94px);
        height: clamp(54px, 8vw, 116px);
        transform-origin: 50% 100%;
        transform: rotate(var(--angle));
        animation: popperKick .65s .12s ease-out both;
      }
      .party-popper--left { left: 8%; --angle: 34deg; }
      .party-popper--right { right: 8%; --angle: -34deg; }
      .party-popper::before {
        content: "";
        position: absolute;
        inset: 0;
        clip-path: polygon(0 7%, 100% 7%, 52% 100%);
        background: repeating-linear-gradient(35deg,
          #FFD147 0 15%, #FF9C75 15% 30%, #FFD147 30% 45%,
          #FFF3C8 45% 55%);
      }
      .party-popper::after {
        content: "";
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 15%;
        border: 2px solid #FFD147;
        border-radius: 50%;
        background: #0C5C9E;
      }
      .party-confetto {
        position: absolute;
        left: var(--launch-x);
        bottom: var(--launch-height);
        width: var(--size);
        height: var(--length);
        background: var(--color);
        border-radius: var(--round);
        animation: partyShoot var(--duration) var(--delay)
                   cubic-bezier(.12,.7,.3,1) both;
        will-change: transform, opacity;
        opacity: 0;
      }
      @keyframes popperKick {
        0% { opacity: 0; transform: rotate(var(--angle)) scale(.65); }
        30% { opacity: 1; transform: rotate(var(--angle)) scale(1.1); }
        65% { transform: rotate(var(--angle)) translateY(5px) scale(.96); }
        100% { transform: rotate(var(--angle)) scale(1); }
      }
      @keyframes partyShoot {
        0% { opacity: 0; transform: translate(0,0) scale(.3); }
        10% { opacity: 1; }
        58% { opacity: 1; transform: translate(var(--dx),var(--dy)) rotate(var(--spin)) scale(1); }
        100% { opacity: 0; transform: translate(var(--dx-end),var(--dy-end)) rotate(var(--spin-end)) scale(.85); }
      }
      @media (max-width: 759px) {
        .party-burst { --launch-height: 20%; }
        .party-popper { bottom: 10%; }
        .party-popper--left { left: 5%; }
        .party-popper--right { right: 5%; }
      }
      @media (max-height: 500px) and (orientation: landscape) {
        .party-popper { width: 40px; height: 54px; bottom: 7%; }
        .party-burst { --launch-height: 22%; }
      }

      /* Repeat the opening celebration once on the revealed hero. */
      .hero {
        position: relative;
        isolation: isolate;
      }
      .hero .hero-inner {
        position: relative;
        z-index: 2;
      }
      .hero > .party-burst {
        z-index: 1;
        animation: heroPartyFade .35s 1.65s forwards;
      }
      @keyframes heroPartyFade {
        to { opacity: 0; }
      }
      @media (max-width: 759px) {
        .hero > .party-burst {
          bottom: auto;
          height: 74vh;
          height: 74svh;
          max-height: 100%;
        }
        .party-popper {
          width: clamp(48px, 13vw, 75px);
          height: clamp(62px, 17vw, 98px);
        }
      }

      @media (prefers-reduced-motion: reduce) {
        .wish-animation,
        .wish-animation * {
          animation: none !important;
        }

        .animation-confetti, .party-burst {
          display: none;
        }
      }
    `;

    document.head.appendChild(style);

    let active = false;

    function addPartyPoppers(overlay) {
      const burst = document.createElement("div");
      burst.className = "party-burst";
      burst.setAttribute("aria-hidden", "true");
      const mobile = window.innerWidth < 760;
      const palette = ["#FFD147", "#FFFFFF", "#CDEFD0", "#FFD3C8", "#FF927B", "#7FDCB0"];
      ["left", "right"].forEach(side => {
        const cone = document.createElement("span");
        cone.className = "party-popper party-popper--" + side;
        burst.appendChild(cone);
        const direction = side === "left" ? 1 : -1;
        const count = mobile ? 22 : 36;
        for (let i = 0; i < count; i++) {
          const piece = document.createElement("i");
          piece.className = "party-confetto";
          const dx = direction * (4 + Math.random() * 43);
          const dy = -(12 + Math.random() * 58);
          const spin = direction * (180 + Math.random() * 620);
          piece.style.setProperty("--launch-x", side === "left" ? "13%" : "87%");
          piece.style.setProperty("--dx", dx + "vw");
          piece.style.setProperty("--dy", dy + "vh");
          piece.style.setProperty("--dx-end", dx * 1.13 + "vw");
          piece.style.setProperty("--dy-end", dy + 25 + "vh");
          piece.style.setProperty("--spin", spin + "deg");
          piece.style.setProperty("--spin-end", spin * 1.6 + "deg");
          piece.style.setProperty("--size", (mobile ? 5 : 7) + Math.random() * 5 + "px");
          piece.style.setProperty("--length", (8 + Math.random() * 10) + "px");
          piece.style.setProperty("--round", i % 5 === 0 ? "50%" : "1px");
          piece.style.setProperty("--color", palette[i % palette.length]);
          piece.style.setProperty("--duration", (1.05 + Math.random() * .55) + "s");
          piece.style.setProperty("--delay", (.14 + Math.random() * .16) + "s");
          burst.appendChild(piece);
        }
      });
      overlay.appendChild(burst);
      return burst;
    }

    function celebrateHero() {
      if (reduced.matches) return;
      const hero = document.querySelector('.hero');
      if (!hero || hero.dataset.partyShown) return;
      const bounds = hero.getBoundingClientRect();
      if (bounds.bottom <= 0 || bounds.top >= window.innerHeight) return;
      hero.dataset.partyShown = 'true';
      const burst = addPartyPoppers(hero);
      setTimeout(() => burst.remove(), 2100);
    }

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

      if (!closing && !reduced.matches) addPartyPoppers(overlay);

      for (let i = 0; i < (closing ? 40 : 24); i++) {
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
          if (!closing) celebrateHero();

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
