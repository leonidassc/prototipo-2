/* Telas da loja: vitrine, produto, sacola, compra e páginas de texto. */
(function () {
  const { esc, reais, icone } = B;

  B.molduraLoja = (conteudo, rota) => {
    const l = B.le('loja'), q = B.le('carrinho').reduce((t, i) => t + i.q, 0), cli = B.cliente();
    const link = (h, t) => '<li><a href="' + h + '"' + (rota === h ? ' aria-current="page"' : '') + '>' + t + '</a></li>';
    const cats = B.le('categorias').filter(c => c.ativa), pagando = /^#\/(finalizar|pagamento)/.test(rota);
    return '<header class="topo' + (pagando ? ' pagando' : '') + '"><div class="teto"><p>' + esc(l.aviso) + '</p></div><div class="faixa caixa">' +
      '<button class="so-icone so-celular" type="button" data-acao="menu" aria-expanded="false" aria-controls="menu" aria-label="Abrir menu">' + icone('menu') + '</button>' +
      '<a class="marca-loja" href="#/" aria-label="' + esc(l.nome) + ' Página inicial"><img src="img/logo.png" alt="" width="400" height="400"><span>' + esc(l.nome) + '</span></a>' +
      '<form class="busca" data-form="busca" role="search"><label class="oculto" for="busca-topo">Buscar produtos</label><input id="busca-topo" name="q" type="search" placeholder="Buscar produtos" autocomplete="off" aria-controls="sugestoes" data-digita="sugere"><button class="so-icone" aria-label="Buscar">' + icone('busca') + '</button><div id="sugestoes" class="sugestoes" hidden></div></form>' +
      '<div id="menu" class="menu"><nav aria-label="Categorias"><ul>' + link('#/catalogo', 'Tudo') + cats.map(c => link('#/catalogo?cat=' + c.id, esc(c.nome))).join('') + (B.vitrine().some(B.emPromocao) ? link('#/catalogo?promo=1', 'Ofertas') : '') + '</ul></nav></div>' +
      '<div class="atalhos"><a class="so-icone" href="#/favoritos" aria-label="Favoritos">' + icone('coracao') + '</a>' +
      '<a class="so-icone" href="' + (cli ? '#/conta' : '#/entrar') + '" aria-label="' + (cli ? 'Minha conta' : 'Entrar') + '">' + icone('pessoa') + '</a>' +
      '<a class="so-icone sacola" href="#/sacola" aria-label="Sacola, ' + B.plural(q, 'item', 'itens') + '">' + icone('sacola') + (q ? '<b aria-hidden="true">' + q + '</b>' : '') + '</a></div></div></header>' +
      '<main id="conteudo">' + conteudo + '</main>' +
      '<footer class="rodape"><div class="caixa colunas"><div class="sobre"><img src="img/logo.png" alt="" width="400" height="400" loading="lazy"><p class="nome">' + esc(l.nome) + '</p><p>' + esc(l.endereco) + '<br>' + esc(l.cidade) + '</p><p>' + esc(l.horario) + '</p></div>' +
      '<nav aria-label="Ajuda"><h2>Ajuda</h2><ul>' + link('#/acompanhar', 'Acompanhar pedido') + link('#/trocas', 'Trocas e devoluções') + link('#/privacidade', 'Privacidade') + link('#/contato', 'Contato') + '</ul></nav>' +
      '<nav aria-label="Sua conta"><h2>Sua conta</h2><ul>' + (cli ? link('#/conta', 'Meus pedidos') : link('#/entrar', 'Entrar') + link('#/criar-conta', 'Criar conta')) + link('#/favoritos', 'Favoritos') + '<li><a href="https://www.instagram.com/' + encodeURIComponent(l.instagram) + '/" target="_blank" rel="noopener">Instagram</a></li>' + link('#/painel', 'Painel da dona') + '</ul></nav></div><p class="caixa legal">' + esc(l.razaoSocial) + ', CNPJ ' + esc(l.cnpj) + '. ' + esc(l.endereco) + ', ' + esc(l.cidade) + '. ' + esc(l.email) + ', ' + esc(l.telefone) + '.</p>' + B.faixaDemo() + '</footer>';
  };
  B.faixaDemo = () => '<div class="faixa-demo"><p>Protótipo: nenhuma compra é real</p><button type="button" class="link" data-acao="reiniciar">Reiniciar demonstração</button></div>';

  /* ---------- cartão de produto ---------- */
  const coracao = p => { const f = B.favoritos().includes(p.id); return '<button type="button" class="so-icone favorito' + (f ? ' ligado' : '') + '" data-acao="favorito" data-id="' + esc(p.id) + '" aria-pressed="' + f + '" aria-label="Favoritar ' + esc(p.nome) + '">' + icone('coracao') + '</button>'; };
  B.cartao = p => { const d = B.disponivel(p);
    return '<article class="cartao' + (d ? '' : ' esgotado') + '"><a href="#/produto/' + esc(p.id) + '"><span class="foto">' + B.foto(p) + (!d ? '<span class="tarja">Esgotado</span>' : B.emPromocao(p) ? '<span class="tarja oferta">' + B.menos(p) + '</span>' : '') + '</span><h3>' + esc(p.nome) + '</h3><span class="tipo">' + esc(p.opcoes.length > 1 ? B.plural(p.opcoes.length, 'opção', 'opções') + ' de ' + p.tipo.toLowerCase() : p.opcoes[0]) + '</span>' + B.preco(p) + '</a>' + coracao(p) + '</article>'; };
  const setas = id => '<div class="setas"><button type="button" class="so-icone" data-acao="deslizar" data-id="' + id + '" data-v="-1" aria-label="Voltar prateleira">' + icone('esq') + '</button><button type="button" class="so-icone" data-acao="deslizar" data-id="' + id + '" data-v="1" aria-label="Avançar prateleira">' + icone('dir') + '</button></div>';

  /* ---------- home ---------- */
  B.telas.home = () => {
    const v = B.vitrine();
    const colecao = (id, titulo, texto, img, inv) => {
      const l = v.filter(p => (p.colecoes || []).includes(id) && B.disponivel(p)).slice(0, 3);
      return !l.length ? '' : '<section class="colecao caixa' + (inv ? ' invertida' : '') + '"><a class="retrato" href="#/catalogo?col=' + id + '" tabindex="-1" aria-hidden="true"><img src="img/' + img + '.webp" alt="" loading="lazy" width="1400" height="1200"></a><div class="texto"><h2>' + titulo + '</h2><p>' + texto + '</p><ul>' +
        l.map(p => '<li><a href="#/produto/' + esc(p.id) + '"><span>' + esc(p.nome) + '</span><span>' + reais(p.preco) + '</span></a></li>').join('') + '</ul><a class="botao secundario" href="#/catalogo?col=' + id + '">Ver a coleção</a></div></section>';
    };
    const ofertas = { id: 'ofertas', nome: 'Ofertas', h: '#/catalogo?promo=1' };
    const estante = [ofertas].concat(B.le('categorias').filter(c => c.ativa)).map(c => {
      const l = v.filter(p => c === ofertas ? B.emPromocao(p) && B.disponivel(p) : p.cat === c.id); if (!l.length) return '';
      return '<section class="prateleira" aria-labelledby="t-' + c.id + '"><header><h3 id="t-' + c.id + '"><a href="' + (c.h || '#/catalogo?cat=' + c.id) + '">' + esc(c.nome) + '</a></h3>' + setas('p-' + c.id) + '</header><ul class="desliza" id="p-' + c.id + '">' +
        l.map(p => '<li><a href="#/produto/' + esc(p.id) + '">' + B.foto(p) + '<span class="n">' + esc(p.nome) + '</span>' + (B.disponivel(p) ? B.preco(p) : '<span>Esgotado</span>') + '</a></li>').join('') + '</ul></section>';
    }).join('');
    return { titulo: 'Maquiagem e perfumaria', html:
      '<section class="capa"><img src="img/capa.webp" alt="Estojo lilás de maquiagem aberto entre flores de lilás" width="2000" height="2333" fetchpriority="high"><div class="chamada"><h1>Cheguei, e vim me cuidar.</h1><p>Maquiagem, perfumes e mimos escolhidos em Monte Azul Paulista.</p><a class="botao" href="#/catalogo">Ver produtos</a></div></section>' +
      colecao('dia', 'Para o dia a dia', 'O que cabe na bolsa e resolve a manhã em poucos minutos.', 'diaadia') +
      '<section class="estante"><div class="caixa"><h2>Nossas prateleiras</h2>' + estante + '</div></section>' +
      colecao('presente', 'Para presentear', 'Perfumes, bolsas e pequenos mimos para quem você gosta.', 'presente', true) +
      '<section class="visita"><img src="img/lavanda.webp" alt="" loading="lazy" width="1800" height="2700"><div class="caixa"><h2>Prefere ver de perto?</h2><p>' + esc(B.le('loja').endereco) + '<br>' + esc(B.le('loja').cidade) + '</p><p>' + esc(B.le('loja').horario) + '</p><a class="botao secundario" href="#/contato">Falar com a loja</a></div></section>' };
  };

  /* ---------- catálogo ---------- */
  const FAIXAS = [['', 'Todos'], ['0-40', 'Até R$ 40'], ['40-80', 'De R$ 40 a R$ 80'], ['80-150', 'De R$ 80 a R$ 150'], ['150-', 'Acima de R$ 150']];
  const COLECOES = { dia: 'Para o dia a dia', presente: 'Para presentear' };
  B.COLECOES = COLECOES;
  const filtra = q => {
    const termos = B.semAcento(q.q || '').split(/\s+/).filter(Boolean), [min, max] = (q.preco || '').split('-');
    const l = B.vitrine().filter(p => {
      const t = B.semAcento([p.nome, p.desc, (B.categoria(p.cat) || {}).nome, p.opcoes.join(' ')].join(' '));
      return termos.every(x => t.includes(x)) && (!q.cat || p.cat === q.cat) && (!q.col || (p.colecoes || []).includes(q.col)) && (!q.disp || B.disponivel(p) > 0) && (!q.promo || B.emPromocao(p)) && (!q.preco || (p.preco >= +min && (!max || p.preco <= +max)));
    });
    const ord = { menor: (a, b) => a.preco - b.preco, maior: (a, b) => b.preco - a.preco, nome: (a, b) => a.nome.localeCompare(b.nome, 'pt-BR') }[q.ord];
    return ord ? l.sort(ord) : l.sort((a, b) => !!B.disponivel(b) - !!B.disponivel(a));
  };
  const resultados = q => { const l = filtra(q);
    return '<p class="contagem" role="status">' + (l.length ? B.plural(l.length, 'produto', 'produtos') : 'Nenhum produto') + '</p>' + (l.length ? '<div class="grade">' + l.map(B.cartao).join('') + '</div>' : '<div class="vazio"><h2>Não achamos nada assim</h2><p>Tente outra palavra ou tire alguns filtros.</p><a class="botao secundario" href="#/catalogo">Limpar filtros</a></div>'); };
  const tituloCatalogo = q => q.promo && !q.cat && !q.col && 'Ofertas' || q.col && COLECOES[q.col] || q.cat && (B.categoria(q.cat) || {}).nome || 'Todos os produtos';
  B.telas.catalogo = (_, q) => {
    const radio = (nome, v, t) => '<label class="marca"><input type="radio" name="' + nome + '" value="' + esc(v) + '"' + ((q[nome] || '') === v ? ' checked' : '') + '><span>' + esc(t) + '</span></label>';
    return { titulo: tituloCatalogo(q), html: '<div class="caixa catalogo"><h1>' + esc(tituloCatalogo(q)) + '</h1><form data-form="filtros" data-muda="filtros" class="filtros"><div class="linha">' +
      B.campo({ nome: 'q', rotulo: 'Buscar', tipo: 'search', valor: q.q, extra: 'data-digita="filtros"' }) +
      B.campo({ nome: 'ord', rotulo: 'Ordenar por', valor: q.ord, opcoes: [['', 'Destaques'], ['menor', 'Menor preço'], ['maior', 'Maior preço'], ['nome', 'Nome, de A a Z']] }) + '</div>' +
      '<button type="button" class="botao secundario so-celular abre-filtros" data-acao="abreFiltros" aria-expanded="false" aria-controls="mais-filtros">Filtros</button>' +
      '<div class="lateral" id="mais-filtros"><fieldset><legend>Categoria</legend>' + radio('cat', '', 'Todas') + B.le('categorias').filter(c => c.ativa).map(c => radio('cat', c.id, c.nome)).join('') + '</fieldset><fieldset><legend>Coleção</legend>' + radio('col', '', 'Todas') + Object.keys(COLECOES).map(c => radio('col', c, COLECOES[c])).join('') + '</fieldset><fieldset><legend>Preço</legend>' + FAIXAS.map(f => radio('preco', f[0], f[1])).join('') + '</fieldset><fieldset><legend>Mostrar só</legend>' + B.marca('promo', 'Ofertas', q.promo) + B.marca('disp', 'O que tem na loja', q.disp) + '</fieldset></div></form><div id="resultados">' + resultados(q) + '</div></div>' };
  };
  B.mudancas.filtros = f => {
    const d = B.valores(f), u = new URLSearchParams();
    Object.keys(d).forEach(k => d[k] && u.set(k, d[k]));
    history.replaceState(null, '', '#/catalogo' + (String(u) ? '?' + u : ''));
    document.getElementById('resultados').innerHTML = resultados(d);
    document.querySelector('.catalogo h1').textContent = tituloCatalogo(d);
  };
  B.formularios.filtros = f => B.mudancas.filtros(f);
  B.formularios.busca = f => { const q = B.valores(f).q; f.reset(); B.vai('#/catalogo' + (q ? '?q=' + encodeURIComponent(q) : '')); };

  /* ---------- produto ---------- */
  B.telas.produto = id => {
    const p = B.produto(id);
    if (!B.visivel(p)) return { titulo: 'Produto não encontrado', html: '<div class="caixa pagina">' + B.vazio('Este produto não está mais na loja', 'Dê uma olhada nas outras prateleiras.', '#/catalogo', 'Ver produtos') + '</div>' };
    const d = B.disponivel(p), c = B.categoria(p.cat), outros = B.vitrine().filter(x => x.id !== p.id && x.cat === p.cat && B.disponivel(x)).slice(0, 4);
    return { titulo: p.nome, html: '<div class="caixa"><nav class="migalhas" aria-label="Você está em"><a href="#/catalogo">Produtos</a><span aria-hidden="true">/</span><a href="#/catalogo?cat=' + p.cat + '">' + esc(c.nome) + '</a></nav><div class="produto"><div class="grande">' + B.foto(p, 'fetchpriority="high"') + '</div><div class="ficha"><div class="cabeca"><h1>' + esc(p.nome) + '</h1>' + coracao(p) + '</div><p class="preco">' + B.preco(p, true) + '</p><p>' + esc(p.desc) + '</p><form data-form="comprar" data-id="' + esc(p.id) + '"><fieldset class="opcoes"><legend>' + esc(p.tipo) + '</legend>' +
      p.opcoes.map((o, i) => '<label><input type="radio" name="opcao" value="' + esc(o) + '"' + (i ? '' : ' checked') + '><span>' + esc(o) + '</span></label>').join('') + '</fieldset><p class="situacao ' + (d ? d <= 3 ? 'pouco' : '' : 'fim') + '">' + (d ? d <= 3 ? 'Últimas ' + d + ' unidades' : 'Disponível' : 'Esgotado no momento') + '</p>' +
      (d ? '<div class="comprar"><label class="oculto" for="qtd">Quantidade</label><select id="qtd" name="q">' + Array.from({ length: Math.min(d, 10) }, (_, i) => '<option>' + (i + 1) + '</option>').join('') + '</select><button class="botao">Pôr na sacola</button></div>' : '<button class="botao" disabled>Esgotado</button>') +
      '</form>' + (d ? B.simulaFrete(p.preco) : '') + B.botaoZap('Oi! Tenho uma dúvida sobre o produto ' + p.nome + '.', 'Tirar dúvida no WhatsApp') + '<dl class="detalhes">' + (p.uso ? '<div><dt>Como usar</dt><dd>' + esc(p.uso) + '</dd></div>' : '') + '<div><dt>Entrega</dt><dd>Enviamos para todo o Brasil ou você retira grátis na loja.</dd></div><div><dt>Trocas</dt><dd>Desistiu? Avise em até 7 dias após receber. <a href="#/trocas">Ver regras</a></dd></div></dl></div></div>' +
      (outros.length ? '<section class="relacionados"><h2>Da mesma prateleira</h2><div class="grade">' + outros.map(B.cartao).join('') + '</div></section>' : '') + '</div>' };
  };
  B.formularios.comprar = f => { const d = B.valores(f); B.poeNoCarrinho(f.dataset.id, d.opcao, Number(d.q)); B.desenha(); B.avisa('Produto na sacola.'); };
  B.acoes.favorito = el => { const s = B.alternaFavorito(el.dataset.id); B.desenha(); B.avisa(s ? 'Guardado nos favoritos.' : 'Tirado dos favoritos.'); };
  B.acoes.deslizar = el => { const u = document.getElementById(el.dataset.id); u.scrollBy({ left: el.dataset.v * u.clientWidth * .8, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };

  B.listaFavoritos = () => { const l = B.favoritos().map(B.produto).filter(B.visivel); return l.length ? '<div class="grade">' + l.map(B.cartao).join('') + '</div>' : B.vazio('Nenhum favorito ainda', 'Toque no coração de um produto para guardar aqui.', '#/catalogo', 'Ver produtos'); };
  B.telas.favoritos = () => ({ titulo: 'Favoritos', html: '<div class="caixa pagina"><h1>Favoritos</h1>' + B.listaFavoritos() + '</div>' });

  /* ---------- busca com sugestões ---------- */
  B.mudancas.sugere = f => {
    const c = document.getElementById('sugestoes'), t = B.valores(f).q, l = t.length > 1 ? filtra({ q: t }) : [];
    c.hidden = t.length < 2;
    c.innerHTML = '<p class="oculto" role="status">' + B.plural(l.length, 'produto encontrado', 'produtos encontrados') + '</p>' + (l.length ? '<ul>' + l.slice(0, 5).map(p => '<li><a href="#/produto/' + esc(p.id) + '">' + B.foto(p) + '<span>' + esc(p.nome) + '</span><b>' + (B.disponivel(p) ? reais(p.preco) : 'Esgotado') + '</b></a></li>').join('') + '</ul>' + (l.length > 5 ? '<a class="todos" href="#/catalogo?q=' + encodeURIComponent(t) + '">Ver os ' + l.length + ' produtos</a>' : '') : '<p>Nenhum produto com esse nome.</p>');
  };

  /* ---------- frete por CEP ---------- */
  const listaFrete = v => { const c = B.le('cep'); return !c ? '' : '<ul class="fretes">' + B.entregas(c, v).map(e => '<li><span><strong>' + e.nome + '</strong><small>' + e.prazo + '</small></span><b>' + (e.preco ? reais(e.preco) : 'Grátis') + '</b></li>').join('') + '</ul><p class="dica">Valores e prazos simulados.</p>'; };
  B.simulaFrete = v => '<section class="frete"><form class="linha-form" data-form="frete" data-v="' + v + '" novalidate>' + B.campo({ nome: 'cep', rotulo: 'Calcular frete e prazo', valor: B.le('cep'), modo: 'numeric', mascara: 'cep', auto: 'postal-code', extra: 'placeholder="Seu CEP"' }) + '<button class="botao secundario">Calcular</button></form><div aria-live="polite">' + listaFrete(v) + '</div></section>';
  B.formularios.frete = f => { const c = B.valores(f).cep; if (!B.mostraErros(f, { cep: B.valida.cep(c) })) return; B.grava('cep', B.mascaras.cep(c)); f.nextElementSibling.innerHTML = listaFrete(Number(f.dataset.v)); };
  B.acoes.whatsapp = el => {
    const n = B.le('loja').telefone.replace(/\D/g, '');
    if (n === '17900000000') return B.avisa('Aqui abriria o WhatsApp da loja. Falta pôr o número real em "Dados da loja", no painel.');
    window.open('https://wa.me/55' + n + '?text=' + encodeURIComponent(el.dataset.v), '_blank', 'noopener');
  };

  /* ---------- sacola ---------- */
  const barraFrete = base => { const m = B.le('loja').freteGratisAcima; if (!(m > 0)) return ''; const f = B.soma([m, -base]);
    return '<div class="barra-frete"><p>' + (f > 0 ? 'Faltam <strong>' + reais(f) + '</strong> para ganhar a entrega econômica.' : '<strong>Você ganhou a entrega econômica grátis.</strong>') + '</p><progress max="' + m + '" value="' + Math.min(m, base) + '" aria-label="Quanto falta para a entrega grátis"></progress></div>'; };
  const caixaCupom = () => { const c = B.cupomAtivo(); return c ? '<p class="cupom-ligado"><span>Cupom <strong>' + esc(c.codigo) + '</strong>, ' + c.pct + '% de desconto</span><button type="button" class="link" data-acao="tiraCupom">Tirar</button></p>' : '<form class="linha-form cupom" data-form="cupom" novalidate>' + B.campo({ nome: 'codigo', rotulo: 'Cupom de desconto', max: 20, dica: 'Para testar: CHEGUEI10', extra: 'autocapitalize="characters" spellcheck="false" autocomplete="off"' }) + '<button class="botao secundario">Aplicar</button></form>'; };
  B.formularios.cupom = f => { const c = B.valores(f).codigo; if (!B.mostraErros(f, { codigo: c ? '' : 'Digite o cupom.' })) return; try { B.usaCupom(c); } catch (e) { return void B.mostraErros(f, { codigo: e.message }); } B.desenha(); B.avisa('Cupom aplicado.'); };
  B.acoes.tiraCupom = () => { B.usaCupom(''); B.desenha(); B.avisa('Cupom retirado.'); };
  const alertaSacola = () => { const p = B.problemasCarrinho(); return p.length ? '<div class="caixa-aviso alerta">' + icone('alerta') + '<p><strong>Ajuste sua sacola para continuar.</strong> ' + esc(p.join(' ')) + '</p></div>' : ''; };
  B.telas.sacola = () => {
    const l = B.carrinho();
    if (!l.length) return { titulo: 'Sacola', html: '<div class="caixa pagina"><h1>Sua sacola</h1>' + B.vazio('A sacola está vazia', 'Que tal começar pelas prateleiras?', '#/catalogo', 'Ver produtos') + '</div>' };
    const crus = B.le('carrinho'), ct = B.contas({}), n = B.parcelas(ct.base);
    return { titulo: 'Sacola', html: '<div class="caixa pagina"><h1>Sua sacola</h1>' + alertaSacola() + '<div class="com-resumo"><ul class="sacola-lista">' + l.map(i => {
      const n = crus.findIndex(c => c.pid === i.pid && c.opcao === i.opcao);
      const b = (v, t, s) => '<button type="button" class="so-icone" data-acao="quantidade" data-id="' + n + '" data-v="' + v + '" aria-label="' + t + ' ' + esc(i.produto.nome) + '">' + s + '</button>';
      return '<li><a href="#/produto/' + esc(i.pid) + '" tabindex="-1" aria-hidden="true">' + B.foto(i.produto) + '</a><div class="info"><a href="#/produto/' + esc(i.pid) + '"><strong>' + esc(i.produto.nome) + '</strong></a><span>' + esc(i.produto.tipo + ': ' + i.opcao) + '</span><div class="mais-menos">' + b(-1, 'Diminuir', '−') + '<span aria-label="Quantidade">' + i.q + '</span>' + b(1, 'Aumentar', '+') + '</div></div><div class="fim"><b>' + reais(i.produto.preco * i.q) + '</b><button type="button" class="link" data-acao="quantidade" data-id="' + n + '" data-v="0" aria-label="Remover ' + esc(i.produto.nome) + '">Remover</button></div></li>';
    }).join('') + '</ul><aside class="resumo"><h2>Resumo</h2>' + barraFrete(ct.base) + caixaCupom() + B.totais(ct) + '<p class="formas">' + (ct.pctPix ? '<strong>' + reais(B.precoPix(ct.base)) + '</strong> no Pix' : '') + (n > 1 ? '<br>ou ' + n + 'x de ' + reais(ct.base / n) + ' sem juros no cartão' : '') + '</p>' + B.simulaFrete(ct.base) + '<p class="dica">Os produtos só ficam reservados quando você confirma o pedido.</p><a class="botao largo" href="#/finalizar">Finalizar compra</a><a class="link centro" href="#/catalogo">Continuar comprando</a></aside></div></div>' };
  };
  B.acoes.quantidade = el => { const i = Number(el.dataset.id), v = Number(el.dataset.v), a = B.le('carrinho')[i]; if (a) B.mudaCarrinho(i, v ? a.q + v : 0); B.desenha(); };

  /* ---------- finalizar compra ---------- */
  const contaDe = d => B.contas({ entregaId: d.entrega, cep: d.cep, metodo: d.metodo });
  const resumoCompra = d => { const l = B.carrinho(), c = contaDe(d);
    return '<summary><span>Resumo do pedido</span><b>' + reais(c.total) + '</b></summary><ul class="mini">' + l.map(i => '<li>' + B.foto(i.produto) + '<span>' + i.q + ' × ' + esc(i.produto.nome) + '<small>' + esc(i.opcao) + '</small></span><b>' + reais(i.produto.preco * i.q) + '</b></li>').join('') + '</ul>' + B.totais(c); };
  const revisao = d => { const e = contaDe(d).entrega, v = t => t ? esc(t) : '<em>falta preencher</em>', l = B.le('loja');
    return '<dl class="revisao"><div><dt>Para</dt><dd>' + v(d.nome) + '<br>' + v(d.email) + '</dd></div><div><dt>' + (d.entrega === 'retirada' ? 'Retirar em' : 'Entregar em') + '</dt><dd>' + (d.entrega === 'retirada' ? esc(l.endereco) + '<br>' + esc(l.cidade) : v(d.rua && d.rua + ', ' + (d.numero || 's/n')) + '<br>' + v(d.cidade)) + '</dd></div><div><dt>Prazo</dt><dd>' + esc(e.nome) + '<br>' + e.prazo + '</dd></div><div><dt>Pagamento</dt><dd>' + B.METODO[d.metodo] + '</dd></div></dl>'; };
  B.telas.finalizar = () => {
    if (!B.carrinho().length) return B.telas.sacola();
    const u = B.cliente(), en = u && u.enderecos[0] || null;
    const cartaoOpcao = (nome, v, t, sub, dir, m) => '<label class="escolha"><input type="radio" name="' + nome + '" value="' + v + '"' + (m ? ' checked' : '') + '><span><strong>' + t + '</strong><small>' + sub + '</small></span>' + (dir ? '<b>' + dir + '</b>' : '') + '</label>';
    const ini = { nome: u && u.nome, email: u && u.email, rua: en && en.rua, numero: en && en.numero, cidade: en && en.cidade, cep: (en && en.cep) || B.le('cep'), entrega: 'economica', metodo: 'pix' }, ct = contaDe(ini);
    return { titulo: 'Finalizar compra', html: '<div class="caixa pagina"><h1>Finalizar compra</h1>' + alertaSacola() + (u ? '' : '<p class="convite">Já tem conta? <a href="#/entrar?volta=finalizar">Entre para preencher mais rápido</a>. Se preferir, compre sem conta.</p>') +
      '<div class="com-resumo compra"><details class="resumo" id="resumo-compra">' + resumoCompra(ini) + '</details><form data-form="finalizar" data-muda="finalizar" novalidate>' +
      '<section class="etapa"><h2>Contato</h2><div class="grade-campos">' + B.campo({ nome: 'nome', rotulo: 'Nome completo', valor: u && u.nome, auto: 'name', classe: 'c6' }) + B.campo({ nome: 'email', rotulo: 'E-mail', tipo: 'email', valor: u && u.email, auto: 'email', classe: 'c3' }) + B.campo({ nome: 'telefone', rotulo: 'Telefone com DDD', tipo: 'tel', valor: u && u.telefone, auto: 'tel', mascara: 'telefone', classe: 'c3' }) + '</div></section>' +
      '<section class="etapa"><h2 id="t-entrega">Entrega</h2>' + B.campo({ nome: 'cep', rotulo: 'CEP da entrega', valor: ini.cep, modo: 'numeric', mascara: 'cep', auto: 'postal-code', dica: 'O frete muda conforme a região.', classe: 'cep', extra: 'data-digita="finalizar"' }) + '<div role="radiogroup" aria-labelledby="t-entrega">' + B.entregas(ini.cep, ct.base).map((e, i) => cartaoOpcao('entrega', e.id, e.nome, e.prazo, e.preco ? reais(e.preco) : 'Grátis', !i)).join('') + '</div></section>' +
      '<section class="etapa" id="etapa-endereco"><h2>Endereço</h2>' + (u && u.enderecos.length > 1 ? B.campo({ nome: 'salvo', rotulo: 'Usar endereço salvo', valor: en.id, opcoes: u.enderecos.map(e => [e.id, e.apelido + ': ' + e.rua + ', ' + e.numero]) }) : '') + B.camposEndereco(en, true) + '</section>' +
      '<section class="etapa"><h2 id="t-pagar">Pagamento</h2><div role="radiogroup" aria-labelledby="t-pagar">' + cartaoOpcao('metodo', 'pix', 'Pix', ct.pctPix ? 'Com ' + String(ct.pctPix).replace('.', ',') + '% de desconto. Simulado, na próxima tela' : 'Simulado, na próxima tela', '', true) + cartaoOpcao('metodo', 'cartao', 'Cartão', (B.parcelas(ct.base) > 1 ? 'Em até ' + B.parcelas(ct.base) + 'x sem juros. ' : '') + 'Simulado. Não pedimos o número do cartão', '') + '</div></section>' +
      '<section class="etapa"><h2>Revisão</h2><div id="revisao">' + revisao(ini) + '</div><button class="botao largo">Confirmar pedido</button><p class="dica centro">Ao confirmar, os produtos ficam reservados para você.</p></section></form></div></div>',
      depois: () => { const m = matchMedia('(min-width: 960px)'); document.getElementById('resumo-compra').open = m.matches; } };
  };
  B.mudancas.finalizar = (f, el) => {
    if (el && el.name === 'salvo') { const e = B.cliente().enderecos.find(x => x.id === el.value); ['cep', 'rua', 'numero', 'complemento', 'bairro', 'cidade', 'uf'].forEach(k => { f.elements[k].value = e[k] || ''; }); }
    const d = B.valores(f);
    document.getElementById('etapa-endereco').hidden = d.entrega === 'retirada';
    document.getElementById('revisao').innerHTML = revisao(d);
    document.getElementById('resumo-compra').innerHTML = resumoCompra(d);
    B.entregas(d.cep, contaDe(d).base).forEach(e => { const c = f.querySelector('[name=entrega][value=' + e.id + ']').closest('label'); c.querySelector('small').textContent = e.prazo; c.querySelector('b').textContent = e.preco ? reais(e.preco) : 'Grátis'; });
  };
  B.formularios.finalizar = f => {
    const d = B.valores(f), v = B.valida, erros = Object.assign({ nome: v.nome(d.nome), email: v.email(d.email), telefone: v.telefone(d.telefone) }, d.entrega === 'retirada' ? {} : B.validaEndereco(d));
    if (!B.mostraErros(f, erros)) return B.avisa('Confira os campos marcados.', true);
    const p = B.criaPedido({ contato: { nome: d.nome, email: d.email, telefone: d.telefone }, endereco: B.enderecoDe(d), entregaId: d.entrega, metodo: d.metodo });
    B.vai('#/pagamento/' + p.id);
  };

  /* ---------- pagamento simulado ---------- */
  const semPedido = () => ({ titulo: 'Pedido não encontrado', html: '<div class="caixa pagina">' + B.vazio('Não encontramos este pedido', 'Confira o código e tente de novo.', '#/acompanhar', 'Acompanhar pedido') + '</div>' });
  B.telas.pagamento = id => {
    const p = B.pedido(id); if (!p) return semPedido();
    if (p.status !== 'aguardando') return B.telas.confirmacao(id);
    const m = p.pagamento.metodo, rec = p.pagamento.status === 'recusado';
    const op = (v, t) => '<label><input type="radio" name="metodo" value="' + v + '"' + (m === v ? ' checked' : '') + '><span>' + t + '</span></label>';
    return { titulo: 'Pagamento', html: '<div class="caixa pagina estreita pagamento"><h1>Pagamento</h1><p>Pedido <strong>' + p.id + '</strong>, total de <strong>' + reais(p.total) + '</strong>' + (p.descontoPix ? ', já com o desconto do Pix' : '') + '</p>' +
      (rec ? '<div class="caixa-aviso alerta" role="alert">' + icone('alerta') + '<p><strong>Pagamento recusado.</strong> Seu pedido continua reservado. Tente de novo ou troque a forma de pagamento.</p></div>' : '') +
      '<fieldset class="opcoes" data-muda="metodo" data-id="' + p.id + '"><legend>Forma de pagamento</legend>' + op('pix', 'Pix') + op('cartao', 'Cartão') + '</fieldset><div class="simulador"><h2>' + (m === 'pix' ? 'Aqui apareceria o QR Code do Pix' : 'Aqui abriria a página segura do cartão') + '</h2><p>' + (m === 'pix' ? 'No site de verdade, a cliente paga pelo aplicativo do banco.' : 'Nesta demonstração não pedimos nenhum dado do cartão.') + ' Escolha o que acontece agora:</p>' + (m === 'cartao' && B.parcelas(p.total) > 1 ? B.campo({ nome: 'parcelas', rotulo: 'Parcelas', valor: p.pagamento.parcelas, opcoes: Array.from({ length: B.parcelas(p.total) }, (_, i) => [i + 1, (i + 1) + 'x de ' + reais(p.total / (i + 1)) + ' sem juros']) }) : '') + '<div class="tres"><button class="botao" data-acao="pagar" data-id="' + p.id + '" data-v="aprovado">Aprovar</button><button class="botao secundario" data-acao="pagar" data-id="' + p.id + '" data-v="pendente">Deixar pendente</button><button class="botao secundario" data-acao="pagar" data-id="' + p.id + '" data-v="recusado">Recusar</button></div></div></div>' };
  };
  const metodoTela = () => { const r = document.querySelector('.pagamento input[name=metodo]:checked'); return r && r.value; };
  B.mudancas.metodo = f => { const p = B.pedido(f.dataset.id); B.paga(p.id, p.pagamento.status, metodoTela()); B.desenha(); };
  B.acoes.pagar = el => { const r = el.dataset.v; B.paga(el.dataset.id, r, metodoTela(), (document.querySelector('.pagamento [name=parcelas]') || {}).value); if (r === 'recusado') { B.desenha(); scrollTo(0, 0); } else B.vai('#/confirmacao/' + el.dataset.id); };

  B.telas.confirmacao = id => {
    const p = B.pedido(id); if (!p) return semPedido();
    if (p.status === 'cancelado') return B.telas.acompanhar(id);
    const ok = p.pagamento.status === 'aprovado', minha = B.cliente() && p.clienteId === B.cliente().id;
    return { titulo: 'Pedido confirmado', html: '<div class="caixa pagina estreita confirmacao"><h1>' + (ok ? 'Pedido confirmado' : 'Pedido recebido') + '</h1><p>' + (ok ? 'Obrigada, ' + esc(p.contato.nome.split(' ')[0]) + '! Já vamos separar tudo com carinho.' : 'Seus produtos estão reservados. Falta só o pagamento.') + '</p><div class="codigo"><span>Código do pedido</span><strong>' + p.id + '</strong><button class="botao secundario pequeno" type="button" data-acao="copiar" data-v="' + p.id + '">Copiar</button></div>' +
      '<div class="acoes">' + (ok ? '' : '<a class="botao" href="#/pagamento/' + p.id + '">Pagar agora</a>') + '<a class="botao ' + (ok ? '' : 'secundario') + '" href="' + (minha ? '#/conta/pedido/' : '#/acompanhar/') + p.id + '">Acompanhar pedido</a><a class="botao secundario" href="#/catalogo">Continuar comprando</a></div>' + B.itensPedido(p) + B.totais(p) + '</div>' };
  };

  /* ---------- acompanhamento por código ---------- */
  B.telas.acompanhar = id => {
    const p = id && B.pedido(id);
    return { titulo: 'Acompanhar pedido', html: '<div class="caixa pagina estreita"><h1>Acompanhar pedido</h1><form class="linha-form" data-form="acompanhar" novalidate>' + B.campo({ nome: 'codigo', rotulo: 'Código do pedido', valor: id || '', dica: 'Exemplo para testar: CH-F5J8E', extra: 'autocapitalize="characters" spellcheck="false"' }) + '<button class="botao">Buscar</button></form>' +
      (p ? '<section class="acompanha"><header><h2>Pedido ' + p.id + '</h2>' + B.seloStatus(p) + '</header>' + B.rastreio(p) + B.linhaDoTempo(p) + '<p>' + esc(p.entrega.nome) + (p.endereco ? ' para ' + esc(p.endereco.cidade + ', ' + p.endereco.uf) : '') + '. ' + p.entrega.prazo + '.</p>' + (p.status === 'aguardando' ? '<a class="botao" href="#/pagamento/' + p.id + '">Pagar agora</a>' : '') + B.itensPedido(p) + '</section>' : id ? '<div class="caixa-aviso alerta" role="alert">' + icone('alerta') + '<p>Não encontramos o pedido <strong>' + esc(id) + '</strong>. O código começa com CH- e vem na confirmação da compra.</p></div>' : '') + '</div>' };
  };
  B.formularios.acompanhar = f => { const c = B.valores(f).codigo.toUpperCase(); if (B.mostraErros(f, { codigo: c ? '' : 'Digite o código do pedido.' })) B.vai('#/acompanhar/' + encodeURIComponent(c)); };

  /* ---------- páginas de texto ---------- */
  const texto = (titulo, corpo) => ({ titulo, html: '<div class="caixa pagina estreita texto-corrido"><h1>' + titulo + '</h1><p class="dica">Texto de exemplo, para a loja revisar antes de publicar.</p>' + corpo + '</div>' });
  B.telas.trocas = () => texto('Trocas e devoluções', '<h2>Desistiu da compra?</h2><p>Avise em até 7 dias depois de receber, sem precisar explicar o motivo. Devolvemos o valor pago, com o frete.</p><h2>Chegou com problema?</h2><p>Mande uma foto assim que perceber. O prazo para avisar é de 30 dias para maquiagem, perfumes e cremes, e de 90 dias para bolsas e acessórios.</p><h2>Como pedir</h2><p>Tenha o código do pedido em mãos e entre em <a href="#/contato">contato com a loja</a>.</p>');
  B.telas.privacidade = () => texto('Privacidade', '<h2>O que guardamos</h2><p>Nome, contato, endereço e pedidos, só para entregar sua compra e falar com você sobre ela.</p><h2>Pagamento</h2><p>A loja não vê nem guarda os dados do seu cartão.</p><h2>Seus direitos</h2><p>Você pode pedir para ver, corrigir ou apagar seus dados quando quiser.</p><h2>Nesta demonstração</h2><p>Tudo o que você digita fica só neste navegador. Nada é enviado pela internet. Para apagar, use o botão "Reiniciar demonstração" no fim da página.</p>');
  B.telas.contato = () => { const l = B.le('loja'); return { titulo: 'Contato', html: '<div class="caixa pagina estreita"><h1>Contato</h1><dl class="revisao"><div><dt>Telefone e WhatsApp</dt><dd>' + esc(l.telefone) + '</dd></div><div><dt>E-mail</dt><dd>' + esc(l.email) + '</dd></div><div><dt>Endereço</dt><dd>' + esc(l.endereco) + '<br>' + esc(l.cidade) + '</dd></div><div><dt>Horário</dt><dd>' + esc(l.horario) + '</dd></div></dl>' + B.botaoZap('Oi! Vim pelo site e queria uma ajuda.', 'Chamar no WhatsApp') + '<p class="dica">Telefone, e-mail, endereço e horário são exemplos.</p><h2>Mande uma mensagem</h2><form data-form="contato" novalidate>' + B.campo({ nome: 'nome', rotulo: 'Nome', auto: 'name' }) + B.campo({ nome: 'email', rotulo: 'E-mail', tipo: 'email', auto: 'email' }) + B.campo({ nome: 'mensagem', rotulo: 'Mensagem', linhas: 5 }) + '<button class="botao">Enviar mensagem</button></form></div>' }; };
  B.formularios.contato = f => { const d = B.valores(f); if (!B.mostraErros(f, { nome: B.valida.nome(d.nome), email: B.valida.email(d.email), mensagem: B.valida.vazio(d.mensagem, 'Escreva sua mensagem.') })) return; f.reset(); B.avisa('Mensagem simulada. No site de verdade, ela chegaria à loja.'); };
})();
