/* Conta da cliente: entrar, pedidos, endereços, favoritos e dados. */
(function () {
  const { esc, reais, icone } = B;
  const DEMO = { CLIENTE: ['cliente@demo.com', 'cliente123'], ADMIN: ['dona@demo.com', 'dona123'] };
  const avisoSenha = '<p class="caixa-aviso">' + icone('alerta') + '<span>Demonstração: não use uma senha real</span></p>';

  B.formEntrar = (perfil, volta) => '<form data-form="entrar" data-perfil="' + perfil + '" data-volta="' + esc(volta || '') + '" novalidate>' + avisoSenha + B.campo({ nome: 'email', rotulo: 'E-mail', tipo: 'email', auto: 'username' }) + B.campo({ nome: 'senha', rotulo: 'Senha', tipo: 'password', auto: 'current-password' }) + '<button class="botao largo">Entrar</button></form>' +
    '<div class="conta-demo"><h2>Conta de demonstração</h2><p>E-mail: <strong>' + DEMO[perfil][0] + '</strong><br>Senha: <strong>' + DEMO[perfil][1] + '</strong></p><button type="button" class="botao secundario" data-acao="preencher" data-v="' + perfil + '">Preencher para mim</button></div>';
  B.acoes.preencher = el => { const f = document.querySelector('[data-form=entrar]'), d = DEMO[el.dataset.v]; f.elements.email.value = d[0]; f.elements.senha.value = d[1]; B.mostraErros(f, {}); f.querySelector('button').focus(); };
  B.formularios.entrar = f => {
    const d = B.valores(f), perfil = f.dataset.perfil; d.senha = f.elements.senha.value;
    if (!B.mostraErros(f, { email: B.valida.email(d.email), senha: B.valida.vazio(d.senha, 'Digite a senha.') })) return;
    try { B.entra(d.email, d.senha, perfil); } catch (e) { if (!e.campo) throw e; return void B.mostraErros(f, { [e.campo]: e.message }); }
    B.vai(perfil === 'ADMIN' ? '#/painel' : f.dataset.volta === 'finalizar' ? '#/finalizar' : '#/conta');
  };
  B.telas.entrar = (_, q) => B.cliente() ? B.telas.conta() : { titulo: 'Entrar', html: '<div class="caixa pagina acesso"><h1>Entrar</h1>' + B.formEntrar('CLIENTE', q.volta) + '<p class="centro">Primeira vez aqui? <a href="#/criar-conta' + (q.volta === 'finalizar' ? '?volta=finalizar' : '') + '">Criar conta</a></p><p class="centro">É a dona da loja? <a href="#/painel">Ir para o painel</a></p></div>' };
  B.telas.criarConta = (_, q) => B.cliente() ? B.telas.conta() : { titulo: 'Criar conta', html: '<div class="caixa pagina acesso"><h1>Criar conta</h1><form data-form="criarConta" data-volta="' + esc(q.volta || '') + '" novalidate>' + avisoSenha + B.campo({ nome: 'nome', rotulo: 'Nome completo', auto: 'name' }) + B.campo({ nome: 'email', rotulo: 'E-mail', tipo: 'email', auto: 'email' }) + B.campo({ nome: 'telefone', rotulo: 'Telefone com DDD', tipo: 'tel', auto: 'tel', mascara: 'telefone' }) + B.campo({ nome: 'senha', rotulo: 'Senha', tipo: 'password', auto: 'new-password', dica: 'Pelo menos 6 caracteres, inventada só para este teste.' }) + '<button class="botao largo">Criar conta</button></form><p class="centro">Já tem conta? <a href="#/entrar">Entrar</a></p></div>' };
  B.formularios.criarConta = f => {
    const d = B.valores(f), v = B.valida; d.senha = f.elements.senha.value;
    if (!B.mostraErros(f, { nome: v.nome(d.nome), email: v.email(d.email), telefone: v.telefone(d.telefone), senha: v.senha(d.senha) })) return;
    try { B.criaConta(d); } catch (e) { if (!e.campo) throw e; return void B.mostraErros(f, { [e.campo]: e.message }); }
    B.vai(f.dataset.volta === 'finalizar' ? '#/finalizar' : '#/conta'); B.avisa('Conta criada. Boas-vindas!');
  };
  B.acoes.sair = el => { B.sai(el.dataset.v); B.vai(el.dataset.v === 'ADMIN' ? '#/painel' : '#/'); B.avisa('Você saiu da conta.'); };

  const moldura = (atual, titulo, corpo) => {
    const l = (h, t, i) => '<a href="' + h + '"' + (atual === h ? ' aria-current="page"' : '') + '>' + icone(i) + t + '</a>';
    return { titulo, html: '<div class="caixa pagina conta"><aside><p class="ola">Olá, ' + esc(B.cliente().nome.split(' ')[0]) + '</p><nav aria-label="Minha conta">' + l('#/conta', 'Pedidos', 'lista') + l('#/conta/enderecos', 'Endereços', 'lugar') + l('#/conta/favoritos', 'Favoritos', 'coracao') + l('#/conta/dados', 'Meus dados', 'pessoa') + '<button type="button" data-acao="sair" data-v="CLIENTE">' + icone('sair') + 'Sair</button></nav></aside><div class="miolo">' + corpo + '</div></div>' };
  };
  const protegida = fn => (...a) => B.cliente() ? fn(...a) : B.telas.entrar(null, {});
  const meuPedido = id => { const p = B.pedido(id); return p && p.clienteId === B.cliente().id ? p : null; };

  B.telas.conta = protegida(() => {
    const l = B.le('pedidos').filter(p => p.clienteId === B.cliente().id).sort((a, b) => b.criado - a.criado);
    return moldura('#/conta', 'Meus pedidos', '<h1>Meus pedidos</h1>' + (l.length ? '<ul class="lista-pedidos">' + l.map(p => '<li><a href="#/conta/pedido/' + p.id + '"><div class="fotos">' + p.itens.slice(0, 3).map(i => B.foto(B.produto(i.pid))).join('') + '</div><div><strong>' + p.id + '</strong><span>' + B.data(p.criado) + ', ' + B.plural(p.itens.reduce((t, i) => t + i.q, 0), 'item', 'itens') + '</span></div>' + B.seloStatus(p) + '<b>' + reais(p.total) + '</b></a></li>').join('') + '</ul>' : B.vazio('Você ainda não fez pedidos', 'Quando comprar, tudo aparece aqui.', '#/catalogo', 'Ver produtos')));
  });
  B.telas.contaPedido = protegida(id => {
    const p = meuPedido(id);
    if (!p) return moldura('#/conta', 'Pedido', B.vazio('Pedido não encontrado', 'Ele não está na sua conta.', '#/conta', 'Ver meus pedidos'));
    const ag = p.status === 'aguardando';
    return moldura('#/conta', 'Pedido ' + p.id, '<a class="voltar" href="#/conta">' + icone('esq') + 'Meus pedidos</a><header class="cabeca-pedido"><h1>Pedido ' + p.id + '</h1>' + B.seloStatus(p) + '</header><p>Feito em ' + B.dataHora(p.criado) + '</p>' + B.rastreio(p) + B.linhaDoTempo(p) +
      '<div class="acoes">' + (ag ? '<a class="botao" href="#/pagamento/' + p.id + '">Pagar agora</a><button type="button" class="botao secundario" data-acao="cancelarMeu" data-id="' + p.id + '">Cancelar pedido</button>' : '<button type="button" class="botao" data-acao="comprarDeNovo" data-id="' + p.id + '">Comprar de novo</button>') + '</div>' +
      B.itensPedido(p) + B.totais(p.subtotal, p.entrega, p.total) + '<dl class="revisao"><div><dt>Pagamento</dt><dd>' + B.METODO[p.pagamento.metodo] + '<br>' + B.seloPagamento(p) + '</dd></div><div><dt>Envio</dt><dd>' + esc(p.entrega.nome) + '<br>' + B.seloEnvio(p) + '</dd></div><div><dt>' + (p.endereco ? 'Endereço' : 'Retirar em') + '</dt><dd>' + (p.endereco ? B.textoEndereco(p.endereco) : esc(B.le('loja').endereco) + '<br>' + esc(B.le('loja').cidade)) + '</dd></div></dl>');
  });
  B.acoes.cancelarMeu = async el => {
    if (!await B.pergunta({ titulo: 'Cancelar este pedido?', texto: 'Os produtos deixam de ficar reservados para você.', sim: 'Cancelar pedido', perigo: true })) return;
    if (!meuPedido(el.dataset.id)) throw new Error('Pedido não encontrado na sua conta.');
    B.cancela(el.dataset.id, true); B.desenha(); B.avisa('Pedido cancelado.');
  };
  B.acoes.comprarDeNovo = el => {
    const r = B.compraDeNovo(el.dataset.id);
    if (!r.colocou) return B.avisa('Estes produtos estão esgotados no momento.', true);
    B.vai('#/sacola'); B.avisa(r.faltou.length ? 'Faltou estoque para: ' + r.faltou.join(', ') + '.' : 'Produtos na sacola.', !!r.faltou.length);
  };

  B.telas.contaEnderecos = protegida((_, q) => {
    const u = B.cliente(), e = u.enderecos.find(x => x.id === q.editar);
    if (q.novo || e) return moldura('#/conta/enderecos', 'Endereço', '<h1>' + (e ? 'Editar endereço' : 'Novo endereço') + '</h1><form data-form="endereco" data-id="' + (e ? esc(e.id) : '') + '" novalidate>' + B.campo({ nome: 'apelido', rotulo: 'Nome deste endereço', valor: e ? e.apelido : '', dica: 'Exemplo: Casa ou Trabalho', max: 30 }) + B.camposEndereco(e) + '<div class="acoes"><button class="botao">Salvar endereço</button><a class="botao secundario" href="#/conta/enderecos">Voltar</a></div></form>');
    return moldura('#/conta/enderecos', 'Endereços', '<h1>Endereços</h1>' + (u.enderecos.length ? '<ul class="enderecos">' + u.enderecos.map((x, i) => '<li><strong>' + esc(x.apelido) + (i ? '' : ' <small>(principal)</small>') + '</strong><p>' + B.textoEndereco(x) + '</p><div class="acoes"><a class="link" href="#/conta/enderecos?editar=' + esc(x.id) + '">Editar</a>' + (i ? '<button type="button" class="link" data-acao="enderecoPrincipal" data-id="' + esc(x.id) + '">Usar como principal</button>' : '') + '<button type="button" class="link" data-acao="apagaEndereco" data-id="' + esc(x.id) + '">Excluir</button></div></li>').join('') + '</ul>' : '<p>Você ainda não salvou nenhum endereço.</p>') + '<a class="botao" href="#/conta/enderecos?novo=1">Novo endereço</a>');
  });
  B.formularios.endereco = f => {
    const d = B.valores(f), u = B.cliente(), id = f.dataset.id;
    if (!B.mostraErros(f, Object.assign({ apelido: B.valida.vazio(d.apelido, 'Dê um nome para este endereço.') }, B.validaEndereco(d)))) return;
    const e = Object.assign({ id: id || B.novoId('e'), apelido: d.apelido }, B.enderecoDe(d));
    B.mudaUsuario(u.id, { enderecos: id ? u.enderecos.map(x => x.id === id ? e : x) : u.enderecos.concat(e) });
    B.vai('#/conta/enderecos'); B.avisa('Endereço salvo.');
  };
  B.acoes.enderecoPrincipal = el => { const u = B.cliente(), e = u.enderecos.find(x => x.id === el.dataset.id); B.mudaUsuario(u.id, { enderecos: [e, ...u.enderecos.filter(x => x !== e)] }); B.desenha(); B.avisa('Endereço principal atualizado.'); };
  B.acoes.apagaEndereco = async el => { if (!await B.pergunta({ titulo: 'Excluir este endereço?', texto: 'Seus pedidos antigos não mudam.', sim: 'Excluir', perigo: true })) return; const u = B.cliente(); B.mudaUsuario(u.id, { enderecos: u.enderecos.filter(x => x.id !== el.dataset.id) }); B.desenha(); B.avisa('Endereço excluído.'); };

  B.telas.contaFavoritos = protegida(() => moldura('#/conta/favoritos', 'Favoritos', '<h1>Favoritos</h1>' + B.listaFavoritos()));
  B.telas.contaDados = protegida(() => { const u = B.cliente(); return moldura('#/conta/dados', 'Meus dados', '<h1>Meus dados</h1><form data-form="dados" novalidate>' + B.campo({ nome: 'nome', rotulo: 'Nome completo', valor: u.nome, auto: 'name' }) + B.campo({ nome: 'email', rotulo: 'E-mail', tipo: 'email', valor: u.email, auto: 'email' }) + B.campo({ nome: 'telefone', rotulo: 'Telefone com DDD', tipo: 'tel', valor: u.telefone, auto: 'tel', mascara: 'telefone' }) + '<button class="botao">Salvar dados</button></form><h2>Trocar senha</h2>' + avisoSenha + '<form data-form="trocarSenha" novalidate>' + B.campo({ nome: 'atual', rotulo: 'Senha atual', tipo: 'password', auto: 'current-password' }) + B.campo({ nome: 'nova', rotulo: 'Nova senha', tipo: 'password', auto: 'new-password', dica: 'Pelo menos 6 caracteres.' }) + '<button class="botao secundario">Trocar senha</button></form>'); });
  B.formularios.dados = f => {
    const d = B.valores(f), v = B.valida;
    if (!B.mostraErros(f, { nome: v.nome(d.nome), email: v.email(d.email), telefone: v.telefone(d.telefone) })) return;
    try { B.mudaUsuario(B.cliente().id, d); } catch (e) { if (!e.campo) throw e; return void B.mostraErros(f, { [e.campo]: e.message }); }
    B.desenha(); B.avisa('Dados salvos.');
  };
  B.formularios.trocarSenha = f => {
    const a = f.elements.atual.value, n = f.elements.nova.value, u = B.cliente();
    if (!B.mostraErros(f, { atual: !a ? 'Digite a senha atual.' : B.confereSenha(u, a) ? '' : 'A senha atual não confere.', nova: B.valida.senha(n) })) return;
    B.mudaUsuario(u.id, B.criaSenha(n)); f.reset(); B.avisa('Senha trocada.');
  };
})();
