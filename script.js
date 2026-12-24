/* ==========================================================================
   Chá de Casa Nova de Gi — lógica do site
   (Não é preciso mexer aqui: textos, Pix e presentes ficam em config.js)
   ========================================================================== */
(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     FUNÇÕES DE APOIO (sem depender da página — usadas também nos testes)
     ------------------------------------------------------------------------ */

  // 123456 (centavos) -> "R$ 1.234,56"
  function formatarReais(centavos) {
    var c = Math.round(centavos);
    var reais = Math.floor(c / 100);
    var resto = c % 100;
    var reaisTexto = String(reais).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return 'R$ ' + reaisTexto + ',' + (resto < 10 ? '0' : '') + resto;
  }

  function paraCentavos(valor) {
    return Math.round(Number(valor) * 100);
  }

  function semAcentos(texto) {
    return String(texto).normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }

  function criarId(texto) {
    return semAcentos(texto).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  }

  // itens: [{nome, centavos}]
  function montarMensagem(modelo, nome, itens, totalCentavos) {
    var linhas = itens.map(function (item) {
      return '• ' + item.nome;
    }).join('\n');
    return modelo
      .split('{nome}').join(nome)
      .split('{itens}').join(linhas)
      .split('{total}').join(formatarReais(totalCentavos));
  }

  function linkWhatsApp(numero, mensagem) {
    return 'https://wa.me/' + String(numero).replace(/\D/g, '') + '?text=' + encodeURIComponent(mensagem);
  }

  // Valor em negrito que não quebra entre "R$" e o número
  function valorHtml(centavos) {
    return '<strong class="sem-quebra">' + formatarReais(centavos) + '</strong>';
  }

  function escaparHtml(texto) {
    return String(texto)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  var apoio = {
    formatarReais: formatarReais, paraCentavos: paraCentavos, criarId: criarId,
    montarMensagem: montarMensagem, linkWhatsApp: linkWhatsApp, escaparHtml: escaparHtml
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = apoio;
  if (typeof document === 'undefined' || typeof CONFIG === 'undefined') return;

  /* ------------------------------------------------------------------------
     DADOS
     ------------------------------------------------------------------------ */
  var T = CONFIG.textos;
  var CHAVE_CARRINHO = 'chaGi.carrinho';
  var CHAVE_NOME = 'chaGi.nome';
  var CHAVE_ETAPA = 'chaGi.etapa';

  var categorias = CONFIG.categorias.slice();
  var presentes = CONFIG.presentes.map(function (p) {
    return { id: criarId(p.nome), nome: p.nome, centavos: paraCentavos(p.valor), categoria: p.categoria, emoji: p.emoji || '🎁' };
  });
  // Presente com categoria não cadastrada: cria a categoria para ele não sumir
  presentes.forEach(function (p) {
    if (!categorias.some(function (c) { return c.nome === p.categoria; })) {
      categorias.push({ nome: p.categoria, emoji: '🎁' });
    }
  });
  var porId = {};
  presentes.forEach(function (p) { porId[p.id] = p; });

  /* ------------------------------------------------------------------------
     MEMÓRIA DO NAVEGADOR (localStorage)
     ------------------------------------------------------------------------ */
  function ler(chave, padrao) {
    try {
      var v = localStorage.getItem(chave);
      return v === null ? padrao : JSON.parse(v);
    } catch (e) { return padrao; }
  }
  function gravar(chave, valor) {
    try { localStorage.setItem(chave, JSON.stringify(valor)); } catch (e) { /* modo privado */ }
  }

  var estado = {
    carrinho: (ler(CHAVE_CARRINHO, []) || []).filter(function (id, i, lista) {
      return porId[id] && lista.indexOf(id) === i;
    }),
    nome: ler(CHAVE_NOME, '') || '',
    etapa: ler(CHAVE_ETAPA, 1) || 1,
    filtro: 'Todos'
  };

  function itensCarrinho() {
    return estado.carrinho.map(function (id) { return porId[id]; });
  }
  function totalCarrinho() {
    return itensCarrinho().reduce(function (soma, p) { return soma + p.centavos; }, 0);
  }
  function noCarrinho(id) { return estado.carrinho.indexOf(id) !== -1; }

  function salvarCarrinho() {
    gravar(CHAVE_CARRINHO, estado.carrinho);
  }
  function definirEtapa(n) {
    estado.etapa = n;
    gravar(CHAVE_ETAPA, n);
  }

  function adicionar(id) {
    if (noCarrinho(id) || !porId[id]) return;
    estado.carrinho.push(id);
    salvarCarrinho();
    definirEtapa(1);
    atualizarTudo();
    avisar('✓ Adicionado ao carrinho');
    animarBarra();
  }
  function remover(id) {
    estado.carrinho = estado.carrinho.filter(function (x) { return x !== id; });
    salvarCarrinho();
    definirEtapa(1);
    atualizarTudo();
    if (!painelAberto) avisar('Removido do carrinho');
  }
  function esvaziar() {
    estado.carrinho = [];
    salvarCarrinho();
    definirEtapa(1);
    atualizarTudo();
  }

  /* ------------------------------------------------------------------------
     ATALHOS DE DOM
     ------------------------------------------------------------------------ */
  function $(id) { return document.getElementById(id); }
  function texto(id, valor) { $(id).textContent = valor; }

  /* ------------------------------------------------------------------------
     TEXTOS FIXOS DA PÁGINA
     ------------------------------------------------------------------------ */
  function preencherTextos() {
    document.title = T.titulo;
    texto('titulo', T.titulo);
    texto('mensagem', T.mensagem);
    texto('botao-escolher', T.botaoEscolher);
    texto('como-titulo', T.comoFuncionaTitulo);
    texto('observacao', T.observacao);
    texto('presentes-titulo', T.presentesTitulo);
    texto('presentes-subtitulo', T.presentesSubtitulo);
    texto('rodape-titulo', T.rodapeTitulo);
    texto('rodape-texto', T.rodape);

    $('passos').innerHTML = T.passos.map(function (p, i) {
      return '<li class="passo">' +
        '<span class="passo-icone" aria-hidden="true">' + escaparHtml(p.icone) + '</span>' +
        '<span class="passo-num">Passo ' + (i + 1) + '</span>' +
        '<span class="passo-texto">' + escaparHtml(p.texto) + '</span>' +
        '</li>';
    }).join('');
  }

  /* ------------------------------------------------------------------------
     FILTROS E LISTA
     ------------------------------------------------------------------------ */
  function montarFiltros() {
    var opcoes = [{ nome: 'Todos', emoji: '✨' }].concat(categorias);
    $('filtros').innerHTML = opcoes.map(function (c) {
      return '<button type="button" class="filtro" data-filtro="' + escaparHtml(c.nome) + '" aria-pressed="false">' +
        '<span aria-hidden="true">' + escaparHtml(c.emoji) + '</span> ' + escaparHtml(c.nome) + '</button>';
    }).join('');
  }

  function montarLista() {
    $('lista').innerHTML = categorias.map(function (c) {
      var itens = presentes.filter(function (p) { return p.categoria === c.nome; });
      if (!itens.length) return '';
      var idTitulo = 'cat-' + criarId(c.nome);
      return '<section class="categoria" data-categoria="' + escaparHtml(c.nome) + '" aria-labelledby="' + idTitulo + '">' +
        '<h3 class="categoria-titulo" id="' + idTitulo + '"><span aria-hidden="true">' + escaparHtml(c.emoji) + '</span> ' + escaparHtml(c.nome) + '</h3>' +
        '<ul class="cards">' + itens.map(montarCard).join('') + '</ul>' +
        '</section>';
    }).join('');
  }

  function montarCard(p) {
    return '<li class="card" data-id="' + p.id + '">' +
      '<span class="card-emoji" aria-hidden="true">' + escaparHtml(p.emoji) + '</span>' +
      '<div class="card-info">' +
        '<p class="card-nome">' + escaparHtml(p.nome) + '</p>' +
        '<p class="card-valor">' + formatarReais(p.centavos) + '</p>' +
      '</div>' +
      '<p class="card-status" aria-hidden="true">✓ Está no seu carrinho</p>' +
      '<button type="button" class="btn card-botao" data-id="' + p.id + '"></button>' +
      '</li>';
  }

  function atualizarFiltros() {
    Array.prototype.forEach.call(document.querySelectorAll('.filtro'), function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-filtro') === estado.filtro));
    });
    Array.prototype.forEach.call(document.querySelectorAll('.categoria'), function (s) {
      s.hidden = !(estado.filtro === 'Todos' || s.getAttribute('data-categoria') === estado.filtro);
    });
  }

  function atualizarCards() {
    Array.prototype.forEach.call(document.querySelectorAll('.card'), function (card) {
      var id = card.getAttribute('data-id');
      var p = porId[id];
      var dentro = noCarrinho(id);
      var botao = card.querySelector('.card-botao');
      card.classList.toggle('no-carrinho', dentro);
      botao.classList.toggle('btn-principal', !dentro);
      botao.classList.toggle('btn-contorno', dentro);
      botao.innerHTML = dentro
        ? '<span aria-hidden="true">✕</span> Remover'
        : '<span aria-hidden="true">+</span> Adicionar';
      botao.setAttribute('aria-label', (dentro ? 'Remover do carrinho: ' : 'Adicionar ao carrinho: ') + p.nome + ', ' + formatarReais(p.centavos));
    });
  }

  /* ------------------------------------------------------------------------
     BOTÃO FIXO DO CARRINHO
     ------------------------------------------------------------------------ */
  function atualizarBarra() {
    var qtd = estado.carrinho.length;
    var barra = $('barra-carrinho');
    texto('barra-qtd', qtd === 0 ? 'Carrinho vazio' : qtd + (qtd === 1 ? ' presente' : ' presentes'));
    texto('barra-total', formatarReais(totalCarrinho()));
    barra.classList.toggle('vazio', qtd === 0);
    barra.setAttribute('aria-label', 'Abrir carrinho: ' +
      (qtd === 0 ? 'vazio' : qtd + (qtd === 1 ? ' presente' : ' presentes') + ', total ' + formatarReais(totalCarrinho())));
  }

  function animarBarra() {
    var barra = $('barra-carrinho');
    barra.classList.remove('pulo');
    void barra.offsetWidth; // reinicia a animação
    barra.classList.add('pulo');
  }

  /* ------------------------------------------------------------------------
     PAINEL DO CARRINHO (3 etapas)
     ------------------------------------------------------------------------ */
  var painelAberto = false;
  var focoAntes = null;

  function abrirPainel() {
    focoAntes = document.activeElement;
    painelAberto = true;
    esconderAviso();
    if (!estado.carrinho.length || (estado.etapa > 1 && !estado.nome.trim())) definirEtapa(1);
    $('painel').hidden = false;
    $('painel-fundo').hidden = false;
    document.body.classList.add('painel-aberto');
    renderizarPainel();
    requestAnimationFrame(function () { $('painel').classList.add('visivel'); $('painel-fundo').classList.add('visivel'); });
  }

  function fecharPainel() {
    painelAberto = false;
    $('painel').classList.remove('visivel');
    $('painel-fundo').classList.remove('visivel');
    $('painel').hidden = true;
    $('painel-fundo').hidden = true;
    document.body.classList.remove('painel-aberto');
    var alvo = focoAntes && document.body.contains(focoAntes) ? focoAntes : $('barra-carrinho');
    alvo.focus();
  }

  function irPara(etapa) {
    esconderAviso();
    definirEtapa(etapa);
    renderizarPainel();
    $('painel-corpo').scrollTop = 0;
  }

  function listaItensHtml(comRemover) {
    return '<ul class="itens">' + itensCarrinho().map(function (p) {
      return '<li class="item">' +
        '<span class="item-emoji" aria-hidden="true">' + escaparHtml(p.emoji) + '</span>' +
        '<span class="item-nome">' + escaparHtml(p.nome) + '</span>' +
        '<span class="item-valor">' + formatarReais(p.centavos) + '</span>' +
        (comRemover
          ? '<button type="button" class="item-remover" data-remover="' + p.id + '" aria-label="Remover ' + escaparHtml(p.nome) + '">Remover</button>'
          : '') +
        '</li>';
    }).join('') + '</ul>';
  }

  function totalHtml(destaque) {
    return '<div class="total' + (destaque ? ' total-destaque' : '') + '">' +
      '<span class="total-rotulo">' + (destaque ? 'Valor do Pix' : 'Total') + '</span>' +
      '<span class="total-valor">' + formatarReais(totalCarrinho()) + '</span>' +
      '</div>';
  }

  function renderizarPainel() {
    var etapa = estado.etapa;
    var vazio = estado.carrinho.length === 0;
    var corpo = $('painel-corpo');
    var rodape = $('painel-rodape');

    $('painel-voltar').hidden = etapa === 1 || vazio;
    $('etapas').hidden = vazio;
    Array.prototype.forEach.call($('etapas').children, function (li) {
      var n = Number(li.getAttribute('data-etapa'));
      li.classList.toggle('atual', n === etapa);
      li.classList.toggle('feita', n < etapa);
      if (n === etapa) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
    });

    if (vazio) {
      texto('painel-titulo', 'Seu carrinho');
      corpo.innerHTML =
        '<div class="vazio-caixa">' +
          '<p class="vazio-emoji" aria-hidden="true">🛒</p>' +
          '<p>Seu carrinho está vazio.</p>' +
          '<p class="dica">Escolha um presente na lista e toque em “Adicionar”.</p>' +
        '</div>';
      rodape.innerHTML = '<button type="button" class="btn btn-principal btn-grande" data-acao="ver-presentes">Ver presentes</button>';
      focarTitulo();
      return;
    }

    if (etapa === 1) {
      texto('painel-titulo', 'Revise seus presentes');
      corpo.innerHTML =
        listaItensHtml(true) +
        '<div class="campo">' +
          '<label for="nome-convidado" class="campo-rotulo">Seu nome</label>' +
          '<p class="dica" id="nome-dica">Para a Gi saber quem enviou o presente.</p>' +
          '<input type="text" id="nome-convidado" class="campo-entrada" autocomplete="name" required ' +
            'aria-describedby="nome-dica nome-erro" value="' + escaparHtml(estado.nome) + '">' +
          '<p class="campo-erro" id="nome-erro" hidden>Por favor, escreva seu nome para continuar.</p>' +
        '</div>';
      rodape.innerHTML =
        '<p class="rodape-total">Total: ' + valorHtml(totalCarrinho()) + '</p>' +
        '<button type="button" class="btn btn-principal btn-grande" data-acao="ir-pix">Continuar para o Pix ›</button>';
    }

    if (etapa === 2) {
      var total = totalCarrinho();
      texto('painel-titulo', 'Pagar com Pix');
      corpo.innerHTML =
        totalHtml(true) +
        '<p class="explica">Abra o app onde você faz Pix, escolha pagar com <strong>chave Pix</strong>, ' +
          'cole a chave abaixo e digite o valor de ' + valorHtml(total) + '.</p>' +

        '<div class="pix-caixa">' +
          '<h3 class="pix-titulo">Chave Pix (' + escaparHtml(CONFIG.pix.tipoChave || 'chave') + ')</h3>' +
          '<p class="pix-chave">' + escaparHtml(CONFIG.pix.chave) + '</p>' +
          '<button type="button" class="btn btn-principal btn-grande" data-copiar="chave">📋 Copiar chave</button>' +
          '<p class="dica">Quem recebe: <strong>' + escaparHtml(CONFIG.pix.nomeRecebedor) + '</strong></p>' +
        '</div>' +

        '<details class="resumo">' +
          '<summary>Ver os presentes (' + estado.carrinho.length + ')</summary>' +
          listaItensHtml(false) +
        '</details>';
      rodape.innerHTML = '<button type="button" class="btn btn-principal btn-grande" data-acao="ir-avisar">Já fiz o Pix, finalizar ›</button>';
    }

    if (etapa === 3) {
      var mensagem = montarMensagem(CONFIG.whatsapp.mensagem, estado.nome.trim(), itensCarrinho(), totalCarrinho());
      texto('painel-titulo', 'Avisar a Gi');
      corpo.innerHTML =
        '<div class="obrigado">' +
          '<p class="obrigado-emoji" aria-hidden="true">💛</p>' +
          '<p class="obrigado-titulo">Que carinho, ' + escaparHtml(estado.nome.trim()) + '!</p>' +
          '<p>Agora falta só avisar a Gi do seu presente.</p>' +
        '</div>' +
        '<a class="btn btn-whatsapp btn-grande" href="' + escaparHtml(linkWhatsApp(CONFIG.whatsapp.numero, mensagem)) + '" ' +
          'target="_blank" rel="noopener" data-acao="whatsapp">' +
          '<svg viewBox="0 0 24 24" aria-hidden="true" class="icone-wpp"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z"/></svg>' +
          'Enviar mensagem no WhatsApp</a>' +
        '<div class="passo-wpp">' +
          '<p><strong>Importante:</strong> o WhatsApp vai abrir com a mensagem já escrita. ' +
          'Lá dentro, toque no botão de <strong>enviar ➤</strong> para a mensagem chegar até a Gi.</p>' +
        '</div>' +
        '<details class="resumo">' +
          '<summary>Ver a mensagem que será enviada</summary>' +
          '<p class="previa">' + escaparHtml(mensagem).replace(/\n/g, '<br>') + '</p>' +
        '</details>';
      rodape.innerHTML =
        '<p class="dica centro">Já enviou a mensagem? Toque em Concluir.</p>' +
        '<button type="button" class="btn btn-contorno btn-grande" data-acao="concluir">Concluir</button>';
    }

    focarTitulo();
  }

  function focarTitulo() {
    if (painelAberto) $('painel-titulo').focus({ preventScroll: true });
  }

  function validarNome() {
    var campoNome = $('nome-convidado');
    var erro = $('nome-erro');
    estado.nome = campoNome.value;
    gravar(CHAVE_NOME, estado.nome);
    var ok = estado.nome.trim().length > 0;
    erro.hidden = ok;
    campoNome.setAttribute('aria-invalid', String(!ok));
    if (!ok) { esconderAviso(); campoNome.focus(); }
    return ok;
  }

  /* ------------------------------------------------------------------------
     COPIAR PARA A ÁREA DE TRANSFERÊNCIA
     ------------------------------------------------------------------------ */
  function copiarTexto(valor) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(valor).catch(function () { return copiarAntigo(valor); });
    }
    return new Promise(function (ok, falha) { copiarAntigo(valor) ? ok() : falha(); });
  }
  function copiarAntigo(valor) {
    var area = document.createElement('textarea');
    area.value = valor;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.top = '0';
    area.style.opacity = '0';
    $('painel').appendChild(area);
    area.select();
    area.setSelectionRange(0, valor.length);
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    area.parentNode.removeChild(area);
    if (!ok) throw new Error('não copiou');
    return true;
  }

  function copiar(botao) {
    var total = formatarReais(totalCarrinho());
    var valor = CONFIG.pix.chave;
    var original = botao.innerHTML;
    copiarTexto(valor).then(function () {
      botao.innerHTML = '✓ Copiado!';
      botao.classList.add('copiado');
      avisar('Chave copiada! Lembre de digitar o valor ' + total + '.');
      setTimeout(function () { botao.innerHTML = original; botao.classList.remove('copiado'); }, 2500);
      botao.focus();
    }).catch(function () {
      avisar('Não deu para copiar sozinho. Toque e segure no texto para copiar.');
    });
  }

  /* ------------------------------------------------------------------------
     AVISO RÁPIDO (toast)
     ------------------------------------------------------------------------ */
  var timerAviso;
  function avisar(mensagem) {
    var aviso = $('aviso');
    aviso.textContent = mensagem;
    aviso.classList.add('visivel');
    clearTimeout(timerAviso);
    timerAviso = setTimeout(esconderAviso, 3000);
  }
  function esconderAviso() {
    clearTimeout(timerAviso);
    $('aviso').classList.remove('visivel');
  }

  /* ------------------------------------------------------------------------
     EVENTOS
     ------------------------------------------------------------------------ */
  function atualizarTudo() {
    atualizarCards();
    atualizarBarra();
    if (painelAberto) renderizarPainel();
  }

  function ligarEventos() {
    $('filtros').addEventListener('click', function (e) {
      var b = e.target.closest('.filtro');
      if (!b) return;
      estado.filtro = b.getAttribute('data-filtro');
      atualizarFiltros();
    });

    $('lista').addEventListener('click', function (e) {
      var b = e.target.closest('.card-botao');
      if (!b) return;
      var id = b.getAttribute('data-id');
      if (noCarrinho(id)) remover(id); else adicionar(id);
    });

    $('barra-carrinho').addEventListener('click', abrirPainel);
    $('painel-fechar').addEventListener('click', fecharPainel);
    $('painel-fundo').addEventListener('click', fecharPainel);
    $('painel-voltar').addEventListener('click', function () { irPara(Math.max(1, estado.etapa - 1)); });

    $('painel').addEventListener('input', function (e) {
      if (e.target.id === 'nome-convidado') {
        estado.nome = e.target.value;
        gravar(CHAVE_NOME, estado.nome);
        if (estado.nome.trim()) { $('nome-erro').hidden = true; e.target.setAttribute('aria-invalid', 'false'); }
      }
    });
    $('painel').addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && e.target.id === 'nome-convidado') {
        e.preventDefault();
        if (validarNome()) irPara(2);
      }
    });

    $('painel').addEventListener('click', function (e) {
      var alvo = e.target.closest('[data-remover], [data-acao], [data-copiar]');
      if (!alvo) return;
      if (alvo.hasAttribute('data-remover')) { remover(alvo.getAttribute('data-remover')); return; }
      if (alvo.hasAttribute('data-copiar')) { copiar(alvo); return; }
      var acao = alvo.getAttribute('data-acao');
      if (acao === 'ir-pix' && validarNome()) irPara(2);
      if (acao === 'ir-avisar') irPara(3);
      if (acao === 'ver-presentes') { fecharPainel(); $('presentes-titulo').focus(); $('presentes').scrollIntoView(); }
      if (acao === 'concluir') {
        esvaziar();
        fecharPainel();
        avisar('Que presente lindo! 💛 A Gi vai amar.');
      }
    });

    document.addEventListener('keydown', function (e) {
      if (!painelAberto) return;
      if (e.key === 'Escape') { e.preventDefault(); fecharPainel(); return; }
      if (e.key === 'Tab') prenderFoco(e);
    });

    // Se o carrinho for alterado em outra aba, mantém tudo igual
    window.addEventListener('storage', function (e) {
      if (e.key === CHAVE_CARRINHO) {
        estado.carrinho = (ler(CHAVE_CARRINHO, []) || []).filter(function (id) { return porId[id]; });
        estado.etapa = ler(CHAVE_ETAPA, 1) || 1;
        atualizarTudo();
      }
    });
  }

  // Mantém o Tab dentro do painel enquanto ele estiver aberto
  function prenderFoco(e) {
    var focaveis = Array.prototype.filter.call(
      $('painel').querySelectorAll('button, a[href], input, textarea, summary, [tabindex]:not([tabindex="-1"])'),
      function (el) { return !el.disabled && el.offsetParent !== null; }
    );
    if (!focaveis.length) return;
    var primeiro = focaveis[0];
    var ultimo = focaveis[focaveis.length - 1];
    var atual = document.activeElement;
    var dentro = $('painel').contains(atual);
    if (e.shiftKey && (atual === primeiro || !dentro || atual === $('painel-titulo'))) {
      e.preventDefault(); ultimo.focus();
    } else if (!e.shiftKey && (atual === ultimo || !dentro)) {
      e.preventDefault(); primeiro.focus();
    }
  }

  /* ------------------------------------------------------------------------
     INÍCIO
     ------------------------------------------------------------------------ */
  preencherTextos();
  montarFiltros();
  montarLista();
  atualizarFiltros();
  atualizarCards();
  atualizarBarra();
  ligarEventos();
})();
