const API_URL = "https://script.google.com/macros/s/AKfycbyCRd7XQhpcIO6rfsROu728MR7HD_YuVEWp5O9bHzN9lVRlcgfuCD6mQxHU-zal-0Ns/exec"; // Paste your Google Apps Script web app /exec URL here.

(() => {
  "use strict";
  const PAGE_SIZE = 60;
  const COLORS = ["#FFE08A", "#FFFFFF", "#CDEFD0", "#CFE6F8", "#FFD3C8"];
  const TILTS = [-1.5, 1.2, -1.2, 1.8, 1.1, -1.7];
  const categories = ["UGC team goal", "Idea for Unacademy", "Campaign to lead", "Something to learn", "Wish for the team"];
  const $ = (id) => document.getElementById(id);
  const grid = $("wish-grid"), count = $("wish-count"), wallStatus = $("wall-status"), retry = $("retry-wall"), more = $("show-more");
  const form = $("wish-form"), name = $("name"), wish = $("wish"), formStatus = $("form-status"), submit = $("submit-wish");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  let records = [], visible = PAGE_SIZE, loading = false, sending = false, loadVersion = 0;
  let noteObserver;
  if ("IntersectionObserver" in window) {
    noteObserver = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) {
        const note = entry.target;
        noteObserver.unobserve(note);
        if (reduced.matches) note.removeAttribute("data-animate");
        else {
          note.classList.add("is-pinned");
          const clear = () => { note.removeAttribute("data-animate"); note.classList.remove("is-pinned"); };
          note.addEventListener("animationend", clear, { once: true });
          setTimeout(clear, 1200);
        }
      }
    }, { threshold: 0.03 });
  }

  const logo = $("brand-logo");
  function fallbackLogo() {logo.hidden = true; document.querySelector(".brand-fallback").hidden = false;}
  logo.addEventListener("error", fallbackLogo);
  if (logo.complete && logo.naturalWidth === 0) fallbackLogo();

  const decorative = document.querySelector(".photo-confetti");
  for (let i = 0; i < 24; i++) {
    const bit = document.createElement("i");
    bit.style.left = ((i * 37 + 5) % 95) + "%";
    bit.style.top = ((i * 59 + 8) % 93) + "%";
    bit.style.background = ["#FFD147", "#fff", "#80D488", "#FF947C"][i % 4];
    bit.style.transform = "rotate(" + (i * 31) + "deg)";
    decorative.appendChild(bit);
  }

  function validRecord(r) {
    return r && typeof r.time === "string" && typeof r.name === "string" && typeof r.category === "string" && typeof r.wish === "string";
  }
  function showStatus(text, showRetry = false) {
    wallStatus.textContent = text;
    wallStatus.hidden = !text;
    retry.hidden = !showRetry;
  }
  function configureMasonry() {
    const desktop = window.innerWidth >= 760;
    grid.classList.toggle("masonry", desktop);
    for (const note of grid.children) {
      if (desktop) {
        // Rows are 4px high; leave 30px breathing room between papers.
        note.style.gridRowEnd = "span " + Math.ceil((note.offsetHeight + 30) / 4);
      } else note.style.gridRowEnd = "";
    }
  }
  let layoutFrame;
  function scheduleLayout() {
    cancelAnimationFrame(layoutFrame);
    layoutFrame = requestAnimationFrame(configureMasonry);
  }
  const noteSizeObserver = "ResizeObserver" in window ? new ResizeObserver(scheduleLayout) : null;
  window.addEventListener("resize", scheduleLayout);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(scheduleLayout);
  function makeNote(record, index, animate) {
    const note = document.createElement("article");
    note.className = "wish-note";
    note.tabIndex = 0;
    note.setAttribute("aria-label", record.name + ": " + record.wish + " (" + record.category + ")");
    note.style.setProperty("--paper", COLORS[index % COLORS.length]);
    note.style.setProperty("--tilt", TILTS[index % TILTS.length] + "deg");
    note.style.setProperty("--stagger", (index % 4) * 85 + "ms");
    const tape = document.createElement("span");
    tape.className = "tape";
    tape.setAttribute("aria-hidden", "true");
    const text = document.createElement("p");
    text.className = "wish-message";
    text.textContent = record.wish;
    const credit = document.createElement("div");
    const author = document.createElement("strong");
    author.className = "wish-name";
    author.textContent = record.name;
    const category = document.createElement("span");
    category.className = "wish-category";
    category.textContent = record.category;
    credit.append(author, category);
    note.append(tape, text, credit);
    note.addEventListener("click", () => {
      const lifted = note.classList.contains("is-lifted");
      grid.querySelectorAll(".is-lifted").forEach(n => n.classList.remove("is-lifted"));
      if (!lifted) note.classList.add("is-lifted");
    });
    note.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") {event.preventDefault(); note.click();}
      if (event.key === "Escape") note.classList.remove("is-lifted");
    });
    if (animate && noteObserver && !reduced.matches) {note.setAttribute("data-animate", ""); noteObserver.observe(note);}
    if (noteSizeObserver) noteSizeObserver.observe(note);
    return note;
  }
  function render(reset = true) {
    if (reset) {
      if (noteObserver) noteObserver.disconnect();
      if (noteSizeObserver) noteSizeObserver.disconnect();
      grid.replaceChildren();
    }
    const end = Math.min(records.length, visible);
    const fragment = document.createDocumentFragment();
    for (let i = grid.children.length; i < end; i++) fragment.appendChild(makeNote(records[i], i, true));
    grid.appendChild(fragment);
    count.textContent = records.length + (records.length === 1 ? " wish" : " wishes");
    more.hidden = end >= records.length;
    showStatus(records.length ? "" : "Be the first to pin a wish.");
    scheduleLayout();
  }
  async function request(options = {}) {
    if (!API_URL) throw new Error("The Wish Wall is not connected yet. Please add the Apps Script web app link.");
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 18000);
    try {
      const response = await fetch(API_URL, { ...options, signal: controller.signal, mode: "cors", redirect: "follow", credentials: "omit" });
      if (!response.ok) throw new Error("The server returned an error.");
      return await response.json();
    } finally {clearTimeout(timer);}
  }
  async function loadWall() {
    if (loading) return;
    const version = ++loadVersion;
    loading = true;
    count.textContent = "Loading…";
    showStatus("Loading wishes…");
    try {
      const data = await request();
      if (!Array.isArray(data) || !data.every(validRecord)) throw new Error("Unexpected server response.");
      if (version !== loadVersion) return;
      records = data.slice().sort((a,b) => Date.parse(b.time) - Date.parse(a.time));
      visible = PAGE_SIZE;
      render();
    } catch (error) {
      if (version !== loadVersion) return;
      count.textContent = records.length ? records.length + " wishes" : "Unavailable";
      showStatus(API_URL ? "We couldn't load the wall. Please try again." : error.message, true);
    } finally {loading = false;}
  }
  retry.addEventListener("click", loadWall);
  more.addEventListener("click", () => {visible += PAGE_SIZE; render(false);});
  wish.addEventListener("input", () => {$("counter").textContent = wish.value.length + "/280";});
  function confetti() {
    if (reduced.matches) return;
    const el = $("confetti-burst");
    el.replaceChildren();
    for (let i = 0; i < 42; i++) {
      const particle = document.createElement("i");
      const angle = Math.PI * 2 * i / 42, distance = 95 + (i * 37 % 240);
      particle.style.setProperty("--x", Math.cos(angle) * distance + "px");
      particle.style.setProperty("--y", Math.sin(angle) * distance + 90 + "px");
      particle.style.setProperty("--spin", (i * 53) + "deg");
      particle.style.background = [COLORS[0], "#1480D2", "#0C5C9E", "#83cf85", "#ff9d82"][i % 5];
      el.appendChild(particle);
    }
    setTimeout(() => el.replaceChildren(), 1100);
  }
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (sending) return;
    const data = {
      name: name.value.trim(),
      category: new FormData(form).get("category"),
      wish: wish.value.trim(),
      website: $("website").value
    };
    formStatus.classList.remove("success");
    if (!data.name || !data.wish || data.name.length > 40 || data.wish.length > 280 || !categories.includes(data.category)) {
      formStatus.textContent = "Please complete your name, category and wish.";
      return;
    }
    sending = true;
    submit.disabled = true;
    submit.textContent = "Pinning your wish…";
    formStatus.textContent = "";
    try {
      const result = await request({ method:"POST", headers:{"Content-Type":"text/plain"}, body:JSON.stringify(data) });
      if (!result || result.ok !== true || !validRecord(result.wish)) throw new Error("The server did not confirm your wish.");
      ++loadVersion; // Ignore any stale wall load that started before the post.
      records = [result.wish, ...records.filter(r => !(r.time === result.wish.time && r.name === result.wish.name && r.category === result.wish.category && r.wish === result.wish.wish))];
      visible = Math.max(PAGE_SIZE, visible);
      render();
      form.reset();
      $("counter").textContent = "0/280";
      formStatus.classList.add("success");
      formStatus.textContent = "Your wish is pinned!";
      confetti();
      $("wall").scrollIntoView({behavior:reduced.matches ? "auto" : "smooth", block:"start"});
      $("wall-heading").focus({preventScroll:true});
    } catch (error) {
      formStatus.textContent = API_URL ? "We couldn't confirm your wish was saved. Your text is safe — please try again." : error.message;
    } finally {
      sending = false;
      submit.disabled = false;
      submit.textContent = "Pin it to the wall";
    }
  });
  loadWall();
})();
