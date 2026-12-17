'use strict';
// pt-BR
(window.I18N_DICT = window.I18N_DICT || {})['pt-BR'] = {
  langName: 'Português',
  title: 'Oktoberfest',
  tagline: 'Faltam 3 minutos para fechar. Quantos clientes você consegue levar até a conta?',
  start: 'Abrir o bar',
  howto: 'Como jogar',
  backToGame: 'Voltar ao jogo',
  best: 'Melhor recorde: {g} clientes / {s} €',
  todayBest: 'Melhor de hoje: {g} clientes / {s} €',
  dayLabel: 'Turno de hoje: {d}',
  sameDay: 'Hoje todo mundo recebe os mesmos clientes na mesma ordem. Amanhã chega uma turma nova.',
  hudTime: 'Tempo até fechar',
  hudGuests: 'Clientes que pagaram',
  hudSales: 'Vendas',
  hudQueue: 'Grupos esperando na entrada',
  hudPop: 'Popularidade: atenda bem e mais clientes virão',
  passBy: 'Lotado… fica pra próxima',
  hudStaff: 'Garçonetes livres',
  unitGuests: '',
  queueLabel: 'Fila',
  unitGroups: '',
  pause: 'Pausar (P)',
  sound: 'Som',
  language: 'Idioma',
  beer: 'Chope', potato: 'Batata alemã', sausage: 'Salsichas', check: 'Conta e limpeza',
  no3d: 'Este navegador não suporta 3D (WebGL).',
  hint: 'Mande uma garçonete: o chope vai para quem está de mão vazia, a comida para mesas com espaço e o botão da pessoa cobra e recolhe a louça (máx. 6 ao mesmo tempo).',
  opened: 'Aberto! Faltam 3 minutos',
  allOut: 'Todas as garçonetes estão ocupadas!',
  paused: 'Pausado',
  tableNo: 'M{n}',
  enough: 'Tô satisfeito!',
  giveUp: '…deixa pra lá',
  angry: '😠 Tô indo embora!',
  angryThirst: '🍺 Cadê meu chope?!',
  warm: '🍺 Esquentou -2 €',
  angryQueue: '⏳ Esperei demais!',
  whyThirst: 'Mesa {n}: saíram bravos – o chope não veio',
  whyQueue: '{n} clientes cansaram de esperar na entrada',
  whyDine: 'Mesa {n}: ninguém cobrou – saíram sem pagar',
  resWhy: 'Por que ficaram bravos: sem chope {thirst} / espera na entrada {queue} / ninguém cobrou {dine}',
  full: '😠 Não tem lugar?!',
  beerBoost: 'Mais chope!',
  checkPlease: 'A conta, por favor!',
  tip: ' (gorjeta {n})',
  dineDash: '💶 Ninguém cobrou! Calote -{n} €',
  closed: '🔔 Hora de fechar! Feierabend!',
  resGuests: 'Clientes que pagaram',
  resSales: 'Vendas',
  newBest: '🏆 Novo recorde!',
  resStats: 'Servidos {served} · Contas {paid} · Saíram bravos {angry} · Calotes {dine} · Desperdício {waste} €',
  waste: 'Desperdício -{n} €',
  resUnpaid: 'Em aberto no fechamento: {n} €',
  // web-only:start
  storeGet: 'DISPONÍVEL NO', storeName: 'Google Play',
  // web-only:end
  toTitle: 'Tela inicial',
  resume: 'Continuar',
  privacy: 'Política de Privacidade',
  privacyUrl: 'https://techgym.jp/privacy-policy-en/',
  adSettings: 'Configurações de anúncios',
  rescueTitle: '💶 A mesa {n} está saindo sem pagar! ({b} €)',
  rescueWatch: '▶ Veja um anúncio para impedir',
  rescueNote: 'Eles voltam e pagam (restam {n} neste turno)',
  rescueNext: 'Próximo ({s})',
  rescueLoading: 'Carregando anúncio…',
  rescueFail: 'Não foi possível carregar o anúncio',
  rescued: '💶 Pegou no flagra! +{n} €',
  rescuedToast: 'A mesa {n} voltou e pagou',
  resRescued: 'Calotes evitados: {n}',
  shareRescued: ' ({n} calotes evitados)',
  retry: 'Abrir de novo',
  preparing: 'Preparando…',
  share: 'Compartilhar',
  shareX: 'Postar',
  copied: 'Texto para compartilhar copiado',
  shareText: '🍺 Oktoberfest (turno {d}): {g} clientes pagaram, {s} € em vendas! 🥨 Quantos você consegue atender?',
  closedBig: 'Hora de fechar!',
  // 遊び方ページの本文（HTML）
  howtoBody: `
<h2>🎯 Objetivo</h2>
<p>Você comanda uma cervejaria alemã. <b>Você tem 3 minutos.</b> Na hora de fechar, o que conta é <b>quantos clientes pagaram</b> e as suas <b>vendas</b>.</p>
<p>📅 <b>Turno do dia</b>: o dia todo, todo mundo recebe os mesmos clientes na mesma ordem, e as fases de comida mudam no mesmo momento. É habilidade, não sorte. No dia seguinte chega uma turma nova.</p>

<h2>🏠 O bar</h2>
<ul>
  <li><b>6 mesas grandes</b> com 4 lugares cada.</li>
  <li>Os clientes chegam sem parar em grupos de <b>2, 3 ou 4</b>. Se não houver mesa livre, esperam na entrada — e vão embora se esperarem demais.</li>
  <li>Os clientes <b>nunca fazem pedidos</b>. Eles bebem e comem o que você levar.</li>
</ul>

<h2>🔥 Popularidade</h2>
<ul>
  <li>Cobrar rápido e ganhar boas gorjetas aumenta sua <b>popularidade</b>: chegam mais clientes e forma-se uma <b>fila</b>.</li>
  <li>Clientes bravos, calotes e longas esperas na entrada diminuem a popularidade, e chegam menos clientes.</li>
  <li>Se a fila estiver cheia, quem chega simplesmente segue em frente (não conta como cliente bravo).</li>
</ul>

<h2>🔘 Botões (até 6 garçonetes ao mesmo tempo)</h2>
<div class="buttons">
  <div><span class="ic">🍺</span><b>Chope ×8</b>Entregue a quem está com a caneca vazia. O que sobra fica na mesa para quem terminar primeiro.</div>
  <div><img class="ic" src="potato.svg" alt=""><b>Batata alemã ×3</b>Uma frigideira por mesa com espaço.</div>
  <div><img class="ic" src="sausage.svg" alt=""><b>Salsichas ×3</b>Uma travessa por mesa com espaço.</div>
  <div><span class="ic">🧑‍🍳</span><b>Conta e limpeza</b>Primeiro cobra. Quando está livre, recolhe pratos vazios, pratos intocados e canecas vazias. Volta depois de 4 mesas. Procure o <b>avental azul-marinho</b>.</div>
</div>

<p>💦 As garçonetes se cansam ao andar pelo salão e se recuperam descansando no balcão. Cansadas, ficam mais lentas, então não as mande sem parar (bolinhas no topo: verde = descansada, amarelo/vermelho = cansada).</p>

<h2>🍻 Seus clientes</h2>
<ul>
  <li>No começo eles bebem <b>muito chope</b>. A cada caneca o ritmo cai — aí é hora da comida.</li>
  <li>Com comida na mesa, eles se servem e <b>bebem mais rápido</b> (as mesas giram mais cedo). Mesas que comeram bastante do prato da vez <b>dão mais gorjeta</b>.</li>
  <li>Há <b>fases de salsicha</b> e <b>fases de batata alemã</b>. 😋 quer dizer que estão adorando, 🤔 que não é a hora.</li>
  <li>Se alguém ficar muito tempo sem caneca na frente, vai embora bravo. Fique de olho nas mesas.</li>
  <li>😠 Três motivos para irem embora bravos: <b>sem chope</b> (cerca de 22 s de mão vazia, cerca de 30 s no primeiro) / <b>espera na entrada</b> (60 s sem mesa) / <b>ninguém cobrou</b> (calote 22 s depois que o 💶 aparece). A falta de comida nunca deixa ninguém bravo.</li>
  <li>Quando a mesa toda já está satisfeita, aparece um 💶. Mande <b>Conta e limpeza</b>: eles pagam, vão embora e o próximo grupo se senta. Quanto mais rápido, maior a gorjeta. Demorou demais, é calote.</li>
</ul>

<h2>🧹 Limpeza</h2>
<ul>
  <li>As canecas vazias se acumulam na mesa.</li>
  <li><b>Um prato por mesa.</b> Não dá para servir comida nova até recolher o prato vazio ou intocado (procure o 🧹).</li>
</ul>

<h2>💸 Desperdício</h2>
<ul>
  <li>Tudo o que uma garçonete leva de volta ao balcão sem usar conta como <b>desperdício</b> e é descontado das vendas (2 € por chope, 4 € por prato).</li>
  <li>Pratos recolhidos ainda com comida também são desperdício (4 € cada) — servir o que ninguém quer custa caro.</li>
  <li>Chope parado na mesa <b>esquenta depois de 20 s</b>: ninguém bebe (2 € de desperdício) e ocupa espaço até ser recolhido.</li>
</ul>

<div class="tip">💡 Dicas: nunca deixe faltar chope · perceba qual comida está em alta · primeiro a conta, a limpeza vem junto.</div>
`,
  // web-only:start
  howtoKeys: 'Teclas: <b>1</b> chope / <b>2</b> batata alemã / <b>3</b> salsichas / <b>4</b> conta e limpeza / <b>P</b> pausar',
  // web-only:end
};
