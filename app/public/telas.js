/* Fúria Arcana — as bordas entalhadas das telas (estilo em telas.css, regras em GUIA-VISUAL.md). */
(() => {
  const raiz = document.documentElement.style, T = window.FA_MENU && window.FA_MENU.talha; if (!T) return;
  raiz.setProperty('--talhaB', T(210, 46, 31, 4)); raiz.setProperty('--talhaC', T(250, 350, 57, 7)); raiz.setProperty('--talhaL', T(66, 180, 23, 3)); raiz.setProperty('--talhaW', T(700, 46, 41, 4)); raiz.setProperty('--talhaR', T(440, 130, 63, 6));
  /* em telas grandes a página cresce junto, como nas janelas da Aventura */
  const zoom = () => raiz.setProperty('--gvz', Math.max(1, Math.min(innerWidth / 1280, innerHeight / 740, 3)).toFixed(3)); addEventListener('resize', zoom); zoom();
  /* cada página tem a borda do próprio tamanho */
  const ob = new ResizeObserver(l => { for (const { target: el } of l) { const w = el.offsetWidth, h = el.offsetHeight; if (w && h) el.style.setProperty('--talha', T(w, h, 77, 9)); } });
  document.querySelectorAll('.sheet').forEach(el => ob.observe(el));
  new MutationObserver(() => { const p = document.getElementById('gPage'); if (p && !p.dataset.t) { p.dataset.t = 1; ob.observe(p); } }).observe(document.getElementById('codexBody'), { childList: true });
})();
