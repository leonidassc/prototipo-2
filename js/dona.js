/* Painel da dona: só abre com perfil ADMIN. */
(function () {
  const { esc, reais, icone } = B;
  const BAIXO = 5;

  const MENU = [['#/painel', 'Início', 'casa'], ['#/painel/pedidos', 'Pedidos', 'lista'], ['#/painel/produtos', 'Produtos', 'etiqueta'], ['#/painel/categorias', 'Categorias', 'pastas'], ['#/painel/estoque', 'Estoque', 'caixa'], ['#/painel/ofertas', 'Preços e ofertas', 'oferta'], ['#/painel/clientes', 'Clientes', 'gente'], ['#/painel/loja', 'Dados da loja', 'vitrine']];
  B.molduraDona = (conteudo, menu) => {
    if (!B.dona()) return '<div class="entrada-dona"><main id="conteudo">' + conteudo + '</main>' + B.faixaDemo() + '</div>';
    const n = B.le('pedidos').filter(p => p.status === 'pago').length;
    return '<div class="painel"><aside class="lado"><div class="lado-topo"><a class="marca-loja" href="#/painel"><img src="img/logo.png" alt="" width="400" height="400"><span>Painel</span></a><button type="button" class="so-icone so-celular" data-acao="menu" aria-expanded="false" aria-controls="menu" aria-label="Abrir menu">' + icone('menu') + '</button></div><nav id="menu" class="menu" aria-label="Painel da loja">' +
      MENU.map(([h, t, i]) => '<a href="' + h + '"' + (h === menu ? ' aria-current="page"' : '') + '>' + icone(i) + t + (i === 'lista' && n ? '<b aria-label="' + n + ' para separar">' + n + '</b>' : '') + '</a>').join('') + '<hr><a href="#/">' + icone('sacola') + 'Ver a loja</a><button type="button" data-acao="sair" data-v="ADMIN">' + icone('sair') + 'Sair</button></nav></aside><div class="area"><main id="conteudo">' + conteudo + '</main>' + B.faixaDemo() + '</div></div>';
  };
  const entrar = () => ({ titulo: 'Painel da dona', html: '<div class="acesso"><img src="img/logo.png" alt="" width="400" height="400"><h1>Painel da dona</h1>' + B.formEntrar('ADMIN') + '<p class="centro"><a href="#/">Voltar para a loja</a></p></div>' });
  const tela = (nome, menu, fn) => { B.telas[nome] = (...a) => Object.assign({ menu }, B.dona() ? fn(...a) : entrar()); };
  // Toda ação do painel confere o perfil de novo
  const acao = (nome, fn) => { B.acoes[nome] = el => { if (!B.dona()) throw new Error('Entre no painel da dona para continuar.'); return fn(el); }; };
  const formulario = (nome, fn) => { B.formularios[nome] = f => { if (!B.dona()) throw new Error('Entre no painel da dona para continuar.'); return fn(f); }; };

  const tabela = (cols, linhas) => '<table class="tabela"><thead><tr>' + cols.map(c => '<th scope="col">' + (c || '<span class="oculto">Ações</span>') + '</th>').join('') + '</tr></thead><tbody>' + linhas.map(l => '<tr>' + l.map((c, i) => '<td data-rotulo="' + cols[i] + '">' + c + '</td>').join('') + '</tr>').join('') + '</tbody></table>';
  const mini = (p, sub) => '<span class="mini-produto">' + B.foto(p) + '<span><strong>' + esc(p.nome) + '</strong>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</span></span>';
  const estoqueBaixo = () => B.le('produtos').filter(p => p.ativo && B.disponivel(p) <= BAIXO).sort((a, b) => B.disponivel(a) - B.disponivel(b));

  /* ---------- início ---------- */
  function grafico() {
    const dias = Array.from({ length: 14 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 13 + i); const v = B.vendasDoDia(B.dia(d)); return { d, v: B.soma([v.site, v.fisica, v.exemplo]) }; });
    const topo = Math.max(200, Math.ceil(Math.max(...dias.map(x => x.v)) / 200) * 200), curto = d => String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0');
    return '<section class="bloco"><h2>Vendas dos últimos 14 dias</h2><p class="dica">Inclui dados de exemplo.</p><div class="grafico"><div class="eixo" aria-hidden="true"><span>' + reais(topo).replace(',00', '') + '</span><span>' + reais(topo / 2).replace(',00', '') + '</span><span>R$ 0</span></div><ul class="barras">' +
      dias.map((x, i) => { const nome = i === 13 ? 'Hoje' : curto(x.d); return '<li tabindex="0" aria-label="' + nome + ': ' + reais(x.v) + '"><span class="barra" style="height:' + (x.v / topo * 100).toFixed(1) + '%"></span><span class="dica-barra" aria-hidden="true"><b>' + reais(x.v) + '</b>' + nome + '</span><span class="dia" aria-hidden="true">' + (i === 13 ? 'Hoje' : i % 3 === 1 ? curto(x.d) : '') + '</span></li>'; }).join('') + '</ul></div><details class="ver-tabela"><summary>Ver em tabela</summary>' + tabela(['Dia', 'Vendas'], dias.slice().reverse().map(x => [curto(x.d), reais(x.v)])) + '</details></section>';
  }
  tela('painel', '#/painel', () => {
    const h = B.vendasDoDia(B.dia(Date.now())), sep = B.le('pedidos').filter(p => p.status === 'pago').sort((a, b) => a.criado - b.criado), baixo = estoqueBaixo();
    return { titulo: 'Início', html: '<h1>Hoje na loja</h1><div class="numeros"><div class="destaque"><span>Vendas de hoje</span><strong>' + reais(h.site + h.fisica) + '</strong><small>Site ' + reais(h.site) + ', loja física ' + reais(h.fisica) + '</small></div><a href="#/painel/pedidos?f=pago"><span>Para separar</span><strong>' + sep.length + '</strong><small>' + (sep.length === 1 ? 'pedido pago' : 'pedidos pagos') + '</small></a><a href="#/painel/estoque"><span>Estoque baixo</span><strong>' + baixo.length + '</strong><small>' + (baixo.length === 1 ? 'produto' : 'produtos') + ' com até ' + BAIXO + ' un.</small></a></div>' + grafico() +
      '<div class="dois"><section class="bloco"><h2>Pedidos para separar</h2>' + (sep.length ? '<ul class="linhas">' + sep.slice(0, 5).map(p => '<li><a href="#/painel/pedidos/' + p.id + '"><span><strong>' + p.id + '</strong><small>' + esc(p.contato.nome) + '</small></span><b>' + reais(p.total) + '</b></a></li>').join('') + '</ul>' : '<p>Tudo separado por aqui.</p>') + '</section><section class="bloco"><h2>Estoque baixo</h2>' + (baixo.length ? '<ul class="linhas">' + baixo.slice(0, 5).map(p => '<li><a href="#/painel/estoque?p=' + esc(p.id) + '">' + mini(p) + '<b>' + (B.disponivel(p) ? B.disponivel(p) + ' un.' : 'Esgotado') + '</b></a></li>').join('') + '</ul>' : '<p>Nenhum produto acabando.</p>') + '</section></div>' };
  });

  /* ---------- pedidos ---------- */
  const abas = (base, atual, l) => '<nav class="abas" aria-label="Filtro">' + l.map(([v, t]) => '<a href="' + base + (v ? '?f=' + v : '') + '"' + ((atual || '') === v ? ' aria-current="true"' : '') + '>' + t + '</a>').join('') + '</nav>';
  const linhasPedidos = (q, busca) => {
    const t = B.semAcento(busca || ''), l = B.le('pedidos').filter(p => (!q.f || p.status === q.f) && (!t || B.semAcento(p.id + ' ' + p.contato.nome + ' ' + p.contato.email).includes(t))).sort((a, b) => b.criado - a.criado);
    return l.length ? tabela(['Pedido', 'Cliente', 'Situação', 'Pagamento', 'Envio', 'Total', ''], l.map(p => ['<strong>' + p.id + '</strong><small>' + B.dataHora(p.criado) + '</small>', esc(p.contato.nome), B.seloStatus(p), B.seloPagamento(p), B.seloEnvio(p), reais(p.total), '<a class="botao secundario pequeno" href="#/painel/pedidos/' + p.id + '" aria-label="Abrir pedido ' + p.id + '">Abrir</a>'])) : '<div class="vazio"><h2>Nenhum pedido aqui</h2><p>Escolha outra situação ou mude a busca.</p></div>';
  };
  tela('painelPedidos', '#/painel/pedidos', (_, q) => {
    const c = s => B.le('pedidos').filter(p => p.status === s).length;
    return { titulo: 'Pedidos', html: '<h1>Pedidos</h1>' + abas('#/painel/pedidos', q.f, [['', 'Todos'], ...Object.keys(B.STATUS).map(s => [s, (s === 'pago' ? 'Para separar' : B.STATUS[s]) + (c(s) ? ' (' + c(s) + ')' : '')])]) + '<form class="busca-painel" data-form="nada">' + B.campo({ nome: 'q', rotulo: 'Buscar por código ou cliente', tipo: 'search', extra: 'data-digita="buscaPedidos"' }) + '</form><div id="lista" data-f="' + esc(q.f || '') + '">' + linhasPedidos(q) + '</div>' };
  });
  B.formularios.nada = () => {};
  B.mudancas.buscaPedidos = f => { const l = document.getElementById('lista'); if (B.dona()) l.innerHTML = linhasPedidos({ f: l.dataset.f }, B.valores(f).q); };

  tela('painelPedido', '#/painel/pedidos', id => {
    const p = B.pedido(id);
    if (!p) return { titulo: 'Pedido', html: B.vazio('Pedido não encontrado', 'Ele pode ter sido apagado ao reiniciar a demonstração.', '#/painel/pedidos', 'Ver pedidos') };
    const ret = p.entrega.id === 'retirada', bt = (a, t) => '<button type="button" class="botao" data-acao="' + a + '" data-id="' + p.id + '">' + t + '</button>';
    const formR = '<form class="linha-form" data-form="rastreio" data-id="' + p.id + '" novalidate>' + B.campo({ nome: 'codigo', rotulo: 'Código de rastreio', valor: p.rastreio, dica: 'Cole o código que a transportadora deu.', extra: 'spellcheck="false" autocapitalize="characters"' }) + '<button class="botao secundario">Salvar código</button></form>';
    const reemb = p.pagamento.status === 'reembolsado';
    const passo = {
      aguardando: ['Esperando o pagamento', 'A cliente ainda não pagou. Os produtos já estão reservados.', ''],
      pago: ['Separe os produtos', 'O pagamento foi aprovado. Pegue os itens nas prateleiras.', bt('separar', 'Começar a separar')],
      separando: ['Embale o pedido', 'Confira os itens abaixo e feche a embalagem.', bt('embalar', 'Já embalei')],
      pronto: ret ? ['Espere a cliente retirar', 'Quando ela buscar o pedido, marque aqui.', bt('entregar', 'Cliente retirou')] : ['Envie o pedido', p.rastreio ? 'Código salvo. Agora é só marcar como enviado.' : 'Primeiro cole o código de rastreio. Depois marque como enviado.', formR + '<button type="button" class="botao" data-acao="enviar" data-id="' + p.id + '"' + (p.rastreio ? '' : ' disabled') + '>Marcar como enviado</button>'],
      enviado: reemb ? ['Pedido reembolsado', 'O valor foi devolvido à cliente.', ''] : ['Pedido a caminho', 'Quando chegar, marque como entregue.', bt('entregar', 'Marcar como entregue') + formR],
      entregue: reemb ? ['Pedido reembolsado', 'O valor foi devolvido à cliente.', ''] : ['Tudo certo', ret ? 'A cliente já retirou o pedido.' : 'O pedido chegou à cliente.', ''],
      cancelado: ['Pedido cancelado', reemb ? 'O valor foi devolvido e os produtos voltaram ao estoque.' : 'Os produtos voltaram a ficar disponíveis.', '']
    }[p.status];
    const podeCancelar = ['aguardando', 'pago', 'separando', 'pronto'].includes(p.status), podeReemb = ['enviado', 'entregue'].includes(p.status) && p.pagamento.status === 'aprovado';
    return { titulo: 'Pedido ' + p.id, html: '<a class="voltar" href="#/painel/pedidos">' + icone('esq') + 'Pedidos</a><header class="cabeca-pedido"><h1>Pedido ' + p.id + '</h1>' + B.seloStatus(p) + '</header><p>Feito em ' + B.dataHora(p.criado) + '</p><section class="proximo"><h2>' + passo[0] + '</h2><p>' + passo[1] + '</p>' + passo[2] + '</section><div class="dois larga"><div><section class="bloco"><h2>Produtos</h2>' + B.itensPedido(p) + B.totais(p) + '</section></div><div><section class="bloco"><h2>Cliente</h2><p><strong>' + esc(p.contato.nome) + '</strong><br>' + esc(p.contato.telefone) + '<br><span class="quebra">' + esc(p.contato.email) + '</span></p><h3>' + (ret ? 'Retirada na loja' : 'Endereço') + '</h3><p>' + (p.endereco ? B.textoEndereco(p.endereco) : 'A cliente vai buscar.') + '</p><dl class="pares"><div><dt>Pagamento, ' + B.pagoCom(p) + '</dt><dd>' + B.seloPagamento(p) + '</dd></div><div><dt>Envio</dt><dd>' + B.seloEnvio(p) + '</dd></div></dl></section><section class="bloco"><h2>Andamento</h2>' + B.linhaDoTempo(p) + '</section></div></div>' +
      (podeCancelar ? '<button type="button" class="link vermelho" data-acao="cancelar" data-id="' + p.id + '">' + (p.pagamento.status === 'aprovado' ? 'Cancelar e reembolsar' : 'Cancelar pedido') + '</button>' : podeReemb ? '<button type="button" class="link vermelho" data-acao="reembolsar" data-id="' + p.id + '">Reembolsar cliente</button>' : '') };
  });
  const simples = (nome, fn, msg) => acao(nome, el => { fn(el.dataset.id); B.desenha(); B.avisa(msg); });
  simples('separar', B.separa, 'Pedido em separação.');
  simples('embalar', B.embala, 'Pedido embalado.');
  simples('enviar', B.envia, 'Pedido enviado. A cliente já vê o rastreio.');
  simples('entregar', B.entrega, 'Pedido finalizado.');
  formulario('rastreio', f => { try { B.guardaRastreio(f.dataset.id, B.valores(f).codigo); } catch (e) { return void B.mostraErros(f, { codigo: e.message }); } B.desenha(); B.avisa('Código de rastreio salvo.'); });
  acao('cancelar', async el => { const pago = B.pedido(el.dataset.id).pagamento.status === 'aprovado'; if (!await B.pergunta({ titulo: pago ? 'Cancelar e reembolsar?' : 'Cancelar este pedido?', texto: pago ? 'O valor volta para a cliente e os produtos voltam ao estoque. Reembolso simulado.' : 'Os produtos voltam a ficar disponíveis na loja.', sim: 'Cancelar pedido', perigo: true })) return; B.cancela(el.dataset.id); B.desenha(); B.avisa('Pedido cancelado.'); });
  acao('reembolsar', async el => { const r = await B.pergunta({ titulo: 'Reembolsar a cliente?', texto: 'O valor total volta para ela. Reembolso simulado.', extra: B.marca('voltou', 'Os produtos voltaram para a loja e podem ser vendidos'), sim: 'Reembolsar', perigo: true }); if (!r) return; B.reembolsa(el.dataset.id, !!r.voltou); B.desenha(); B.avisa('Pagamento reembolsado.'); });

  /* ---------- produtos ---------- */
  const linhasProdutos = (f, busca) => { const t = B.semAcento(busca || ''), l = B.le('produtos').filter(p => (!f || (f === 'inativos' ? !p.ativo : p.cat === f)) && (!t || B.semAcento(p.nome).includes(t)));
    return l.length ? tabela(['Produto', 'Preço', 'Disponível', 'Na loja', ''], l.map(p => [mini(p, (B.categoria(p.cat) || {}).nome), reais(p.preco), B.disponivel(p) + ' un.', B.visivel(p) ? B.selo('Aparece', 'pago') : B.selo('Escondido', 'cancelado'), '<div class="acoes-linha"><a class="botao secundario pequeno" href="#/painel/produtos/' + esc(p.id) + '" aria-label="Editar ' + esc(p.nome) + '">Editar</a><button type="button" class="link" data-acao="ligaProduto" data-id="' + esc(p.id) + '" aria-label="' + (p.ativo ? 'Desativar ' : 'Ativar ') + esc(p.nome) + '">' + (p.ativo ? 'Desativar' : 'Ativar') + '</button></div>'])) : '<div class="vazio"><h2>Nenhum produto aqui</h2><p>Mude a busca ou o filtro.</p></div>'; };
  tela('painelProdutos', '#/painel/produtos', (_, q) => ({ titulo: 'Produtos', html: '<header class="cabeca-lista"><h1>Produtos</h1><a class="botao" href="#/painel/produtos/novo">Novo produto</a></header>' + abas('#/painel/produtos', q.f, [['', 'Todos'], ...B.le('categorias').map(c => [c.id, esc(c.nome)]), ['inativos', 'Desativados']]) + '<form class="busca-painel" data-form="nada">' + B.campo({ nome: 'q', rotulo: 'Buscar produto', tipo: 'search', extra: 'data-digita="buscaProdutos"' }) + '</form><div id="lista" data-f="' + esc(q.f || '') + '">' + linhasProdutos(q.f) + '</div>' }));
  B.mudancas.buscaProdutos = f => { const l = document.getElementById('lista'); if (B.dona()) l.innerHTML = linhasProdutos(l.dataset.f, B.valores(f).q); };
  acao('ligaProduto', el => { const p = B.produto(el.dataset.id); B.salvaProduto({ id: p.id, ativo: !p.ativo }); B.desenha(); B.avisa(p.ativo ? 'Produto desativado. Ele saiu da loja.' : 'Produto ativado. Ele voltou para a loja.'); });

  let imagemNova = null;
  tela('painelProduto', '#/painel/produtos', id => {
    const novo = id === 'novo', p = novo ? { opcoes: [], colecoes: [], tipo: 'Tom', ativo: true, cat: B.le('categorias')[0].id } : B.produto(id);
    imagemNova = null;
    if (!p) return { titulo: 'Produto', html: B.vazio('Produto não encontrado', 'Volte para a lista de produtos.', '#/painel/produtos', 'Ver produtos') };
    return { titulo: novo ? 'Novo produto' : p.nome, html: '<a class="voltar" href="#/painel/produtos">' + icone('esq') + 'Produtos</a><h1>' + (novo ? 'Novo produto' : 'Editar produto') + '</h1><form class="editor" data-form="produto" data-id="' + (novo ? '' : esc(p.id)) + '" novalidate><div class="imagem"><img id="previa" src="' + esc(p.img || 'img/logo.png') + '" alt="Imagem do produto" width="1000" height="1000"><label class="botao secundario arquivo">Trocar imagem<input type="file" accept="image/*" data-muda="imagem"></label><small class="dica">Fotos quadradas ficam melhores.</small></div><div>' +
      B.campo({ nome: 'nome', rotulo: 'Nome', valor: p.nome, max: 80 }) + B.campo({ nome: 'cat', rotulo: 'Categoria', valor: p.cat, opcoes: B.le('categorias').map(c => [c.id, c.nome]) }) + B.campo({ nome: 'preco', rotulo: 'Preço em reais', valor: p.preco ? p.preco.toFixed(2).replace('.', ',') : '', modo: 'decimal', dica: 'Exemplo: 39,90. Pedidos antigos mantêm o preço da época.' }) + B.campo({ nome: 'precoDe', rotulo: 'Preço antigo, para promoção', opcional: true, valor: p.precoDe ? p.precoDe.toFixed(2).replace('.', ',') : '', modo: 'decimal', dica: 'Aparece riscado na loja. Use só um preço que você cobrou de verdade.' }) + B.campo({ nome: 'desc', rotulo: 'Descrição', valor: p.desc, linhas: 4 }) + B.campo({ nome: 'uso', rotulo: 'Como usar', valor: p.uso, linhas: 2, opcional: true }) +
      '<div class="grade-campos">' + B.campo({ nome: 'tipo', rotulo: 'A cliente escolhe', valor: p.tipo, opcoes: [['Tom', 'Tom'], ['Volume', 'Volume'], ['Tamanho', 'Tamanho']], classe: 'c2' }) + B.campo({ nome: 'opcoes', rotulo: 'Opções', valor: p.opcoes.join(', '), dica: 'Separe com vírgula. Exemplo: Rosa, Nude', classe: 'c4' }) + '</div>' + (novo ? B.campo({ nome: 'estoque', rotulo: 'Quantidade inicial', valor: '0', modo: 'numeric' }) : '<p class="dica">Estoque: ' + p.estoque + ' un. <a href="#/painel/estoque?p=' + esc(p.id) + '">Mudar estoque</a></p>') +
      '<fieldset><legend>Coleções da página inicial</legend>' + Object.keys(B.COLECOES).map(c => B.marca('col-' + c, B.COLECOES[c], (p.colecoes || []).includes(c))).join('') + '</fieldset><fieldset><legend>Na loja</legend>' + B.marca('ativo', 'Mostrar este produto na loja', p.ativo) + '</fieldset><div class="acoes"><button class="botao">Salvar produto</button><a class="botao secundario" href="#/painel/produtos">Voltar</a></div></div></form>' };
  });
  B.mudancas.imagem = el => {
    const a = el.files[0]; if (!a) return;
    if (!a.type.startsWith('image/')) return B.avisa('Escolha um arquivo de imagem.', true);
    const url = URL.createObjectURL(a), im = new Image();
    im.onload = () => {
      const t = Math.min(1, 700 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = im.width * t; c.height = im.height * t;
      const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url); imagemNova = c.toDataURL('image/jpeg', .8);
      const pr = document.getElementById('previa'); if (pr) pr.src = imagemNova; B.avisa('Imagem pronta. Salve o produto para aplicar.');
    };
    im.onerror = () => { URL.revokeObjectURL(url); B.avisa('Não conseguimos abrir esta imagem. Tente uma foto JPG ou PNG.', true); };
    im.src = url;
  };
  formulario('produto', f => {
    const d = B.valores(f), preco = B.numero(d.preco), precoDe = d.precoDe ? B.numero(d.precoDe) : null, ops = Array.from(new Set((d.opcoes || '').split(',').map(x => x.trim()).filter(Boolean))), id = f.dataset.id;
    if (!B.mostraErros(f, { nome: B.valida.vazio(d.nome, 'Dê um nome ao produto.'), preco: preco > 0 ? '' : 'Escreva um preço maior que zero. Exemplo: 39,90', precoDe: precoDe === null || precoDe > preco ? '' : 'O preço antigo precisa ser maior que o preço atual.', desc: B.valida.vazio(d.desc, 'Escreva uma descrição curta.'), opcoes: ops.length ? '' : 'Escreva pelo menos uma opção. Exemplo: Único', estoque: id || /^\d{1,5}$/.test(d.estoque) ? '' : 'Use um número inteiro.' })) return;
    const o = { nome: d.nome, cat: d.cat, preco, precoDe, desc: d.desc, uso: d.uso, tipo: d.tipo, opcoes: ops, ativo: !!d.ativo, colecoes: Object.keys(B.COLECOES).filter(c => d['col-' + c]) };
    if (imagemNova) o.img = imagemNova;
    if (id) o.id = id; else { o.estoque = Number(d.estoque); o.img = o.img || 'img/logo.png'; }
    B.salvaProduto(o); B.vai('#/painel/produtos'); B.avisa('Produto salvo. A loja já foi atualizada.');
  });

  /* ---------- categorias ---------- */
  tela('painelCategorias', '#/painel/categorias', (_, q) => ({ titulo: 'Categorias', html: '<h1>Categorias</h1><p>Cada categoria é uma prateleira da página inicial. Ao desativar, os produtos dela somem da loja.</p><ul class="categorias">' + B.le('categorias').map(c => '<li>' + (q.editar === c.id
    ? '<form class="linha-form" data-form="categoria" data-id="' + esc(c.id) + '" novalidate>' + B.campo({ nome: 'nome', rotulo: 'Nome da categoria', valor: c.nome, max: 40 }) + '<button class="botao">Salvar</button><a class="botao secundario" href="#/painel/categorias">Voltar</a></form>'
    : '<span><strong>' + esc(c.nome) + '</strong><small>' + B.plural(B.le('produtos').filter(p => p.cat === c.id).length, 'produto', 'produtos') + '</small></span>' + (c.ativa ? B.selo('Aparece', 'pago') : B.selo('Escondida', 'cancelado')) + '<div class="acoes-linha"><a class="botao secundario pequeno" href="#/painel/categorias?editar=' + esc(c.id) + '" aria-label="Editar ' + esc(c.nome) + '">Editar</a><button type="button" class="link" data-acao="ligaCategoria" data-id="' + esc(c.id) + '" aria-label="' + (c.ativa ? 'Desativar ' : 'Ativar ') + esc(c.nome) + '">' + (c.ativa ? 'Desativar' : 'Ativar') + '</button></div>') + '</li>').join('') + '</ul><section class="bloco"><h2>Nova categoria</h2><form class="linha-form" data-form="categoria" novalidate>' + B.campo({ nome: 'nome', rotulo: 'Nome da categoria', max: 40 }) + '<button class="botao">Criar categoria</button></form></section>' }));
  formulario('categoria', f => { const d = B.valores(f); if (!B.mostraErros(f, { nome: B.valida.vazio(d.nome, 'Dê um nome à categoria.') })) return; try { B.salvaCategoria(Object.assign({ nome: d.nome }, f.dataset.id ? { id: f.dataset.id } : {})); } catch (e) { return void B.mostraErros(f, { nome: e.message }); } if (f.dataset.id) B.vai('#/painel/categorias'); else { f.reset(); B.desenha(); } B.avisa('Categoria salva.'); });
  acao('ligaCategoria', el => { const c = B.categoria(el.dataset.id); B.salvaCategoria({ id: c.id, nome: c.nome, ativa: !c.ativa }); B.desenha(); B.avisa(c.ativa ? 'Categoria escondida da loja.' : 'Categoria de volta na loja.'); });

  /* ---------- estoque ---------- */
  tela('painelEstoque', '#/painel/estoque', (_, q) => {
    const sel = B.produto(q.p), l = B.le('produtos').slice().sort((a, b) => B.disponivel(a) - B.disponivel(b)), m = B.le('movimentos').filter(x => !sel || x.pid === sel.id).slice(0, 40);
    const sinal = { entrada: '+', devolvido: '+', perda: '−', loja: '−', site: '−' };
    return { titulo: 'Estoque', html: '<h1>Estoque</h1><section class="bloco"><h2>Registrar movimento</h2><form data-form="estoque" novalidate><div class="grade-campos">' + B.campo({ nome: 'pid', rotulo: 'Produto', valor: q.p, opcoes: [['', 'Escolha o produto'], ...B.le('produtos').slice().sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR')).map(p => [p.id, p.nome + ' (' + B.disponivel(p) + ' un.)'])], classe: 'c6' }) + B.campo({ nome: 'tipo', rotulo: 'O que aconteceu?', valor: 'entrada', opcoes: ['entrada', 'loja', 'perda'].map(t => [t, B.MOVIMENTO[t]]), classe: 'c4' }) + B.campo({ nome: 'q', rotulo: 'Quantidade', modo: 'numeric', max: 5, classe: 'c2' }) + B.campo({ nome: 'obs', rotulo: 'Observação', opcional: true, max: 80, classe: 'c6' }) + '</div><button class="botao">Registrar</button></form></section>' +
      '<section class="bloco"><h2>Quanto tem de cada produto</h2>' + tabela(['Produto', 'Na loja', 'Reservado', 'Disponível', ''], (sel ? [sel] : l).map(p => [mini(p), p.estoque + ' un.', p.reservado + ' un.', '<strong class="' + (B.disponivel(p) <= BAIXO ? 'vermelho' : '') + '">' + (B.disponivel(p) ? B.disponivel(p) + ' un.' : 'Esgotado') + '</strong>', sel ? '<a class="link" href="#/painel/estoque">Ver todos</a>' : '<a class="link" href="#/painel/estoque?p=' + esc(p.id) + '" aria-label="Ver ' + esc(p.nome) + '">Ver histórico</a>'])) + '</section>' +
      '<section class="bloco"><h2>Histórico' + (sel ? ' de ' + esc(sel.nome) : '') + '</h2>' + (m.length ? tabela(['Quando', 'Produto', 'O que aconteceu', 'Quantidade', 'Ficou com'], m.map(x => [B.dataHora(x.data), esc(x.nome), esc(B.MOVIMENTO[x.tipo]) + (x.obs ? '<small>' + esc(x.obs) + '</small>' : ''), (sinal[x.tipo] || '') + x.q, x.saldo + ' un.'])) : '<p>Nenhum movimento ainda.</p>') + '</section>' };
  });
  formulario('estoque', f => { const d = B.valores(f), n = /^\d+$/.test(d.q) ? Number(d.q) : 0; if (!B.mostraErros(f, { pid: B.valida.vazio(d.pid, 'Escolha o produto.'), q: n > 0 ? '' : 'Use um número inteiro, a partir de 1.' })) return; try { B.movimenta(d.pid, d.tipo, n, d.obs); } catch (e) { return void B.mostraErros(f, { q: e.message }); } B.desenha(); B.avisa('Estoque atualizado.'); });

  /* ---------- preços e ofertas ---------- */
  tela('painelOfertas', '#/painel/ofertas', () => { const l = B.le('loja'), v = n => n.toFixed(2).replace('.', ','), promo = B.le('produtos').filter(B.emPromocao);
    return { titulo: 'Preços e ofertas', html: '<h1>Preços e ofertas</h1><section class="bloco"><h2>Pagamento e entrega</h2><form class="form-loja" data-form="ofertas" novalidate><div class="grade-campos">' + B.campo({ nome: 'descontoPix', rotulo: 'Desconto no Pix (%)', valor: String(l.descontoPix).replace('.', ','), modo: 'decimal', dica: 'Use 0 para não dar desconto.', classe: 'c2' }) + B.campo({ nome: 'parcelasMax', rotulo: 'Máximo de parcelas', valor: l.parcelasMax, opcoes: Array.from({ length: 12 }, (_, i) => [i + 1, (i + 1) + 'x']), dica: 'Sem juros para a cliente.', classe: 'c2' }) + B.campo({ nome: 'parcelaMinima', rotulo: 'Menor parcela (R$)', valor: v(l.parcelaMinima), modo: 'decimal', classe: 'c2' }) + B.campo({ nome: 'freteEconomico', rotulo: 'Frete econômico (R$)', valor: v(l.freteEconomico), modo: 'decimal', dica: 'Valor para São Paulo. Outros estados pagam um pouco mais.', classe: 'c2' }) + B.campo({ nome: 'freteExpresso', rotulo: 'Frete expresso (R$)', valor: v(l.freteExpresso), modo: 'decimal', classe: 'c2' }) + B.campo({ nome: 'freteGratisAcima', rotulo: 'Frete grátis a partir de (R$)', valor: v(l.freteGratisAcima), modo: 'decimal', dica: 'Vale para a econômica. Use 0 para desligar.', classe: 'c2' }) + '</div><button class="botao">Salvar</button></form></section>' +
      '<section class="bloco"><h2>Cupons</h2>' + (B.le('cupons').length ? tabela(['Código', 'Desconto', 'Situação', ''], B.le('cupons').map(c => ['<strong>' + esc(c.codigo) + '</strong>', c.pct + '%', c.ativo ? B.selo('Valendo', 'pago') : B.selo('Desligado', 'cancelado'), '<button type="button" class="link" data-acao="ligaCupom" data-id="' + esc(c.codigo) + '" aria-label="' + (c.ativo ? 'Desligar ' : 'Ligar ') + esc(c.codigo) + '">' + (c.ativo ? 'Desligar' : 'Ligar') + '</button>'])) : '') + '<form class="linha-form novo-cupom" data-form="cupomNovo" novalidate>' + B.campo({ nome: 'codigo', rotulo: 'Novo código', max: 20, extra: 'autocapitalize="characters" spellcheck="false" autocomplete="off"' }) + B.campo({ nome: 'pct', rotulo: 'Desconto (%)', modo: 'numeric', max: 2 }) + '<button class="botao">Criar cupom</button></form></section>' +
      '<section class="bloco"><h2>Produtos em promoção</h2><p class="dica">Para pôr um produto aqui, edite e preencha o preço antigo.</p>' + (promo.length ? '<ul class="linhas">' + promo.map(p => '<li><a href="#/painel/produtos/' + esc(p.id) + '">' + mini(p, 'De ' + reais(p.precoDe) + ' por ' + reais(p.preco)) + '<b>' + B.menos(p) + '</b></a></li>').join('') + '</ul>' : '<p>Nenhum produto em promoção.</p>') + '</section>' }; });
  formulario('ofertas', f => {
    const d = B.valores(f), n = {}; ['descontoPix', 'parcelaMinima', 'freteEconomico', 'freteExpresso', 'freteGratisAcima'].forEach(k => { n[k] = B.numero(d[k]); });
    const val = k => isNaN(n[k]) ? 'Escreva um valor. Exemplo: 14,90' : '';
    if (!B.mostraErros(f, { descontoPix: n.descontoPix <= 50 ? '' : 'Use um número de 0 a 50.', parcelaMinima: n.parcelaMinima > 0 ? '' : 'Use um valor maior que zero.', freteEconomico: val('freteEconomico'), freteExpresso: val('freteExpresso'), freteGratisAcima: val('freteGratisAcima') })) return;
    B.grava('loja', Object.assign({}, B.le('loja'), n, { parcelasMax: Number(d.parcelasMax) })); B.desenha(); B.avisa('Preços e entrega atualizados na loja.');
  });
  formulario('cupomNovo', f => {
    const d = B.valores(f), codigo = d.codigo.toUpperCase(), pct = /^\d+$/.test(d.pct) ? Number(d.pct) : 0;
    if (!B.mostraErros(f, { codigo: /^[A-Z0-9]{3,20}$/.test(codigo) ? '' : 'Use de 3 a 20 letras e números, sem espaço.', pct: pct >= 1 && pct <= 90 ? '' : 'Use um número de 1 a 90.' })) return;
    try { B.salvaCupom({ codigo, pct }); } catch (e) { return void B.mostraErros(f, { codigo: e.message }); }
    B.desenha(); B.avisa('Cupom criado.');
  });
  acao('ligaCupom', el => { const c = B.le('cupons').find(x => x.codigo === el.dataset.id); B.salvaCupom({ codigo: c.codigo, ativo: !c.ativo }); B.desenha(); B.avisa(c.ativo ? 'Cupom desligado.' : 'Cupom ligado.'); });

  /* ---------- clientes e loja ---------- */
  tela('painelClientes', '#/painel/clientes', () => { const l = B.clientes(); return { titulo: 'Clientes', html: '<h1>Clientes</h1>' + tabela(['Nome', 'Contato', 'Conta', 'Pedidos', 'Total pago', 'Última compra'], l.map(c => ['<strong>' + esc(c.nome) + '</strong>', '<span class="quebra">' + esc(c.email) + '</span><small>' + esc(c.telefone) + '</small>', c.conta ? 'Tem conta' : 'Comprou sem conta', c.pedidos, reais(c.total), c.ultimo ? B.data(c.ultimo) : 'Ainda não comprou'])) }; });
  tela('painelLoja', '#/painel/loja', () => { const l = B.le('loja'); return { titulo: 'Dados da loja', html: '<h1>Dados da loja</h1><p>O que você mudar aqui aparece na loja na mesma hora.</p><form class="form-loja" data-form="loja" novalidate><div class="grade-campos">' + B.campo({ nome: 'nome', rotulo: 'Nome da loja', valor: l.nome, classe: 'c3', max: 24 }) + B.campo({ nome: 'instagram', rotulo: 'Instagram', valor: l.instagram, dica: 'Sem o @', classe: 'c3' }) + B.campo({ nome: 'aviso', rotulo: 'Recado no topo do site', valor: l.aviso, classe: 'c6', max: 70 }) + B.campo({ nome: 'telefone', rotulo: 'Telefone e WhatsApp', valor: l.telefone, tipo: 'tel', mascara: 'telefone', classe: 'c3' }) + B.campo({ nome: 'email', rotulo: 'E-mail', valor: l.email, tipo: 'email', classe: 'c3' }) + B.campo({ nome: 'endereco', rotulo: 'Endereço', valor: l.endereco, classe: 'c3' }) + B.campo({ nome: 'cidade', rotulo: 'Cidade', valor: l.cidade, classe: 'c3' }) + B.campo({ nome: 'horario', rotulo: 'Horário', valor: l.horario, classe: 'c6' }) + B.campo({ nome: 'razaoSocial', rotulo: 'Razão social', valor: l.razaoSocial, classe: 'c3' }) + B.campo({ nome: 'cnpj', rotulo: 'CNPJ', valor: l.cnpj, modo: 'numeric', max: 18, classe: 'c3' }) + '</div><button class="botao">Salvar dados</button></form>' }; });
  formulario('loja', f => {
    const d = B.valores(f), v = (k, m) => B.valida.vazio(d[k], m);
    if (!B.mostraErros(f, { nome: v('nome', 'Informe o nome da loja.'), instagram: v('instagram', 'Informe o Instagram.'), telefone: B.valida.telefone(d.telefone), email: B.valida.email(d.email), endereco: v('endereco', 'Informe o endereço.'), cidade: v('cidade', 'Informe a cidade.'), horario: v('horario', 'Informe o horário.'), razaoSocial: v('razaoSocial', 'Informe a razão social.'), cnpj: /^\d{14}$/.test(d.cnpj.replace(/\D/g, '')) ? '' : 'O CNPJ tem 14 números.' })) return;
    B.grava('loja', Object.assign({}, B.le('loja'), d, { instagram: d.instagram.replace(/^@/, '') })); B.desenha(); B.avisa('Dados da loja salvos.');
  });
})();
