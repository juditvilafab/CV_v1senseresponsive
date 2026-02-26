// script.js
(() => {
  const root = document.documentElement;
  const layout = document.getElementById("layout");
  const panels = [...document.querySelectorAll(".panel")];

  const st = { open: "2.7fr", closed: ".9fr", i: 0 };

  const readSizes = () => {
    const cs = getComputedStyle(root);
    st.open = cs.getPropertyValue("--open").trim() || st.open;
    st.closed = cs.getPropertyValue("--closed").trim() || st.closed;
  };

  const setCols = (i) => panels.forEach((_, k) => layout.style.setProperty(`--c${k}`, k === i ? st.open : st.closed));
  const panelBy = (i) => panels.find(p => +p.dataset.index === i);

  const activate = (i, { hash = true } = {}) => {
    st.i = Math.max(0, Math.min(panels.length - 1, i));
    panels.forEach(p => p.classList.remove("is-active"));
    const a = panelBy(st.i);
    if (!a) return;
    a.classList.add("is-active");
    setCols(st.i);

    const id = a.dataset.tab;
    const radio = id && document.getElementById(id);
    if (radio) radio.checked = true;
    if (hash && id) history.replaceState(null, "", `#${id.replace("tab-", "")}`);
  };

  const fromHash = () => {
    const h = (location.hash || "").slice(1).trim();
    if (!h) return 0;
    const id = `tab-${h}`;
    const p = panels.find(x => x.dataset.tab === id);
    return p ? +p.dataset.index : 0;
  };

  panels.forEach((p, i) => {
    const c = p.querySelector(".closed");
    if (!c) return;
    c.addEventListener("click", () => activate(i));
    c.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        activate(i);
      }
    });
  });

  addEventListener("keydown", (e) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
    const tag = (e.target?.tagName || "").toLowerCase();
    if (tag === "input" || tag === "textarea") return;

    let n = st.i;
    if (e.key === "ArrowLeft") n--;
    if (e.key === "ArrowRight") n++;
    if (e.key === "Home") n = 0;
    if (e.key === "End") n = panels.length - 1;

    n = Math.max(0, Math.min(panels.length - 1, n));
    if (n !== st.i) {
      e.preventDefault();
      activate(n);
    }
  });

  readSizes();
  addEventListener("resize", readSizes);
  activate(fromHash(), { hash: false });

  // Tema
  const themeBtn = document.getElementById("themeToggle");
  const themeKey = "cvTheme";

  const applyTheme = (t) => {
    document.body.setAttribute("data-theme", t);
    themeBtn.setAttribute("aria-label", t === "dark" ? "Cambiar a modo claro" : "Cambiar a modo oscuro");
    themeBtn.setAttribute("title", t === "dark" ? "Modo claro" : "Modo oscuro");
  };

  const saved = localStorage.getItem(themeKey);
  if (saved === "dark" || saved === "light") applyTheme(saved);

  themeBtn.addEventListener("click", () => {
    const cur = document.body.getAttribute("data-theme") || "light";
    const nxt = cur === "light" ? "dark" : "light";
    applyTheme(nxt);
    localStorage.setItem(themeKey, nxt);
  });

  // Experiencia tabs
  const expBtns = [...document.querySelectorAll(".expBtn")];
  const expPanes = [...document.querySelectorAll(".expPane")];

  const showExp = (id) => {
    expBtns.forEach(b => {
      const on = b.dataset.exp === id;
      b.classList.toggle("is-on", on);
      b.setAttribute("aria-selected", on ? "true" : "false");
    });
    expPanes.forEach(p => {
      const on = p.id === id;
      p.classList.toggle("is-on", on);
      p.hidden = !on;
    });
  };

  expBtns.forEach(b => b.addEventListener("click", () => showExp(b.dataset.exp)));

  // Cursor: glow dentro de paneles + micro movimiento
  const prefersReduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReduced) return;

  let tx = innerWidth * 0.5, ty = innerHeight * 0.5;
  let cx = tx, cy = ty;
  let raf = 0;

  const render = () => {
    raf = 0;
    cx += (tx - cx) * 0.18;
    cy += (ty - cy) * 0.18;

    const nx = (cx / innerWidth - 0.5) * 2;
    const ny = (cy / innerHeight - 0.5) * 2;
    root.style.setProperty("--fxn", String(Math.max(-1, Math.min(1, nx))));
    root.style.setProperty("--fyn", String(Math.max(-1, Math.min(1, ny))));

    // glow visible
    root.style.setProperty("--go", "1");

    // posicion glow por panel (clipeado dentro)
    for (const p of panels) {
      const r = p.getBoundingClientRect();
      const x = cx - r.left;
      const y = cy - r.top;
      p.style.setProperty("--px", `${x}px`);
      p.style.setProperty("--py", `${y}px`);
    }
  };

  addEventListener("mousemove", (e) => {
    tx = e.clientX;
    ty = e.clientY;
    if (!raf) raf = requestAnimationFrame(render);
  }, { passive: true });

  addEventListener("mouseleave", () => {
    root.style.setProperty("--go", "0");
  });

  // init
  root.style.setProperty("--go", "0");
})();