/* Regras da loja: armazenamento, estoque, pedidos e login. Nenhuma tela mexe no localStorage direto. */
window.B = window.B || {};
(function () {
  const PREFIXO = 'boutique:';
  const VERSAO = 2;
  let memoria = {};

  /* ---------- utilidades ---------- */
  B.soma = l => Math.round(l.reduce((a, b) => a + b, 0) * 100) / 100;
  B.dia = d => { d = new Date(d); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const sorteio = (n, letras) => Array.from(crypto.getRandomValues(new Uint8Array(n)), x => letras[x % letras.length]).join('');
  B.novoId = p => p + '-' + sorteio(8, 'abcdefghijkmnpqrstuvwxyz23456789');

  /* ---------- armazenamento ---------- */
  B.le = chave => {
    if (!(chave in memoria)) {
      try { memoria[chave] = JSON.parse(localStorage.getItem(PREFIXO + chave)); } catch (e) { memoria[chave] = null; }
    }
    return memoria[chave];
  };
  B.grava = (chave, valor) => {
    try {
      localStorage.setItem(PREFIXO + chave, JSON.stringify(valor));
      memoria[chave] = valor;
    } catch (e) {
      delete memoria[chave];
      throw new Error('O navegador não conseguiu guardar os dados. Tente uma imagem menor ou reinicie a demonstração.');
    }
  };
  B.esqueceMemoria = () => { memoria = {}; };
  B.reinicia = () => {
    Object.keys(localStorage).filter(k => k.startsWith(PREFIXO)).forEach(k => localStorage.removeItem(k));
    memoria = {};
    const d = B.dadosIniciais();
    Object.keys(d).forEach(k => B.grava(k, d[k]));
    B.grava('versao', VERSAO);
  };
  B.prepara = () => {
    if (B.le('versao') === VERSAO && B.le('produtos')) return;
    if (B.le('versao') !== 1 || !B.le('produtos')) return B.reinicia();
    // Quem já usava a versão 1 mantém pedidos e contas e ganha só os campos novos
    const d = B.dadosIniciais();
    B.grava('loja', Object.assign({}, d.loja, B.le('loja')));
    B.grava('produtos', B.le('produtos').map(p => { const o = d.produtos.find(x => x.id === p.id); return o && o.precoDe && o.preco === p.preco ? Object.assign({}, p, { precoDe: o.precoDe }) : p; }));
    ['cupons', 'cupom', 'cep'].forEach(k => B.grava(k, d[k]));
    B.grava('versao', VERSAO);
  };

  /* ---------- senha: SHA-256 com sal, repetido. Funciona também abrindo o arquivo direto ---------- */
  const K = [], H0 = [];
  (function () {
    let n = 2;
    const frac = x => ((x - Math.floor(x)) * 4294967296) | 0;
    while (K.length < 64) {
      let primo = true;
      for (let i = 2; i * i <= n; i++) if (n % i === 0) { primo = false; break; }
      if (primo) { if (H0.length < 8) H0.push(frac(Math.sqrt(n))); K.push(frac(Math.cbrt(n))); }
      n++;
    }
  })();
  B.sha256 = texto => {
    const b = new TextEncoder().encode(texto), tam = ((b.length + 8 >> 6) + 1) * 16, m = new Int32Array(tam);
    b.forEach((x, i) => { m[i >> 2] |= x << (24 - i % 4 * 8); });
    m[b.length >> 2] |= 0x80 << (24 - b.length % 4 * 8);
    m[tam - 1] = b.length * 8;
    const h = H0.slice(), w = new Int32Array(64), r = (x, n) => x >>> n | x << 32 - n;
    for (let o = 0; o < tam; o += 16) {
      let [a, c, d, e, f, g, i, j] = h;
      for (let t = 0; t < 64; t++) {
        if (t < 16) w[t] = m[o + t];
        else {
          const x = w[t - 15], y = w[t - 2];
          w[t] = w[t - 16] + (r(x, 7) ^ r(x, 18) ^ x >>> 3) + w[t - 7] + (r(y, 17) ^ r(y, 19) ^ y >>> 10) | 0;
        }
        const t1 = j + (r(f, 6) ^ r(f, 11) ^ r(f, 25)) + (f & g ^ ~f & i) + K[t] + w[t] | 0;
        const t2 = (r(a, 2) ^ r(a, 13) ^ r(a, 22)) + (a & c ^ a & d ^ c & d) | 0;
        j = i; i = g; g = f; f = e + t1 | 0; e = d; d = c; c = a; a = t1 + t2 | 0;
      }
      [a, c, d, e, f, g, i, j].forEach((x, k) => { h[k] = h[k] + x | 0; });
    }
    return h.map(x => (x >>> 0).toString(16).padStart(8, '0')).join('');
  };
  const embaralha = (senha, sal) => { let h = sal + senha; for (let i = 0; i < 500; i++) h = B.sha256(sal + h); return h; };
  B.criaSenha = senha => { const sal = sorteio(16, '0123456789abcdef'); return { sal, senhaHash: embaralha(senha, sal) }; };
  B.confereSenha = (u, senha) => embaralha(senha, u.sal) === u.senhaHash;

  /* ---------- status ---------- */
  B.STATUS = {
    aguardando: 'Aguardando pagamento', pago: 'Pago', separando: 'Separando', pronto: 'Pronto para envio',
    enviado: 'Enviado', entregue: 'Entregue', cancelado: 'Cancelado'
  };
  B.PAGAMENTO = { pendente: 'Pendente', aprovado: 'Aprovado', recusado: 'Recusado', cancelado: 'Cancelado', reembolsado: 'Reembolsado' };
  B.ENVIO = { espera: 'Ainda não começou', preparando: 'Em preparação', pronto: 'Embalado', transito: 'A caminho', entregue: 'Entregue', cancelado: 'Cancelado' };
  B.ENVIO_POR_STATUS = { aguardando: 'espera', pago: 'espera', separando: 'preparando', pronto: 'pronto', enviado: 'transito', entregue: 'entregue', cancelado: 'cancelado' };
  B.METODO = { pix: 'Pix', cartao: 'Cartão' };
  B.nomeStatus = p => p.entrega.id === 'retirada' && p.status === 'pronto' ? 'Pronto para retirada'
    : p.entrega.id === 'retirada' && p.status === 'entregue' ? 'Retirado' : B.STATUS[p.status];
  B.fluxo = p => ['aguardando', 'pago', 'separando', 'pronto', 'enviado', 'entregue'].filter(s => !(s === 'enviado' && p.entrega.id === 'retirada'));

  /* ---------- catálogo ---------- */
  B.produto = id => B.le('produtos').find(p => p.id === id);
  B.categoria = id => B.le('categorias').find(c => c.id === id);
  B.disponivel = p => Math.max(0, p.estoque - p.reservado);
  B.visivel = p => !!p && p.ativo && !!(B.categoria(p.cat) || {}).ativa;
  B.vitrine = () => B.le('produtos').filter(B.visivel);
  const semAcento = t => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  B.semAcento = semAcento;
  B.salvaProduto = dados => {
    const l = B.le('produtos').map(p => Object.assign({}, p));
    const i = l.findIndex(p => p.id === dados.id);
    if (i >= 0) { l[i] = Object.assign(l[i], dados); B.grava('produtos', l); return l[i]; }
    const novo = Object.assign({ id: B.novoId('p'), reservado: 0, estoque: 0, ativo: true, colecoes: [] }, dados);
    const inicial = novo.estoque; novo.estoque = 0;
    B.grava('produtos', [novo, ...l]);
    if (inicial > 0) B.movimenta(novo.id, 'entrada', inicial, 'Estoque inicial');
    return novo;
  };
  B.salvaCategoria = dados => {
    const l = B.le('categorias').slice(), i = l.findIndex(c => c.id === dados.id);
    if (l.some(c => c.id !== dados.id && semAcento(c.nome) === semAcento(dados.nome || ''))) throw new Error('Já existe uma categoria com esse nome.');
    if (i >= 0) l[i] = Object.assign({}, l[i], dados); else l.push({ id: B.novoId('c'), nome: dados.nome, ativa: true });
    B.grava('categorias', l);
  };

  /* ---------- estoque ---------- */
  B.MOVIMENTO = {
    entrada: 'Chegou mercadoria', perda: 'Perda ou avaria', loja: 'Venda na loja física',
    reserva: 'Reservado para pedido', site: 'Venda no site', liberado: 'Reserva liberada', devolvido: 'Voltou ao estoque'
  };
  // efeito: quanto muda no estoque físico e quanto muda no reservado
  const EFEITO = { entrada: [1, 0], perda: [-1, 0], loja: [-1, 0], reserva: [0, 1], site: [-1, -1], liberado: [0, -1], devolvido: [1, 0] };
  function movimentaVarios(lista) {
    const produtos = B.le('produtos').map(p => Object.assign({}, p)), novos = [];
    lista.forEach(({ pid, tipo, q, obs }) => {
      const p = produtos.find(x => x.id === pid);
      if (!p) return;
      const [e, r] = EFEITO[tipo];
      if ((tipo === 'perda' || tipo === 'loja' || tipo === 'reserva') && q > p.estoque - p.reservado)
        throw new Error('Só há ' + B.disponivel(p) + ' un. disponíveis de ' + p.nome + '.');
      p.estoque += e * q; p.reservado += r * q;
      novos.unshift({ id: B.novoId('m'), data: Date.now(), pid, nome: p.nome, tipo, q, saldo: p.estoque, obs: obs || '', valor: tipo === 'loja' ? B.soma([p.preco * q]) : 0 });
    });
    B.grava('produtos', produtos);
    B.grava('movimentos', novos.concat(B.le('movimentos')).slice(0, 400));
  }
  B.movimenta = (pid, tipo, q, obs) => {
    if (!Number.isInteger(q) || q < 1) throw new Error('Informe uma quantidade inteira, a partir de 1.');
    movimentaVarios([{ pid, tipo, q, obs }]);
  };
  const movimentaPedido = (p, tipo) => movimentaVarios(p.itens.map(i => ({ pid: i.pid, tipo, q: i.q, obs: 'Pedido ' + p.id })));

  /* ---------- carrinho e favoritos ---------- */
  B.carrinho = () => B.le('carrinho').map(i => Object.assign({ produto: B.produto(i.pid) }, i)).filter(i => i.produto);
  const noCarrinho = (pid, menos) => B.le('carrinho').reduce((t, i) => t + (i.pid === pid && i !== menos ? i.q : 0), 0);
  B.poeNoCarrinho = (pid, opcao, q) => {
    const p = B.produto(pid);
    if (!B.visivel(p) || B.disponivel(p) < 1) throw new Error('Este produto está esgotado no momento.');
    if (noCarrinho(pid) + q > B.disponivel(p)) throw new Error('Temos só ' + B.disponivel(p) + ' un. disponíveis deste produto, contando o que já está na sua sacola.');
    const l = B.le('carrinho').map(i => Object.assign({}, i)), it = l.find(i => i.pid === pid && i.opcao === opcao);
    if (it) it.q += q; else l.push({ pid, opcao, q });
    B.grava('carrinho', l);
  };
  B.mudaCarrinho = (indice, q) => {
    const l = B.le('carrinho').map(i => Object.assign({}, i)), it = l[indice];
    if (!it) return;
    if (q < 1) l.splice(indice, 1);
    else {
      if (q > it.q) {
        const p = B.produto(it.pid), outros = l.reduce((t, i) => t + (i.pid === it.pid && i !== it ? i.q : 0), 0);
        if (outros + q > B.disponivel(p)) throw new Error('Temos só ' + B.disponivel(p) + ' un. disponíveis deste produto.');
      }
      it.q = q;
    }
    B.grava('carrinho', l);
  };
  // problemas que impedem fechar a compra
  B.problemasCarrinho = () => {
    const total = {};
    B.carrinho().forEach(i => { total[i.pid] = (total[i.pid] || 0) + i.q; });
    return Object.keys(total).map(pid => {
      const p = B.produto(pid), d = B.visivel(p) ? B.disponivel(p) : 0;
      return total[pid] > d ? p.nome + (d ? ': restam só ' + d + ' un.' : ': esgotou.') : null;
    }).filter(Boolean);
  };
  const donoFavoritos = () => (B.cliente() || { id: 'visitante' }).id;
  B.favoritos = () => (B.le('favoritos')[donoFavoritos()] || []);
  B.alternaFavorito = pid => {
    const f = Object.assign({}, B.le('favoritos')), k = donoFavoritos(), l = f[k] || [], tinha = l.includes(pid);
    f[k] = tinha ? l.filter(x => x !== pid) : [pid, ...l];
    B.grava('favoritos', f);
    return !tinha;
  };

  /* ---------- login ---------- */
  const emailLimpo = e => String(e).trim().toLowerCase();
  const usuarioDaSessao = (chave, perfil) => { const id = B.le(chave); return id ? B.le('usuarios').find(u => u.id === id && u.perfil === perfil) || null : null; };
  B.cliente = () => usuarioDaSessao('sessao', 'CLIENTE');
  B.dona = () => usuarioDaSessao('sessaoDona', 'ADMIN');
  B.entra = (email, senha, perfil) => {
    const u = B.le('usuarios').find(x => x.email === emailLimpo(email));
    if (!u) throw Object.assign(new Error('Não encontramos uma conta com este e-mail.'), { campo: 'email' });
    if (!B.confereSenha(u, senha)) throw Object.assign(new Error('Senha incorreta. Confira e tente de novo.'), { campo: 'senha' });
    if (u.perfil !== perfil) throw Object.assign(new Error(perfil === 'ADMIN' ? 'Esta conta é de cliente e não tem acesso ao painel da loja.' : 'Esta é a conta da loja. Entre pelo painel da dona.'), { campo: 'email' });
    if (perfil === 'ADMIN') return B.grava('sessaoDona', u.id);
    const f = Object.assign({}, B.le('favoritos'));
    f[u.id] = Array.from(new Set([...(f.visitante || []), ...(f[u.id] || [])]));
    f.visitante = [];
    B.grava('favoritos', f);
    B.grava('sessao', u.id);
  };
  B.emailEmUso = (email, menosId) => B.le('usuarios').some(u => u.email === emailLimpo(email) && u.id !== menosId);
  B.criaConta = ({ nome, email, telefone, senha }) => {
    if (B.emailEmUso(email)) throw Object.assign(new Error('Já existe uma conta com este e-mail. Tente entrar.'), { campo: 'email' });
    B.grava('usuarios', B.le('usuarios').concat(Object.assign({ id: B.novoId('u'), perfil: 'CLIENTE', nome: nome.trim(), email: emailLimpo(email), telefone, enderecos: [] }, B.criaSenha(senha))));
    B.entra(email, senha, 'CLIENTE');
  };
  B.mudaUsuario = (id, dados) => {
    if (dados.email) {
      dados.email = emailLimpo(dados.email);
      if (B.emailEmUso(dados.email, id)) throw Object.assign(new Error('Este e-mail já está em outra conta.'), { campo: 'email' });
    }
    B.grava('usuarios', B.le('usuarios').map(u => u.id === id ? Object.assign({}, u, dados) : u));
  };
  B.sai = perfil => B.grava(perfil === 'ADMIN' ? 'sessaoDona' : 'sessao', null);

  /* ---------- entrega ---------- */
  B.cepValido = c => /^\d{8}$/.test(String(c || '').replace(/\D/g, ''));
  // Frete simulado: o primeiro número do CEP diz a região. "valor" é o total dos produtos, já com cupom.
  B.entregas = (cep, valor) => {
    const l = B.le('loja'), r = B.cepValido(cep) ? String(cep).trim()[0] : '1';
    const [mais, eco, exp] = '01'.includes(r) ? [0, '5 a 8', '2 a 3'] : '2389'.includes(r) ? [6, '7 a 10', '3 a 5'] : [14, '9 a 14', '5 a 7'];
    const gratis = l.freteGratisAcima > 0 && valor >= l.freteGratisAcima;
    return [
      { id: 'economica', nome: 'Entrega econômica', prazo: eco + ' dias úteis', preco: gratis ? 0 : B.soma([l.freteEconomico, mais]) },
      { id: 'expressa', nome: 'Entrega expressa', prazo: exp + ' dias úteis', preco: B.soma([l.freteExpresso, mais]) },
      { id: 'retirada', nome: 'Retirada na loja', prazo: 'Pronto em 1 dia útil', preco: 0 }
    ];
  };

  /* ---------- preços, cupom e totais ---------- */
  const parte = (v, pct) => Math.round(v * pct) / 100;
  B.precoPix = v => B.soma([v, -parte(v, B.le('loja').descontoPix)]);
  B.parcelas = v => { const l = B.le('loja'); return Math.max(1, Math.min(l.parcelasMax, Math.floor(v / l.parcelaMinima))); };
  B.emPromocao = p => p.precoDe > p.preco;
  B.cupomAtivo = () => { const c = B.le('cupom'); return c && B.le('cupons').find(x => x.codigo === c && x.ativo) || null; };
  B.usaCupom = codigo => {
    codigo = String(codigo || '').trim().toUpperCase();
    if (codigo && !B.le('cupons').some(c => c.codigo === codigo && c.ativo)) throw new Error('Este cupom não existe ou não vale mais.');
    B.grava('cupom', codigo || null);
  };
  B.salvaCupom = ({ codigo, pct, ativo }) => {
    const l = B.le('cupons').slice(), i = l.findIndex(c => c.codigo === codigo);
    if (i >= 0) { if (ativo === undefined) throw new Error('Já existe um cupom com esse código.'); l[i] = Object.assign({}, l[i], { ativo }); }
    else l.push({ codigo, pct, ativo: true });
    B.grava('cupons', l);
  };
  // Conta única usada na sacola, na compra e no pedido, para o valor nunca divergir
  B.contas = ({ entregaId, cep, metodo }) => {
    const subtotal = B.soma(B.carrinho().map(i => i.produto.preco * i.q)), c = B.cupomAtivo(), pctPix = B.le('loja').descontoPix;
    const descontoCupom = c ? parte(subtotal, c.pct) : 0, base = B.soma([subtotal, -descontoCupom]);
    const entrega = B.entregas(cep, base).find(e => e.id === entregaId) || null, descontoPix = metodo === 'pix' ? parte(base, pctPix) : 0;
    return { subtotal, cupom: c ? c.codigo : '', descontoCupom, base, pctPix, descontoPix, entrega, total: B.soma([base, -descontoPix, entrega ? entrega.preco : 0]) };
  };

  /* ---------- pedidos ---------- */
  B.pedido = id => B.le('pedidos').find(p => p.id === String(id).trim().toUpperCase());
  function mudaPedido(id, mudanca, novoStatus) {
    let atual;
    B.grava('pedidos', B.le('pedidos').map(p => {
      if (p.id !== id) return p;
      atual = Object.assign({}, p, mudanca);
      if (novoStatus) {
        atual.status = novoStatus; atual.envio = B.ENVIO_POR_STATUS[novoStatus];
        atual.historico = p.historico.concat({ status: novoStatus, data: Date.now() });
      }
      return atual;
    }));
    return atual;
  }
  function exige(id, ...permitidos) {
    const p = B.pedido(id);
    if (!p) throw new Error('Pedido não encontrado.');
    if (!permitidos.includes(p.status)) throw new Error('Este pedido está como "' + B.nomeStatus(p) + '" e não permite essa ação.');
    return p;
  }

  // Confirmar o pedido reserva o estoque
  B.criaPedido = ({ contato, endereco, entregaId, metodo }) => {
    const itens = B.carrinho();
    if (!itens.length) throw new Error('Sua sacola está vazia.');
    const prob = B.problemasCarrinho();
    if (prob.length) throw new Error('Ajuste sua sacola antes de continuar. ' + prob.join(' '));
    const conta = B.contas({ entregaId, cep: endereco && endereco.cep, metodo }), u = B.cliente();
    const lista = itens.map(i => ({ pid: i.pid, nome: i.produto.nome, preco: i.produto.preco, tipo: i.produto.tipo, opcao: i.opcao, q: i.q }));
    const agora = Date.now();
    let id; do { id = 'CH-' + sorteio(5, 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'); } while (B.pedido(id));
    const p = {
      id, criado: agora, clienteId: u ? u.id : null, contato, endereco: entregaId === 'retirada' ? null : endereco, entrega: conta.entrega, itens: lista, subtotal: conta.subtotal,
      cupom: conta.cupom, descontoCupom: conta.descontoCupom, pctPix: conta.pctPix, descontoPix: conta.descontoPix, total: conta.total, pagamento: { metodo, status: 'pendente', pagoEm: null },
      status: 'aguardando', envio: 'espera', rastreio: '', historico: [{ status: 'aguardando', data: agora }]
    };
    movimentaPedido(p, 'reserva');
    B.grava('pedidos', [p, ...B.le('pedidos')]);
    B.grava('carrinho', []);
    B.grava('cupom', null);
    return p;
  };

  // Pagamento aprovado dá baixa no estoque; recusado ou pendente mantém a reserva
  B.paga = (id, resultado, metodo, parcelas) => {
    const p = exige(id, 'aguardando'), pg = { metodo: metodo || p.pagamento.metodo, status: resultado, pagoEm: resultado === 'aprovado' ? Date.now() : null };
    // O desconto do Pix acompanha a forma de pagamento escolhida
    const base = B.soma([p.subtotal, -(p.descontoCupom || 0)]), descontoPix = pg.metodo === 'pix' ? parte(base, p.pctPix || 0) : 0, total = B.soma([base, -descontoPix, p.entrega.preco]);
    pg.parcelas = pg.metodo === 'cartao' ? Math.max(1, Math.min(B.parcelas(total), Number(parcelas) || p.pagamento.parcelas || 1)) : 1;
    if (resultado === 'aprovado') { movimentaPedido(p, 'site'); return mudaPedido(p.id, { pagamento: pg, descontoPix, total }, 'pago'); }
    return mudaPedido(p.id, { pagamento: pg, descontoPix, total });
  };

  B.separa = id => mudaPedido(exige(id, 'pago').id, {}, 'separando');
  B.embala = id => mudaPedido(exige(id, 'separando').id, {}, 'pronto');
  B.guardaRastreio = (id, codigo) => {
    codigo = String(codigo).trim().toUpperCase();
    if (codigo.length < 6) throw new Error('Cole o código de rastreio completo.');
    return mudaPedido(exige(id, 'pronto', 'enviado').id, { rastreio: codigo });
  };
  B.envia = id => {
    const p = exige(id, 'pronto');
    if (p.entrega.id === 'retirada') throw new Error('Este pedido é para retirada na loja.');
    if (!p.rastreio) throw new Error('Cole o código de rastreio antes de marcar como enviado.');
    return mudaPedido(p.id, {}, 'enviado');
  };
  B.entrega = id => {
    const p = B.pedido(id), ok = p && p.entrega.id === 'retirada' ? 'pronto' : 'enviado';
    exige(id, ok);
    if (p.pagamento.status !== 'aprovado') throw new Error('Este pedido já foi reembolsado.');
    return mudaPedido(p.id, {}, 'entregue');
  };

  // Cancelar devolve: antes de pagar libera a reserva; depois, volta ao estoque e reembolsa
  B.cancela = (id, porCliente) => {
    const p = porCliente ? exige(id, 'aguardando') : exige(id, 'aguardando', 'pago', 'separando', 'pronto');
    const pago = p.pagamento.status === 'aprovado';
    movimentaPedido(p, pago ? 'devolvido' : 'liberado');
    return mudaPedido(p.id, { pagamento: Object.assign({}, p.pagamento, { status: pago ? 'reembolsado' : 'cancelado' }) }, 'cancelado');
  };
  // Depois de enviado, a dona reembolsa e diz se os produtos voltaram
  B.reembolsa = (id, voltou) => {
    const p = exige(id, 'enviado', 'entregue');
    if (p.pagamento.status !== 'aprovado') throw new Error('Este pedido já foi reembolsado.');
    if (voltou) movimentaPedido(p, 'devolvido');
    return mudaPedido(p.id, { pagamento: Object.assign({}, p.pagamento, { status: 'reembolsado' }) });
  };

  B.compraDeNovo = id => {
    const p = B.pedido(id), faltou = []; let colocou = 0;
    p.itens.forEach(i => {
      const x = B.produto(i.pid);
      const livre = B.visivel(x) ? B.disponivel(x) - noCarrinho(i.pid) : 0, q = Math.min(i.q, livre);
      if (q > 0) { B.poeNoCarrinho(i.pid, x.opcoes.includes(i.opcao) ? i.opcao : x.opcoes[0], q); colocou += q; }
      if (q < i.q) faltou.push(i.nome);
    });
    return { colocou, faltou };
  };

  /* ---------- números do painel ---------- */
  B.vendasDoDia = dia => {
    const site = B.le('pedidos').filter(p => p.pagamento.status === 'aprovado' && B.dia(p.pagamento.pagoEm) === dia);
    const fisica = B.le('movimentos').filter(m => m.tipo === 'loja' && B.dia(m.data) === dia);
    return { site: B.soma(site.map(p => p.total)), pedidos: site.length, fisica: B.soma(fisica.map(m => m.valor)), exemplo: B.le('vendasExemplo')[dia] || 0 };
  };
  B.clientes = () => {
    const mapa = {};
    B.le('usuarios').filter(u => u.perfil === 'CLIENTE').forEach(u => { mapa[u.email] = { nome: u.nome, email: u.email, telefone: u.telefone, conta: true, pedidos: 0, total: 0, ultimo: 0 }; });
    const usuarios = B.le('usuarios');
    B.le('pedidos').forEach(p => {
      const u = p.clienteId && usuarios.find(x => x.id === p.clienteId), email = u ? u.email : emailLimpo(p.contato.email);
      const c = mapa[email] = mapa[email] || { nome: p.contato.nome, email, telefone: p.contato.telefone, conta: false, pedidos: 0, total: 0, ultimo: 0 };
      c.pedidos++; if (p.pagamento.status === 'aprovado') c.total = B.soma([c.total, p.total]);
      c.ultimo = Math.max(c.ultimo, p.criado);
    });
    return Object.values(mapa).sort((a, b) => b.ultimo - a.ultimo);
  };
})();
