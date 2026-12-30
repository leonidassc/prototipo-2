/* Peças de tela reutilizadas: textos, ícones, campos, avisos e diálogos. */
(function () {
  B.telas = {}; B.acoes = {}; B.formularios = {}; B.mudancas = {};

  B.esc = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const esc = B.esc;
  B.reais = v => Number(v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }).replace(/\s/g, '\u00a0');
  B.data = d => new Date(d).toLocaleDateString('pt-BR');
  B.dataHora = d => new Date(d).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(',', ' às');
  B.plural = (n, um, varios) => n + ' ' + (n === 1 ? um : varios);

  const I = {
    busca: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
    coracao: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0 1 12 7.4a4.2 4.2 0 0 1 7.5 2.4C19.500 15.400 12 20 12 20Z"/>',
    pessoa: '<circle cx="12" cy="8" r="3.8"/><path d="M4.500 20c.8-4 3.800-6 7.500-6s6.700 2 7.500 6"/>',
    sacola: '<path d="M5.500 8.500h13l1 11.500h-15z"/><path d="M8.800 8.500V7a3.200 3.200 0 0 1 6.400 0v1.500"/>',
    menu: '<path d="M4 7.500h16M4 12h16M4 16.500h16"/>',
    fechar: '<path d="m6 6 12 12M18 6 6 18"/>',
    esq: '<path d="m14.500 5.500-6.500 6.500 6.500 6.500"/>',
    dir: '<path d="m9.500 5.500 6.500 6.500-6.500 6.500"/>',
    certo: '<path d="m5 12.500 4.500 4.500L19 7.500"/>',
    alerta: '<path d="M12 4 2.800 19.500h18.400z"/><path d="M12 10v4.500M12 17v.2"/>',
    casa: '<path d="m4 11 8-6.500 8 6.500v9H4z"/><path d="M10 20v-5.500h4V20"/>',
    lista: '<path d="M6 3.500h12v17l-3-2-3 2-3-2-3 2z"/><path d="M9 8.500h6M9 12.500h6"/>',
    etiqueta: '<path d="M4 4h8l8 8-8 8-8-8z"/><circle cx="8.500" cy="8.500" r="1.200"/>',
    pastas: '<path d="M4 6.500h6l1.500 2H20V19H4z"/>',
    caixa: '<path d="M4 8 12 4l8 4v8.500L12 20.500 4 16.500z"/><path d="m4 8 8 4 8-4M12 12v8.500"/>',
    gente: '<circle cx="9" cy="8.500" r="3.200"/><path d="M3 19.500c.5-3.500 3-5 6-5s5.500 1.500 6 5M15.500 5.600a3.200 3.200 0 0 1 0 5.800M17.500 14.800c2 .7 3.200 2.200 3.500 4.700"/>',
    vitrine: '<path d="M4 9.500 5.500 4h13L20 9.500M5 11v9h14v-9"/><path d="M4 9.500c0 2 4 2 4 0 0 2 4 2 4 0 0 2 4 2 4 0 0 2 4 2 4 0"/>',
    sair: '<path d="M10 4H5v16h5M14.500 8l4 4-4 4M18.500 12H9.500"/>',
    conversa: '<path d="M4 20l1.300-4A8 8 0 1 1 8.300 19z"/><path d="M8.500 10.500h7M8.500 13.500h4.500"/>',
    oferta: '<path d="m7 17 10-10"/><circle cx="8" cy="8" r="2.300"/><circle cx="16" cy="16" r="2.300"/>',
    lugar: '<path d="M12 21s-6.500-6-6.500-11a6.500 6.500 0 0 1 13 0c0 5-6.500 11-6.500 11Z"/><circle cx="12" cy="10" r="2.300"/>'
  };
  B.icone = n => '<svg class="icone" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + I[n] + '</svg>';

  B.foto = (p, extra) => '<img src="' + esc((p && p.img) || 'img/logo.png') + '" alt="' + esc(p ? p.nome : 'Produto que saiu da loja') + '" width="1000" height="1000" ' + (extra || 'loading="lazy"') + '>';

  /* Campo de formulário com rótulo, dica e espaço para erro */
  let n = 0;
  B.campo = o => {
    const id = 'c-' + o.nome + '-' + (++n), desc = id + '-e' + (o.dica ? ' ' + id + '-d' : '');
    const at = ' id="' + id + '" name="' + o.nome + '" aria-describedby="' + desc + '"' + (o.auto ? ' autocomplete="' + o.auto + '"' : '') + (o.modo ? ' inputmode="' + o.modo + '"' : '') + (o.mascara ? ' data-mascara="' + o.mascara + '"' : '') + (o.max ? ' maxlength="' + o.max + '"' : '') + (o.extra ? ' ' + o.extra : '');
    const ctl = o.opcoes ? '<select' + at + '>' + o.opcoes.map(([v, t]) => '<option value="' + esc(v) + '"' + (String(v) === String(o.valor) ? ' selected' : '') + '>' + esc(t) + '</option>').join('') + '</select>'
      : o.linhas ? '<textarea rows="' + o.linhas + '"' + at + '>' + esc(o.valor) + '</textarea>'
        : '<input type="' + (o.tipo || 'text') + '" value="' + esc(o.valor) + '"' + at + '>';
    return '<div class="campo ' + (o.classe || '') + '"><label for="' + id + '">' + o.rotulo + (o.opcional ? ' <small>(opcional)</small>' : '') + '</label>' + ctl +
      (o.dica ? '<small class="dica" id="' + id + '-d">' + o.dica + '</small>' : '') + '<span class="erro" id="' + id + '-e"></span></div>';
  };
  B.marca = (nome, rotulo, marcado, valor) => '<label class="marca"><input type="checkbox" name="' + nome + '" value="' + esc(valor || '1') + '"' + (marcado ? ' checked' : '') + '><span>' + esc(rotulo) + '</span></label>';

  B.valores = f => { const o = {}; new FormData(f).forEach((v, k) => { if (typeof v === 'string') o[k] = v.trim(); }); return o; };
  // Mostra os erros junto de cada campo e leva o foco ao primeiro. Devolve true se estiver tudo certo.
  B.mostraErros = (f, erros) => {
    let primeiro;
    f.querySelectorAll('.campo').forEach(c => {
      const el = c.querySelector('input,select,textarea'), msg = erros[el.name] || '';
      c.querySelector('.erro').textContent = msg;
      if (msg) { el.setAttribute('aria-invalid', 'true'); primeiro = primeiro || el; } else el.removeAttribute('aria-invalid');
    });
    if (primeiro) { primeiro.focus(); primeiro.scrollIntoView({ block: 'center' }); }
    return !Object.values(erros).some(Boolean);
  };
  B.valida = {
    nome: v => (v || '').length < 3 ? 'Escreva o nome completo.' : '',
    email: v => !v ? 'Informe o e-mail.' : /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Confira o e-mail. Exemplo: nome@email.com',
    telefone: v => /^\d{10,11}$/.test((v || '').replace(/\D/g, '')) ? '' : 'Informe o telefone com DDD.',
    senha: v => (v || '').length < 6 ? 'Use pelo menos 6 caracteres.' : '',
    cep: v => /^\d{8}$/.test((v || '').replace(/\D/g, '')) ? '' : 'O CEP tem 8 números.',
    vazio: (v, msg) => v ? '' : msg
  };
  B.validaEndereco = d => ({
    cep: B.valida.cep(d.cep), rua: B.valida.vazio(d.rua, 'Informe a rua.'), numero: B.valida.vazio(d.numero, 'Informe o número. Se não tiver, escreva S/N.'),
    bairro: B.valida.vazio(d.bairro, 'Informe o bairro.'), cidade: B.valida.vazio(d.cidade, 'Informe a cidade.'), uf: B.valida.vazio(d.uf, 'Escolha o estado.')
  });
  const UFS = 'AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO'.split(' ');
  B.camposEndereco = (e, semCep) => { e = e || {}; return '<div class="grade-campos">' +
    (semCep ? '' : B.campo({ nome: 'cep', rotulo: 'CEP', valor: e.cep, modo: 'numeric', mascara: 'cep', auto: 'postal-code', classe: 'c2' })) +
    B.campo({ nome: 'rua', rotulo: 'Rua', valor: e.rua, auto: 'address-line1', classe: semCep ? 'c6' : 'c4' }) +
    B.campo({ nome: 'numero', rotulo: 'Número', valor: e.numero, classe: 'c2', max: 10 }) +
    B.campo({ nome: 'complemento', rotulo: 'Complemento', opcional: true, valor: e.complemento, classe: 'c4', auto: 'address-line2' }) +
    B.campo({ nome: 'bairro', rotulo: 'Bairro', valor: e.bairro, classe: 'c6' }) +
    B.campo({ nome: 'cidade', rotulo: 'Cidade', valor: e.cidade, auto: 'address-level2', classe: 'c4' }) +
    B.campo({ nome: 'uf', rotulo: 'Estado', valor: e.uf || 'SP', opcoes: UFS.map(u => [u, u]), auto: 'address-level1', classe: 'c2' }) + '</div>'; };
  B.enderecoDe = d => ({ cep: d.cep, rua: d.rua, numero: d.numero, complemento: d.complemento || '', bairro: d.bairro, cidade: d.cidade, uf: d.uf });
  B.textoEndereco = e => esc(e.rua + ', ' + e.numero + (e.complemento ? ', ' + e.complemento : '')) + '<br>' + esc(e.bairro + ', ' + e.cidade + ', ' + e.uf) + '<br>CEP ' + esc(e.cep);

  B.mascaras = {
    cep: v => v.replace(/\D/g, '').slice(0, 8).replace(/^(\d{5})(\d)/, '$1-$2'),
    telefone: v => { v = v.replace(/\D/g, '').slice(0, 11); return v.length < 3 ? v : '(' + v.slice(0, 2) + ') ' + (v.length < 7 ? v.slice(2) : v.slice(2, v.length - 4) + '-' + v.slice(-4)); }
  };
  // "1.234,50" ou "1234.5" vira 1234.5; texto inválido vira NaN
  B.numero = t => { t = String(t).replace(/[R$\s]/g, ''); if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.'); return /^\d+(\.\d{1,2})?$/.test(t) ? Number(t) : NaN; };

  B.avisa = (texto, erro) => {
    const c = document.getElementById('avisos'), d = document.createElement('div');
    d.className = 'aviso-flutuante' + (erro ? ' com-erro' : '');
    d.innerHTML = B.icone(erro ? 'alerta' : 'certo') + '<span>' + esc(texto) + '</span>';
    c.replaceChildren(d);
    clearTimeout(B.avisa.t); B.avisa.t = setTimeout(() => d.remove(), erro ? 7000 : 4000);
  };

  // Pergunta antes de algo importante. Resolve com false ou com os valores do formulário.
  B.pergunta = o => new Promise(res => {
    const d = document.getElementById('dialogo');
    d.innerHTML = '<form method="dialog"><h2 id="dialogo-titulo">' + esc(o.titulo) + '</h2><p>' + esc(o.texto) + '</p>' + (o.extra || '') +
      '<div class="acoes"><button class="botao secundario" value="nao" type="submit">' + esc(o.nao || 'Voltar') + '</button><button class="botao ' + (o.perigo ? 'perigo' : 'escuro') + '" value="sim" type="submit">' + esc(o.sim) + '</button></div></form>';
    d.onclose = () => { d.onclose = null; res(d.returnValue === 'sim' ? B.valores(d.querySelector('form')) : false); };
    d.returnValue = 'nao'; d.showModal();
  });

  B.selo = (texto, tipo) => '<span class="selo s-' + tipo + '">' + esc(texto) + '</span>';
  B.seloStatus = p => B.selo(B.nomeStatus(p), p.status);
  B.seloPagamento = p => B.selo(B.PAGAMENTO[p.pagamento.status], 'pg-' + p.pagamento.status);
  B.seloEnvio = p => B.selo(p.entrega.id === 'retirada' && p.envio === 'pronto' ? 'Esperando retirada' : p.entrega.id === 'retirada' && p.envio === 'entregue' ? 'Retirado' : B.ENVIO[p.envio], 'env-' + p.envio);

  B.linhaDoTempo = p => {
    const feito = {}; p.historico.forEach(h => { feito[h.status] = h.data; });
    const passos = p.status === 'cancelado' ? p.historico.map(h => h.status) : B.fluxo(p);
    return '<ol class="linha-tempo">' + passos.map(s => {
      const nome = B.nomeStatus(Object.assign({}, p, { status: s }));
      return '<li class="' + (feito[s] ? 'feito' : '') + (s === p.status ? ' atual' : '') + (s === 'cancelado' ? ' cancelado' : '') + '"' + (s === p.status ? ' aria-current="step"' : '') + '><strong>' + nome + '</strong><span>' + (feito[s] ? B.dataHora(feito[s]) : 'Ainda não') + '</span></li>';
    }).join('') + '</ol>';
  };
  B.itensPedido = p => '<ul class="itens-pedido">' + p.itens.map(i => '<li>' + B.foto(B.produto(i.pid)) + '<div><strong>' + esc(i.nome) + '</strong><span>' + esc(i.tipo + ': ' + i.opcao) + '</span><span>' + i.q + ' × ' + B.reais(i.preco) + '</span></div><b>' + B.reais(i.preco * i.q) + '</b></li>').join('') + '</ul>';
  B.totais = o => { const l = (n, v, c) => '<div' + (c ? ' class="' + c + '"' : '') + '><dt>' + esc(n) + '</dt><dd>' + v + '</dd></div>';
    return '<dl class="totais">' + l('Produtos', B.reais(o.subtotal)) + (o.descontoCupom ? l('Cupom ' + o.cupom, '− ' + B.reais(o.descontoCupom), 'desconto') : '') + (o.descontoPix ? l('Desconto no Pix', '− ' + B.reais(o.descontoPix), 'desconto') : '') + (o.entrega ? l(o.entrega.nome, o.entrega.preco ? B.reais(o.entrega.preco) : 'Grátis') : '') + l(o.entrega ? 'Total' : 'Total sem a entrega', B.reais(o.total), 'total') + '</dl>'; };
  B.pagoCom = p => B.METODO[p.pagamento.metodo] + (p.pagamento.parcelas > 1 ? ' em ' + p.pagamento.parcelas + 'x' : '');
  // Preço com promoção, Pix e parcelas. "completo" é para a página do produto.
  B.preco = (p, completo) => { const l = B.le('loja'), n = B.parcelas(p.preco);
    return '<span class="valores">' + (B.emPromocao(p) ? '<span class="de"><span class="oculto">Preço antigo: </span><s>' + B.reais(p.precoDe) + '</s></span> ' : '') + '<strong>' + B.reais(p.preco) + '</strong>' + (completo && B.emPromocao(p) ? ' <span class="menos">' + B.menos(p) + '</span>' : '') + (l.descontoPix ? '<span class="pix">' + B.reais(B.precoPix(p.preco)) + ' no Pix' + (completo ? ' (' + String(l.descontoPix).replace('.', ',') + '% de desconto)' : '') + '</span>' : '') + (completo && n > 1 ? '<span class="vezes">ou ' + n + 'x de ' + B.reais(p.preco / n) + ' sem juros no cartão</span>' : '') + '</span>'; };
  B.menos = p => '−' + Math.round((1 - p.preco / p.precoDe) * 100) + '%';
  B.botaoZap = (texto, rotulo) => '<button type="button" class="botao secundario zap" data-acao="whatsapp" data-v="' + esc(texto) + '">' + B.icone('conversa') + rotulo + '</button>';
  B.rastreio = p => p.rastreio && p.entrega.id !== 'retirada' ? '<div class="rastreio"><span>Código de rastreio</span><strong>' + esc(p.rastreio) + '</strong><button class="botao secundario pequeno" type="button" data-acao="copiar" data-v="' + esc(p.rastreio) + '">Copiar</button></div>' : '';
  B.vazio = (titulo, texto, href, botao) => '<div class="vazio"><h2>' + titulo + '</h2><p>' + texto + '</p>' + (href ? '<a class="botao" href="' + href + '">' + botao + '</a>' : '') + '</div>';
})();
