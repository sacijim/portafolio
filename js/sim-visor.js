/* sim-visor.js - abre las simulaciones dentro del portafolio (sin salir de la pagina).
   Pestañas para cambiar de simulación, botón "Volver" y el botón Atrás del celular cierran la ventana.
   Tema: atributo data-tema="claro|oscuro" en la etiqueta <script>. */
(function () {
  var tema = (document.currentScript && document.currentScript.getAttribute('data-tema')) || 'claro';
  var C = tema === 'oscuro'
    ? { fondo: '#161A22', barra: '#1E2430', borde: '#2E3646', txt: '#E6EAF0', suave: '#8C96AE', acento: '#F2C14E', acentoTxt: '#1b1200' }
    : { fondo: '#FFF4F9', barra: '#FFFFFF', borde: '#F1CFE0', txt: '#4A2E45', suave: '#9A7A90', acento: '#C8508A', acentoTxt: '#FFFFFF' };
  var css = '' +
    '.simv{position:fixed;inset:0;z-index:9999;background:' + C.fondo + ';display:none;flex-direction:column}' +
    '.simv.abierto{display:flex}' +
    '.simv-top{display:flex;align-items:center;gap:10px;padding:10px 12px;background:' + C.barra + ';border-bottom:1px solid ' + C.borde + ';flex-wrap:wrap}' +
    '.simv-volver{font:600 14px system-ui,sans-serif;border:1px solid ' + C.borde + ';background:transparent;color:' + C.txt + ';border-radius:10px;padding:8px 12px;cursor:pointer;white-space:nowrap}' +
    '.simv-volver:hover{border-color:' + C.acento + ';color:' + C.acento + '}' +
    '.simv-tit{font:800 14px system-ui,sans-serif;color:' + C.txt + ';white-space:nowrap}' +
    '.simv-tabs{display:flex;gap:6px;overflow-x:auto;flex:1;min-width:0;padding-bottom:2px;scrollbar-width:thin}' +
    '.simv-tab{font:700 12.5px system-ui,sans-serif;white-space:nowrap;border:1px solid ' + C.borde + ';background:transparent;color:' + C.suave + ';border-radius:999px;padding:7px 12px;cursor:pointer}' +
    '.simv-tab.on{background:' + C.acento + ';border-color:' + C.acento + ';color:' + C.acentoTxt + '}' +
    '.simv iframe{flex:1;width:100%;border:0;background:' + C.fondo + '}' +
    '@media (max-width:640px){.simv-tit{display:none}.simv-tabs{flex-basis:100%;order:3}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var visor = null, marco = null, tabs = null, lista = [], abierto = false;
  function crear() {
    visor = document.createElement('div'); visor.className = 'simv';
    visor.innerHTML = '<div class="simv-top"><button class="simv-volver" type="button">← Volver</button><span class="simv-tit">Simulaciones</span><div class="simv-tabs"></div></div><iframe title="Simulación"></iframe>';
    document.body.appendChild(visor);
    marco = visor.querySelector('iframe'); tabs = visor.querySelector('.simv-tabs');
    visor.querySelector('.simv-volver').onclick = function () { history.back(); };
  }
  function etiqueta(a) {
    var fila = a.closest('.file-item, .file-item-row');
    var t = fila && fila.querySelector('strong, .file-item-title');
    return ((t && t.textContent) || a.textContent).replace(/^Simulaci[oó]n\s*/i, '').trim();
  }
  function mostrar(i) {
    marco.src = lista[i].href + (lista[i].href.indexOf('?') < 0 ? '?incrustado=1' : '&incrustado=1');
    Array.prototype.forEach.call(tabs.children, function (b, k) { b.classList.toggle('on', k === i); });
    var b = tabs.children[i]; if (b) b.scrollIntoView({ block: 'nearest', inline: 'center' });
  }
  function abrir(a) {
    if (!visor) crear();
    var grupo = a.closest('.week-panel, .delivery-card-block, .card, section') || document;
    lista = Array.prototype.slice.call(grupo.querySelectorAll('a[href*="simulaciones/"]'))
      .map(function (x) { return { href: x.href, nombre: etiqueta(x) }; })
      .filter(function (x, i, arr) { return arr.findIndex(function (y) { return y.href === x.href; }) === i; });
    tabs.innerHTML = lista.map(function (x, i) { return '<button class="simv-tab" type="button" data-i="' + i + '">' + x.nombre.replace(/</g, '&lt;') + '</button>'; }).join('');
    Array.prototype.forEach.call(tabs.children, function (b) { b.onclick = function () { mostrar(+b.dataset.i); }; });
    mostrar(Math.max(0, lista.findIndex(function (x) { return x.href === a.href; })));
    visor.classList.add('abierto'); document.documentElement.style.overflow = 'hidden';
    if (!abierto) { history.pushState({ simv: 1 }, '', location.href); abierto = true; }
  }
  function cerrar() {
    if (!visor) return;
    visor.classList.remove('abierto'); document.documentElement.style.overflow = ''; marco.src = 'about:blank'; abierto = false;
  }
  window.addEventListener('popstate', function () { if (abierto) cerrar(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && abierto) history.back(); });
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href*="simulaciones/"]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault(); abrir(a);
  }, true);
})();
