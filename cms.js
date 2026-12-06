/* ==========================================================================
   UrbanDine - cms.js
   Reads the content typed in the Sanity Studio and puts it on the page.
   - Text:    any element with data-key="<field name>" (Website text & photos)
   - Phone:   [data-phone], [data-phone-wa], every tel: and wa.me link
   - Photos:  any <img src="assets/xxx.jpg">  ->  Sanity field img_xxx
   - Menu:    replaces the built-in MENU (menu.html)
   - Reviews / FAQ: rebuilt from the Reviews / FAQ lists
   If Sanity cannot be reached, the site simply keeps the content already
   written in the HTML / main.js, so it never shows a blank page.
   ========================================================================== */
(function () {
  const CFG = window.URBANDINE_CMS || {};
  const CACHE_KEY = "urbandine-cms-v1";

  const QUERY = `{
    "settings": *[_id == "siteSettings"][0],
    "menu": *[_type == "menuItem" && available != false] | order(sortOrder asc, name asc){
      category, name, tag, description, price, quarter, half, full, sortOrder
    },
    "reviews": *[_type == "review"] | order(sortOrder asc){ author, stars, body },
    "faqs": *[_type == "faq"] | order(sortOrder asc){ question, answer }
  }`;

  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  async function fetchContent() {
    if (!CFG.projectId) throw new Error("cms-config.js is missing projectId");
    const url = `https://${CFG.projectId}.apicdn.sanity.io/v${CFG.apiVersion || "2025-01-01"}/data/query/${CFG.dataset || "production"}?query=${encodeURIComponent(QUERY)}`;
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), CFG.timeoutMs || 4000);
    try {
      const res = await fetch(url, { signal: ctl.signal });
      if (!res.ok) throw new Error("Sanity HTTP " + res.status);
      const json = await res.json();
      const data = json.result;
      if (!data) throw new Error("Empty Sanity response");
      try { localStorage.setItem(CACHE_KEY, JSON.stringify(data)); } catch (e) { /* private mode */ }
      return data;
    } finally { clearTimeout(timer); }
  }

  /* if the network call fails, use the last content that loaded fine */
  function cachedContent() {
    try { return JSON.parse(localStorage.getItem(CACHE_KEY) || "null"); } catch (e) { return null; }
  }

  /* "image-<id>-<w>x<h>-<ext>"  ->  https://cdn.sanity.io/images/<project>/<dataset>/<id>-<w>x<h>.<ext> */
  function imageUrl(field, width) {
    const ref = field && field.asset && field.asset._ref;
    const m = ref && /^image-([A-Za-z0-9]+)-(\d+x\d+)-([a-z0-9]+)$/.exec(ref);
    if (!m) return null;
    return `https://cdn.sanity.io/images/${CFG.projectId}/${CFG.dataset || "production"}/${m[1]}-${m[2]}.${m[3]}?w=${width}&auto=format&q=80`;
  }

  function applySettings(s) {
    if (!s) return {};
    /* text */
    $$("[data-key]").forEach((el) => {
      const v = s[el.dataset.key];
      if (typeof v === "string" && v.trim()) el.textContent = v;
    });
    const title = document.querySelector(".hero__title");
    if (title && s.hero_line1 && s.hero_line2) title.setAttribute("aria-label", s.hero_line1 + " " + s.hero_line2);

    /* phone + WhatsApp */
    const intl = String(s.phone_intl || "").replace(/\D/g, "");
    const display = (s.phone_display || "").trim();
    if (display) $$("[data-phone]").forEach((el) => { el.textContent = display; });
    if (intl) {
      $$('a[href^="tel:"]').forEach((a) => a.setAttribute("href", "tel:+" + intl));
      $$('a[href*="wa.me/"]').forEach((a) => a.setAttribute("href", a.getAttribute("href").replace(/wa\.me\/\d+/, "wa.me/" + intl)));
      const pretty = intl.length > 10 ? "+" + intl.slice(0, intl.length - 10) + " " + intl.slice(-10, -5) + " " + intl.slice(-5) : "+" + intl;
      $$("[data-phone-wa]").forEach((el) => { el.textContent = pretty; });
    }

    /* photos */
    $$("img[src^='assets/']").forEach((img) => {
      const key = "img_" + img.getAttribute("src").replace(/^assets\//, "").replace(/\.\w+$/, "").replace(/-/g, "_");
      const field = s[key];
      const url = imageUrl(field, img.classList.contains("hero__img") ? 2000 : 1400);
      if (!url) return;
      img.removeAttribute("srcset");
      img.style.display = "";
      img.src = url;
      const h = field.hotspot;
      if (h && typeof h.x === "number") img.style.objectPosition = `${(h.x * 100).toFixed(1)}% ${(h.y * 100).toFixed(1)}%`;
    });

    return { whatsapp: intl || null };
  }

  /* menu documents -> the { alfaham: [...], mandhi: [...], ... } shape main.js uses */
  function applyMenu(docs, MENU) {
    if (!MENU || !Array.isArray(docs) || !docs.length) return;
    const next = { alfaham: [], mandhi: [], specials: [], breads: [] };
    docs.forEach((d) => {
      if (!next[d.category] || !d.name) return;
      const item = { tag: d.tag || "", name: d.name };
      if (d.description) item.desc = d.description;
      const opts = [["Quarter", d.quarter], ["Half", d.half], ["Full", d.full]]
        .filter(([, p]) => Number(p) > 0).map(([size, p]) => ({ size, price: Number(p) }));
      if (opts.length) item.options = opts;
      else item.price = Number(d.price) > 0 ? Number(d.price) : null;
      next[d.category].push(item);
    });
    Object.keys(next).forEach((k) => { MENU[k] = next[k]; });
  }

  function applyReviews(list) {
    const grid = document.getElementById("reviewsGrid");
    if (!grid || grid.hidden || !Array.isArray(list) || !list.length) return;
    grid.innerHTML = list.map((r) => {
      const n = Math.max(1, Math.min(5, Math.round(Number(r.stars) || 5)));
      return `<blockquote class="rcard" data-tilt>
        <div class="stars" aria-label="${n} stars">${"★".repeat(n)}</div>
        <p>“${esc(r.body)}”</p>
        <cite>${esc(r.author)}</cite>
      </blockquote>`;
    }).join("");
  }

  function applyFaqs(list) {
    const box = document.getElementById("faqList");
    if (!box || !Array.isArray(list) || !list.length) return;
    box.innerHTML = list.map((f) => `<div class="faq__item">
      <button class="faq__q" aria-expanded="false">${esc(f.question)}<span class="faq__icon">+</span></button>
      <div class="faq__a"><p>${esc(f.answer)}</p></div>
    </div>`).join("");
  }

  /* called by main.js before anything is animated */
  window.loadCMS = async function (MENU) {
    let data;
    try { data = await fetchContent(); }
    catch (err) {
      console.warn("Sanity not reachable, using saved / built-in content:", err);
      data = cachedContent();
    }
    if (!data) return {};
    const out = applySettings(data.settings);
    applyMenu(data.menu, MENU);
    applyReviews(data.reviews);
    applyFaqs(data.faqs);
    return out;
  };
})();
