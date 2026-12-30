/* Dados iniciais da demonstração. Tudo aqui é fictício. */
window.B = window.B || {};

B.dadosIniciais = function () {
  const p = (id, nome, cat, preco, estoque, tipo, opcoes, colecoes, desc, uso) => ({
    id, nome, cat, preco, estoque, reservado: 0, tipo, opcoes, colecoes, desc, uso,
    img: 'img/produtos/' + id + '.webp', ativo: true
  });

  const produtos = [
    p('batom', 'Batom Cremoso Malva', 'maquiagem', 39.9, 18, 'Tom', ['Malva rosado', 'Nude quente', 'Vermelho clássico'], ['dia'],
      'Cor intensa com toque macio. Desliza fácil e deixa os lábios confortáveis até a hora de retocar.', 'Aplique do centro para os cantos. Para durar mais, retire o excesso com um lenço e passe de novo.'),
    p('paleta', 'Paleta de Sombras Areia', 'maquiagem', 89.9, 9, 'Tom', ['6 tons neutros'], ['dia', 'presente'],
      'Seis tons que combinam entre si, do marfim ao marrom acetinado. Vai do trabalho à festa.', 'Use os tons claros na pálpebra inteira e os escuros no canto externo.'),
    p('blush', 'Quarteto de Blush Pêssego', 'maquiagem', 74.9, 3, 'Tom', ['Pêssego e rosa', 'Vinho e coral'], ['dia'],
      'Quatro cores em um estojo com espelho. Use sozinhas ou misturadas até achar a sua.', 'Sorria e aplique com pincel nas maçãs do rosto, em direção às têmporas.'),
    p('mascara', 'Máscara de Cílios Alonga', 'maquiagem', 54.9, 22, 'Tom', ['Preto', 'Marrom'], ['dia'],
      'Escova fina que alcança os cílios pequenos, separa e alonga sem empelotar.', 'Aplique da raiz às pontas em zigue-zague. Espere secar antes da segunda camada.'),
    p('gloss', 'Gloss Labial Brilho Rosê', 'maquiagem', 34.9, 0, 'Tom', ['Rosê', 'Pêssego'], ['dia'],
      'Brilho de espelho com cor suave. Não gruda e fica lindo por cima do batom.', 'Aplique sozinho ou só no centro dos lábios, por cima do batom.'),
    p('esmalte', 'Esmalte Coleção Vinho e Nude', 'maquiagem', 14.9, 40, 'Tom', ['Cinza argila', 'Nude rosado', 'Vinho seco'], ['dia'],
      'Boa cobertura já na segunda camada e secagem rápida.', 'Passe duas camadas finas e finalize com cobertura brilhante.'),
    p('pinceis', 'Kit de Pincéis Essenciais', 'maquiagem', 149.9, 6, 'Tamanho', ['16 peças'], ['presente'],
      'Cerdas macias para rosto, olhos e sobrancelhas. Um kit completo para quem ama se maquiar.', 'Lave com sabonete neutro uma vez por semana e seque na horizontal.'),

    p('ambar', 'Perfume Âmbar Dourado', 'perfumes', 169.9, 7, 'Volume', ['50 ml', '100 ml'], ['presente'],
      'Quente e envolvente, com âmbar, baunilha e um toque de madeira. Para noites especiais.', 'Borrife nos pulsos e no pescoço, sem esfregar.'),
    p('flor', 'Perfume Flor de Primavera', 'perfumes', 159.9, 11, 'Volume', ['50 ml', '100 ml'], ['presente'],
      'Floral delicado com notas de magnólia e pera. Leve, romântico e fácil de amar.', 'Borrife a 20 cm da pele, logo depois do banho.'),
    p('violeta', 'Perfume Violeta da Tarde', 'perfumes', 189.9, 4, 'Volume', ['80 ml'], ['presente'],
      'Violeta e almíscar em um frasco com borrifador clássico, bonito de deixar na penteadeira.', 'Aperte a bombinha suavemente a 20 cm da pele.'),
    p('pluma', 'Colônia Pluma', 'perfumes', 99.9, 15, 'Volume', ['75 ml'], ['dia'],
      'Cheiro de roupa limpa com flor de laranjeira. Discreta, para usar sem pensar duas vezes.', 'Reaplique durante o dia sempre que quiser.'),
    p('splash', 'Body Splash Algodão', 'perfumes', 44.9, 26, 'Volume', ['60 ml', '200 ml'], ['dia'],
      'Refrescante e leve, com perfume de algodão. O tamanho pequeno cabe na bolsa.', 'Borrife no corpo todo depois do banho.'),

    p('shampoo', 'Shampoo Hidratação Suave', 'cabelos', 42.9, 19, 'Volume', ['300 ml', '500 ml'], ['dia'],
      'Limpa sem ressecar e deixa o cabelo leve, com perfume suave.', 'Massageie o couro cabeludo com as pontas dos dedos e enxágue bem.'),
    p('oleo', 'Óleo Capilar Brilho Leve', 'cabelos', 49.9, 12, 'Volume', ['60 ml'], ['dia'],
      'Poucas gotas controlam o frizz e devolvem o brilho sem pesar.', 'Aplique de 2 a 3 gotas do meio às pontas, com o cabelo úmido ou seco.'),
    p('escova', 'Escova de Madeira', 'cabelos', 64.9, 0, 'Tamanho', ['Média'], ['presente'],
      'Cabo de madeira e pontas arredondadas que desembaraçam com cuidado.', 'Comece pelas pontas e suba aos poucos.'),
    p('scrunchie', 'Xuxinhas de Cetim', 'cabelos', 29.9, 31, 'Tamanho', ['Kit com 4'], ['dia', 'presente'],
      'Cetim macio que prende sem marcar nem quebrar os fios. Quatro cores neutras.', 'Ótimas também para dormir com o cabelo preso.'),

    p('locao', 'Loção Corporal Rosa e Argila', 'corpo', 52.9, 14, 'Volume', ['400 ml'], ['dia'],
      'Hidratação para o dia inteiro, com textura leve que a pele absorve rápido.', 'Espalhe no corpo com a pele ainda levemente úmida.'),
    p('sabonete', 'Sabonete Artesanal de Lavanda', 'corpo', 18.9, 35, 'Tamanho', ['Barra de 90 g'], ['dia', 'presente'],
      'Feito em barra, com flores de lavanda e embrulho de papel. Um mimo simples e cheiroso.', 'Deixe secar entre um banho e outro para durar mais.'),
    p('maos', 'Creme para Mãos Nuvem', 'corpo', 27.9, 2, 'Volume', ['50 g'], ['dia'],
      'Macio, de absorção rápida e sem sensação oleosa. Do tamanho certo para a bolsa.', 'Use sempre que lavar as mãos.'),
    p('sais', 'Sais de Banho com Flores', 'corpo', 38.9, 10, 'Tamanho', ['Pote de 250 g'], ['presente'],
      'Sais com pétalas para um banho demorado. Também funciona em escalda-pés.', 'Dissolva duas colheres em água morna.'),

    p('bolsa', 'Bolsa Lilás com Alça', 'bolsas', 219.9, 5, 'Tamanho', ['Média'], ['presente'],
      'Estruturada, com duas fivelas e alça removível. Cabe celular, carteira e a necessaire.', 'Limpe com pano macio levemente úmido.'),
    p('necessaire', 'Necessaire Rosé', 'bolsas', 59.9, 16, 'Tamanho', ['Pequena', 'Média'], ['dia', 'presente'],
      'Fininha por fora e espaçosa por dentro. Leva a maquiagem do dia sem fazer volume.', 'Limpe por dentro com pano úmido.'),
    p('brincos', 'Brincos Sino Rosé', 'bolsas', 45.9, 8, 'Tamanho', ['Único'], ['presente'],
      'Pequenos, leves e delicados, em tom rosé. Vão com tudo.', 'Evite contato com perfume e água.'),
    p('oculos', 'Óculos de Sol Gatinho', 'bolsas', 119.9, 0, 'Tamanho', ['Único'], ['dia'],
      'Armação clara com lentes em degradê. Um clássico que valoriza o rosto.', 'Guarde sempre no estojo e limpe com flanela.')
  ];

  // Preço antigo dos produtos em promoção
  Object.entries({ paleta: 109.9, ambar: 199.9, necessaire: 74.9, locao: 64.9 }).forEach(([id, v]) => { produtos.find(x => x.id === id).precoDe = v; });

  const categorias = [
    { id: 'maquiagem', nome: 'Maquiagem', ativa: true },
    { id: 'perfumes', nome: 'Perfumes e Body Splash', ativa: true },
    { id: 'cabelos', nome: 'Cabelos', ativa: true },
    { id: 'corpo', nome: 'Corpo e Banho', ativa: true },
    { id: 'bolsas', nome: 'Bolsas e Acessórios', ativa: true }
  ];

  const loja = {
    nome: 'Cheguei!',
    aviso: 'Retire grátis na loja, em Monte Azul Paulista',
    telefone: '(17) 90000-0000',
    email: 'contato@exemplo.com',
    instagram: 'cheguei.loja',
    endereco: 'Rua de Exemplo, 100, Centro',
    cidade: 'Monte Azul Paulista, SP',
    horario: 'Segunda a sexta, das 9h às 18h. Sábado, das 9h às 13h.',
    freteEconomico: 14.9,
    freteExpresso: 24.9,
    freteGratisAcima: 199,
    descontoPix: 5,
    parcelasMax: 3,
    parcelaMinima: 20,
    razaoSocial: 'Razão Social de Exemplo LTDA',
    cnpj: '00.000.000/0000-00'
  };

  const enderecoAna = { id: 'e1', apelido: 'Casa', cep: '14730-000', rua: 'Rua das Acácias', numero: '45', complemento: '', bairro: 'Jardim Exemplo', cidade: 'Monte Azul Paulista', uf: 'SP' };
  const usuarios = [
    Object.assign({ id: 'u-ana', perfil: 'CLIENTE', nome: 'Ana Exemplo', email: 'cliente@demo.com', telefone: '(17) 90000-0001', enderecos: [enderecoAna] }, B.criaSenha('cliente123')),
    Object.assign({ id: 'u-dona', perfil: 'ADMIN', nome: 'Dona da loja', email: 'dona@demo.com', telefone: '', enderecos: [] }, B.criaSenha('dona123'))
  ];

  /* Pedidos de exemplo, com datas relativas a hoje. Os estoques acima já descontam os pagos. */
  const H = 3600e3, agora = Date.now();
  const inicioDeHoje = new Date().setHours(0, 0, 0, 0);
  const FLUXO = ['aguardando', 'pago', 'separando', 'pronto', 'enviado', 'entregue'];
  const pedido = (id, horas, cliente, itens, status, entrega, metodo, rastreio) => {
    // "horas" pequenas ficam sempre dentro do dia de hoje
    const criado = horas < 24 ? Math.max(inicioDeHoje, agora - horas * H) : agora - horas * H;
    const lista = itens.map(([pid, q]) => {
      const x = produtos.find(a => a.id === pid);
      return { pid, nome: x.nome, preco: x.preco, opcao: x.opcoes[0], tipo: x.tipo, q };
    });
    const subtotal = B.soma(lista.map(i => i.preco * i.q));
    const ent = entrega === 'retirada' ? { id: 'retirada', nome: 'Retirada na loja', prazo: 'Pronto em 1 dia útil', preco: 0 }
      : entrega === 'expressa' ? { id: 'expressa', nome: 'Entrega expressa', prazo: '2 a 3 dias úteis', preco: loja.freteExpresso }
        : { id: 'economica', nome: 'Entrega econômica', prazo: '5 a 8 dias úteis', preco: loja.freteEconomico };
    const passos = FLUXO.slice(0, FLUXO.indexOf(status) + 1).filter(s => !(s === 'enviado' && entrega === 'retirada'));
    const passo = Math.min(20 * H, (agora - criado) / (passos.length + 1));
    return {
      id, criado, clienteId: cliente.id || null,
      contato: { nome: cliente.nome, email: cliente.email, telefone: cliente.telefone },
      endereco: entrega === 'retirada' ? null : Object.assign({}, enderecoAna, cliente.id ? {} : { rua: 'Avenida Modelo', numero: '210', bairro: 'Centro', cidade: 'Bebedouro', cep: '14700-000' }),
      entrega: ent, itens: lista, subtotal, total: B.soma([subtotal, ent.preco]),
      pagamento: { metodo, status: status === 'aguardando' ? 'pendente' : 'aprovado', pagoEm: status === 'aguardando' ? null : criado + (horas < 24 ? 1 : passo) },
      status, envio: B.ENVIO_POR_STATUS[status], rastreio: rastreio || '',
      historico: passos.map((s, i) => ({ status: s, data: criado + passo * i }))
    };
  };
  const ana = usuarios[0];
  const bia = { nome: 'Bia Modelo', email: 'bia@exemplo.com', telefone: '(17) 90000-0002' };
  const carla = { nome: 'Carla Teste', email: 'carla@exemplo.com', telefone: '(17) 90000-0003' };
  const pedidos = [
    pedido('CH-7K2MQ', 1, bia, [['flor', 1], ['sabonete', 2]], 'pago', 'economica', 'pix'),
    pedido('CH-4TX9A', 3, carla, [['batom', 1], ['mascara', 1]], 'pago', 'retirada', 'cartao'),
    pedido('CH-W83LD', 5, ana, [['necessaire', 1]], 'aguardando', 'economica', 'pix'),
    pedido('CH-9HR5C', 28, carla, [['shampoo', 1], ['oleo', 1]], 'separando', 'expressa', 'pix'),
    pedido('CH-2NP6V', 50, bia, [['bolsa', 1]], 'pronto', 'expressa', 'cartao'),
    pedido('CH-F5J8E', 98, ana, [['paleta', 1], ['scrunchie', 1]], 'enviado', 'economica', 'cartao', 'EX123456789BR'),
    pedido('CH-6QB3Y', 220, ana, [['locao', 1], ['sais', 1]], 'entregue', 'economica', 'pix', 'EX987654321BR')
  ];
  produtos.find(x => x.id === 'necessaire').reservado = 1;

  /* Vendas de exemplo dos últimos 13 dias, só para o gráfico não começar vazio. */
  const vendasExemplo = {};
  [310, 245, 420, 380, 515, 190, 270, 335, 460, 395, 610, 225, 340].forEach((v, i) => {
    const d = new Date(); d.setDate(d.getDate() - 13 + i);
    vendasExemplo[B.dia(d)] = v;
  });

  const movimentos = produtos.filter(x => x.estoque > 0).slice(0, 6).map((x, i) => ({
    id: 'm' + i, data: agora - (240 - i) * H, pid: x.id, nome: x.nome, tipo: 'entrada', q: x.estoque, saldo: x.estoque, obs: 'Estoque inicial'
  })).reverse();

  const cupons = [{ codigo: 'CHEGUEI10', pct: 10, ativo: true }];

  return { produtos, categorias, loja, cupons, cupom: null, cep: '', usuarios, pedidos, vendasExemplo, movimentos, carrinho: [], favoritos: { visitante: [], 'u-ana': ['violeta', 'bolsa'] }, sessao: null, sessaoDona: null };
};
