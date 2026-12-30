/* Navegação por #/ e ligação dos botões e formulários com as regras. */
(function () {
  const ROTAS = [
    [/^\/$/, 'home'], [/^\/catalogo$/, 'catalogo'], [/^\/produto\/([^/]+)$/, 'produto'], [/^\/favoritos$/, 'favoritos'], [/^\/sacola$/, 'sacola'],
    [/^\/finalizar$/, 'finalizar'], [/^\/pagamento\/([^/]+)$/, 'pagamento'], [/^\/confirmacao\/([^/]+)$/, 'confirmacao'], [/^\/acompanhar(?:\/([^/]+))?$/, 'acompanhar'],
    [/^\/trocas$/, 'trocas'], [/^\/privacidade$/, 'privacidade'], [/^\/contato$/, 'contato'], [/^\/entrar$/, 'entrar'], [/^\/criar-conta$/, 'criarConta'],
    [/^\/conta$/, 'conta'], [/^\/conta\/pedido\/([^/]+)$/, 'contaPedido'], [/^\/conta\/enderecos$/, 'contaEnderecos'], [/^\/conta\/favoritos$/, 'contaFavoritos'], [/^\/conta\/dados$/, 'contaDados'],
    [/^\/painel$/, 'painel'], [/^\/painel\/pedidos$/, 'painelPedidos'], [/^\/painel\/pedidos\/([^/]+)$/, 'painelPedido'], [/^\/painel\/produtos$/, 'painelProdutos'], [/^\/painel\/produtos\/([^/]+)$/, 'painelProduto'],
    [/^\/painel\/categorias$/, 'painelCategorias'], [/^\/painel\/estoque$/, 'painelEstoque'], [/^\/painel\/ofertas$/, 'painelOfertas'], [/^\/painel\/clientes$/, 'painelClientes'], [/^\/painel\/loja$/, 'painelLoja']
  ];
  const app = document.getElementById('app');

  function monta() {
    const [caminho, busca] = (location.hash.slice(1) || '/').split('?'), q = Object.fromEntries(new URLSearchParams(busca || ''));
    let t;
    for (const [re, nome] of ROTAS) { const m = caminho.match(re); if (m) { let a = m[1]; try { a = a && decodeURIComponent(a); } catch (e) { /* usa o texto como veio */ } t = B.telas[nome](a, q); break; } }
    if (!t) t = { titulo: 'Página não encontrada', html: '<div class="caixa pagina">' + B.vazio('Esta página não existe', 'O endereço pode ter mudado.', '#/', 'Ir para o início') + '</div>' };
    const l = B.le('loja');
    app.innerHTML = caminho.startsWith('/painel') ? B.molduraDona(t.html, t.menu) : B.molduraLoja(t.html, location.hash || '#/');
    document.title = t.titulo + ' | ' + l.nome;
    if (t.depois) t.depois();
    mede();
  }
  // Altura do topo fixo e setas só nas prateleiras que têm o que deslizar
  function mede() {
    const topo = app.querySelector('.topo');
    if (topo && !app.querySelector('.menu.aberto')) document.documentElement.style.setProperty('--topo', (getComputedStyle(topo).position === 'sticky' ? topo.offsetHeight : 0) + 'px');
    app.querySelectorAll('.desliza').forEach(u => { u.previousElementSibling.querySelector('.setas').hidden = u.scrollWidth <= u.clientWidth + 1; });
  }
  addEventListener('resize', mede);
  if (document.fonts) document.fonts.ready.then(mede);

  // Redesenha a mesma tela sem perder o foco nem a posição das prateleiras
  B.desenha = () => {
    const a = document.activeElement, sel = a && a !== document.body && (a.dataset.acao ? '[data-acao="' + a.dataset.acao + '"]' + (a.dataset.id ? '[data-id="' + CSS.escape(a.dataset.id) + '"]' : '') + (a.dataset.v ? '[data-v="' + CSS.escape(a.dataset.v) + '"]' : '') : a.name && a.closest('form,fieldset') ? '[name="' + a.name + '"]' + (a.type === 'radio' ? ':checked' : '') : null);
    const rol = Array.from(app.querySelectorAll('.desliza'), u => [u.id, u.scrollLeft]), y = scrollY;
    monta();
    rol.forEach(([id, x]) => { const u = document.getElementById(id); if (u) { u.style.scrollBehavior = 'auto'; u.scrollLeft = x; u.style.scrollBehavior = ''; } });
    scrollTo(0, y);
    if (a && a !== document.body) { const n = (sel && app.querySelector(sel)) || app.querySelector('main h1'); if (n) { if (n.tagName === 'H1') n.tabIndex = -1; n.focus({ preventScroll: true }); } }
  };
  function navega(primeira) {
    monta();
    if (primeira) return;
    scrollTo(0, 0);
    const h = app.querySelector('main h1, main h2'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
  }
  B.vai = h => { if (location.hash === h) navega(); else location.hash = h; };
  addEventListener('hashchange', () => navega());

  const tenta = async fn => { try { await fn(); } catch (e) { B.avisa(e.message, true); } };

  document.addEventListener('click', e => { const el = e.target.closest('[data-acao]'); if (el && !el.disabled) tenta(() => B.acoes[el.dataset.acao](el)); });
  document.addEventListener('submit', e => { const f = e.target; if (!f.dataset.form) return; e.preventDefault(); tenta(() => B.formularios[f.dataset.form](f)); });
  document.addEventListener('change', e => { const f = e.target.closest('[data-muda]'); if (f) tenta(() => B.mudancas[f.dataset.muda](f, e.target)); });
  let espera;
  document.addEventListener('input', e => {
    const el = e.target, m = el.dataset.mascara;
    if (m && el.selectionStart === el.value.length) el.value = B.mascaras[m](el.value);
    if (el.getAttribute('aria-invalid')) { el.removeAttribute('aria-invalid'); const s = el.closest('.campo').querySelector('.erro'); if (s) s.textContent = ''; }
    if (el.dataset.digita) { clearTimeout(espera); espera = setTimeout(() => el.isConnected && tenta(() => B.mudancas[el.dataset.digita](el.form)), 200); }
  });
  const fechaSugestoes = () => { const s = document.getElementById('sugestoes'); if (s) s.hidden = true; };
  document.addEventListener('focusin', e => { if (!e.target.closest('.busca')) fechaSugestoes(); });
  document.addEventListener('pointerdown', e => { if (!e.target.closest('.busca')) fechaSugestoes(); });
  document.addEventListener('keydown', e => {
    const b = e.target.closest && e.target.closest('.busca'); if (!b) return;
    const s = b.querySelector('.sugestoes'), itens = [b.querySelector('input'), ...s.querySelectorAll('a')], i = itens.indexOf(document.activeElement);
    if (e.key === 'Escape' && !s.hidden) { itens[0].focus(); s.hidden = true; }
    if (!s.hidden && i >= 0 && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { e.preventDefault(); itens[(i + (e.key === 'ArrowDown' ? 1 : -1) + itens.length) % itens.length].focus(); }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { const b = app.querySelector('[data-acao=menu][aria-expanded=true]'); if (b) { B.acoes.menu(b); b.focus(); } } });

  B.acoes.menu = el => { const a = el.getAttribute('aria-expanded') !== 'true'; el.setAttribute('aria-expanded', a); el.setAttribute('aria-label', a ? 'Fechar menu' : 'Abrir menu'); el.innerHTML = B.icone(a ? 'fechar' : 'menu'); document.getElementById('menu').classList.toggle('aberto', a); };
  B.acoes.abreFiltros = el => { const a = el.getAttribute('aria-expanded') !== 'true'; el.setAttribute('aria-expanded', a); document.getElementById('mais-filtros').classList.toggle('aberto', a); };
  B.acoes.pular = () => { const h = app.querySelector('main h1, main h2'); if (h) { h.tabIndex = -1; h.focus(); } };
  B.acoes.copiar = async el => {
    try { await navigator.clipboard.writeText(el.dataset.v); B.avisa('Código copiado.'); }
    catch (e) { B.avisa('Não deu para copiar. Selecione o código e copie: ' + el.dataset.v, true); }
  };
  B.acoes.reiniciar = async () => {
    if (!await B.pergunta({ titulo: 'Reiniciar a demonstração?', texto: 'Pedidos, contas e mudanças feitas neste navegador serão apagados. A loja volta ao começo.', sim: 'Reiniciar', perigo: true })) return;
    B.reinicia(); B.vai('#/'); B.avisa('Demonstração reiniciada.');
  };

  // Outra aba mudou algo: atualiza aqui também, sem apagar o que a pessoa está digitando
  let aviso;
  addEventListener('storage', e => {
    if (e.key && !e.key.startsWith('boutique:')) return;
    B.esqueceMemoria(); clearTimeout(aviso);
    aviso = setTimeout(() => { const a = document.activeElement; if (!(a && a.closest('main form')) && !app.querySelector('main form.editor, main [data-form=finalizar]') && !document.getElementById('dialogo').open) B.desenha(); }, 150);
  });

  try { B.prepara(); navega(true); }
  catch (e) { app.innerHTML = '<div class="caixa pagina"><h1>Não foi possível abrir a demonstração</h1><p>O navegador bloqueou o armazenamento local. Saia do modo anônimo ou use outro navegador.</p></div>'; console.error(e); }
})();
