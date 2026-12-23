/* =========================================================
   Dra. Mirelle Leite — interações
   Vanilla JS, sem dependências.
   ========================================================= */
(function () {
  'use strict';

  var WPP = '5588992274857';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------------------------------------------------
     0. Ano no rodapé
     --------------------------------------------------------- */
  var ano = document.getElementById('ano');
  if (ano) ano.textContent = new Date().getFullYear();

  /* ---------------------------------------------------------
     1. Links de WhatsApp com mensagem por seção de origem
        + dataLayer (GTM)
     --------------------------------------------------------- */
  var MENSAGENS = {
    header:    'Olá! Vim pelo site e quero agendar uma avaliação.',
    hero:      'Olá! Vi o anúncio e quero agendar uma avaliação.',
    areas:     'Olá! Vi os procedimentos no site e quero tirar uma dúvida.',
    consulta:  'Olá! Quero agendar minha primeira consulta.',
    faq:       'Olá! Vim pelo site e tenho uma dúvida antes de agendar.',
    contato:   'Olá! Quero agendar uma consulta em Juazeiro do Norte.',
    footer:    'Olá! Vim pelo site e quero agendar uma consulta.',
    flutuante: 'Olá! Vi o anúncio e quero agendar uma avaliação.',
    barra:     'Olá! Vi o anúncio e quero agendar uma avaliação.'
  };

  window.dataLayer = window.dataLayer || [];
  function track(evento, origem) {
    window.dataLayer.push({ event: evento, origem: origem || '' });
  }

  [].forEach.call(document.querySelectorAll('[data-whatsapp]'), function (el) {
    var origem = el.getAttribute('data-whatsapp');
    var msg = MENSAGENS[origem] || MENSAGENS.hero;
    el.setAttribute('href', 'https://wa.me/' + WPP + '?text=' + encodeURIComponent(msg));
    el.setAttribute('target', '_blank');
    el.setAttribute('rel', 'noopener');
    el.addEventListener('click', function () { track('clique_whatsapp', origem); });
  });

  [].forEach.call(document.querySelectorAll('[data-track]'), function (el) {
    el.addEventListener('click', function () {
      track('clique_' + el.getAttribute('data-track'), 'site');
    });
  });

  /* ---------------------------------------------------------
     2. Header camaleão + barra de progresso de leitura
     --------------------------------------------------------- */
  var header = document.getElementById('site-header');
  var secoes = document.querySelectorAll('[data-contrast]');
  var root = document.documentElement;

  var TEMAS = {
    dark:   { bg: 'rgba(42,23,9,.94)',   fg: '#F0EAD4', line: 'rgba(215,181,119,.18)', btnBg: '#8E5528', btnFg: '#ffffff' },
    light:  { bg: 'rgba(250,247,239,.94)', fg: '#3D220F', line: 'rgba(227,217,195,.9)',  btnBg: '#8E5528', btnFg: '#ffffff' },
    cream:  { bg: 'rgba(240,234,212,.95)', fg: '#3D220F', line: 'rgba(214,201,170,.9)',  btnBg: '#8E5528', btnFg: '#ffffff' },
    accent: { bg: 'rgba(142,85,40,.96)',  fg: '#ffffff', line: 'rgba(215,181,119,.4)',  btnBg: '#F0EAD4', btnFg: '#5D2914' }
  };

  function aplicarTema(nome) {
    var t = TEMAS[nome] || TEMAS.light;
    var escuro = (nome === 'dark' || nome === 'accent');
    header.setAttribute('data-header', escuro ? 'dark' : 'light');
    header.style.setProperty('--header-bg', window.scrollY > 24 ? t.bg : 'transparent');
    header.style.setProperty('--header-fg', t.fg);
    header.style.setProperty('--header-line', window.scrollY > 24 ? t.line : 'transparent');
    header.style.setProperty('--header-btn-bg', t.btnBg);
    header.style.setProperty('--header-btn-fg', t.btnFg);
  }

  var temaAtual = 'dark';

  function atualizarHeader() {
    var alturaHeader = header.offsetHeight + 4;
    var encontrada = null;
    for (var i = 0; i < secoes.length; i++) {
      var r = secoes[i].getBoundingClientRect();
      if (r.top <= alturaHeader && r.bottom > alturaHeader) encontrada = secoes[i];
    }
    var novo = encontrada ? encontrada.getAttribute('data-contrast') : 'dark';
    temaAtual = novo;
    aplicarTema(novo);
    header.classList.toggle('is-stuck', window.scrollY > 24);

    // barra de progresso (0 a 1)
    var altura = document.documentElement.scrollHeight - window.innerHeight;
    var progresso = altura > 0 ? Math.min(1, Math.max(0, window.scrollY / altura)) : 0;
    header.style.setProperty('--page-progress', progresso.toFixed(4));

    // botão flutuante após ~40% de rolagem
    if (flutuante) flutuante.classList.toggle('is-visible', progresso > 0.4);
  }

  var flutuante = document.getElementById('floatWpp');
  var ticking = false;
  window.addEventListener('scroll', function () {
    if (!ticking) {
      window.requestAnimationFrame(function () { atualizarHeader(); ticking = false; });
      ticking = true;
    }
  }, { passive: true });
  window.addEventListener('resize', atualizarHeader);
  atualizarHeader();

  /* ---------------------------------------------------------
     3. Menu mobile
     --------------------------------------------------------- */
  var burger = document.getElementById('burger');
  var menu = document.getElementById('menu');
  if (burger && menu) {
    burger.addEventListener('click', function () {
      var aberto = burger.getAttribute('aria-expanded') === 'true';
      burger.setAttribute('aria-expanded', String(!aberto));
      menu.classList.toggle('is-open', !aberto);
    });
    [].forEach.call(menu.querySelectorAll('a'), function (a) {
      a.addEventListener('click', function () {
        burger.setAttribute('aria-expanded', 'false');
        menu.classList.remove('is-open');
      });
    });
  }

  /* ---------------------------------------------------------
     4. Reveal no scroll (com stagger via --reveal-delay)
     --------------------------------------------------------- */
  var revelador = new IntersectionObserver(function (entradas) {
    entradas.forEach(function (e) {
      if (e.isIntersecting) {
        e.target.classList.add('is-visible');
        revelador.unobserve(e.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

  [].forEach.call(document.querySelectorAll('.reveal'), function (el) { revelador.observe(el); });

  /* ---------------------------------------------------------
     5. Line reveal — títulos linha a linha
        As linhas são definidas pelos <br> do HTML, o que mantém
        o efeito estável em qualquer largura de tela.
     --------------------------------------------------------- */
  [].forEach.call(document.querySelectorAll('[data-lines]'), function (titulo) {
    var partes = titulo.innerHTML.split(/<br\s*\/?>/i);
    if (partes.length < 2) return;
    titulo.innerHTML = partes.map(function (parte, i) {
      return '<span class="line-reveal"><span style="--line-delay:' + (i * 120) + 'ms">' + parte + '</span></span>';
    }).join('');
  });

  var leitor = new IntersectionObserver(function (entradas) {
    entradas.forEach(function (e) {
      if (e.isIntersecting) {
        e.target.classList.add('is-readable');
        leitor.unobserve(e.target);
      }
    });
  }, { threshold: 0.2 });
  [].forEach.call(document.querySelectorAll('[data-lines]'), function (t) { leitor.observe(t); });

  /* ---------------------------------------------------------
     6. Assemble — entrada do hero após o load
     --------------------------------------------------------- */
  var assembleDelays = document.querySelectorAll('.hero [data-assemble]');
  [].forEach.call(assembleDelays, function (el, i) {
    el.style.setProperty('--assemble-delay', (i * 70) + 'ms');
  });
  function montar() {
    requestAnimationFrame(function () {
      document.body.classList.remove('assembly-ready');
    });
  }
  if (document.readyState === 'complete') montar();
  else window.addEventListener('load', montar);
  setTimeout(montar, 1600); // garantia caso alguma imagem demore

  /* ---------------------------------------------------------
     7. Flip cards 3D — clique, toque e teclado
     --------------------------------------------------------- */
  [].forEach.call(document.querySelectorAll('.flip-card'), function (card) {
    function virar(estado) {
      card.classList.toggle('is-flipped', estado);
      [].forEach.call(card.querySelectorAll('.flip-toggle'), function (b, i) {
        b.setAttribute('aria-pressed', String(i === 0 ? estado : !estado));
      });
      if (estado) track('abriu_card_area', card.querySelector('h3').textContent.trim());
    }
    [].forEach.call(card.querySelectorAll('.flip-toggle'), function (botao) {
      botao.addEventListener('click', function (ev) {
        ev.stopPropagation();
        virar(!card.classList.contains('is-flipped'));
      });
    });
    card.addEventListener('click', function (ev) {
      if (ev.target.closest('a, button')) return;
      virar(!card.classList.contains('is-flipped'));
    });
    card.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && card.classList.contains('is-flipped')) virar(false);
    });
  });

  /* ---------------------------------------------------------
     8. Ecossistema orbital (desktop) / lista (mobile)
     --------------------------------------------------------- */
  var ECO = [
    { t: 'Respiração nasal', d: 'O nariz aquece, umidifica e filtra o ar que chega aos pulmões. Por isso a avaliação estética nunca acontece separada da avaliação funcional.' },
    { t: 'Sono e ronco', d: 'A dificuldade para respirar pelo nariz pode aparecer como ronco e sono pouco reparador. É um dado que entra na conversa da consulta.' },
    { t: 'Olfato', d: 'O olfato depende da passagem de ar pelas fossas nasais, e faz parte do exame otorrinolaringológico.' },
    { t: 'Proporção do rosto', d: 'Nariz, queixo e olhar se influenciam. Mudar um traço altera a leitura do conjunto — por isso o rosto é avaliado inteiro.' },
    { t: 'Sua expressão', d: 'O objetivo não é apagar traços, e sim preservar o que te identifica quando você fala, ri e se emociona.' },
    { t: 'Rotina e recuperação', d: 'O pós-operatório pede tempo. Trabalho, viagens e compromissos entram no planejamento da data da cirurgia.' },
    { t: 'Saúde geral', d: 'Medicamentos em uso, alergias e condições de saúde são avaliados antes de qualquer indicação cirúrgica.' },
    { t: 'Acompanhamento', d: 'O resultado se define ao longo de meses. Os retornos existem para acompanhar a cicatrização de perto.' }
  ];

  var stage = document.querySelector('.eco-stage');
  var listaEco = document.querySelector('.eco-list');

  if (stage && listaEco) {
    var gLines = stage.querySelector('.eco-lines');
    var nodes = stage.querySelector('.eco-nodes');
    var centro = stage.querySelector('.eco-center');
    var cN = stage.querySelector('.eco-center-n');
    var cT = stage.querySelector('.eco-center-title');
    var cD = stage.querySelector('.eco-center-text');
    var CX = 500, CY = 310, RX = 410, RY = 260;
    var botoesNode = [];
    var linhas = [];

    ECO.forEach(function (item, i) {
      var ang = (-90 + i * 45) * Math.PI / 180;
      var x = CX + RX * Math.cos(ang);
      var y = CY + RY * Math.sin(ang);
      var num = ('0' + (i + 1)).slice(-2);

      // linha do centro até o nó
      var ln = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      ln.setAttribute('x1', CX); ln.setAttribute('y1', CY);
      ln.setAttribute('x2', x);  ln.setAttribute('y2', y);
      gLines.appendChild(ln);
      linhas.push(ln);

      // nó HTML posicionado sobre o SVG
      var b = document.createElement('button');
      b.className = 'eco-node';
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
      b.setAttribute('data-ecosystem', num);
      b.setAttribute('data-title', item.t);
      b.setAttribute('data-description', item.d);
      b.style.left = (x / 1000 * 100) + '%';
      b.style.top = (y / 620 * 100) + '%';
      b.innerHTML = '<b>' + num + '</b>' + item.t;
      nodes.appendChild(b);
      botoesNode.push(b);

      // versão mobile em lista
      var li = document.createElement('li');
      li.innerHTML =
        '<button type="button" aria-expanded="' + (i === 0) + '"><span>' + num + '</span>' + item.t + '</button>' +
        '<div class="eco-body">' + item.d + '</div>';
      if (i === 0) li.classList.add('is-open');
      listaEco.appendChild(li);
      li.querySelector('button').addEventListener('click', function () {
        var aberto = li.classList.contains('is-open');
        [].forEach.call(listaEco.children, function (outro) {
          outro.classList.remove('is-open');
          outro.querySelector('button').setAttribute('aria-expanded', 'false');
        });
        if (!aberto) {
          li.classList.add('is-open');
          li.querySelector('button').setAttribute('aria-expanded', 'true');
          track('abriu_ecossistema', item.t);
        }
      });
    });

    function selecionar(i) {
      botoesNode.forEach(function (b, j) { b.setAttribute('aria-selected', String(i === j)); });
      linhas.forEach(function (l, j) {
        l.classList.remove('is-active');
        if (i === j) { void l.getBoundingClientRect(); l.classList.add('is-active'); }
      });
      centro.classList.add('is-fading');
      setTimeout(function () {
        cN.textContent = ('0' + (i + 1)).slice(-2);
        cT.textContent = ECO[i].t;
        cD.textContent = ECO[i].d;
        centro.classList.remove('is-fading');
      }, reduced ? 0 : 200);
    }

    botoesNode.forEach(function (b, i) {
      b.addEventListener('click', function () { selecionar(i); track('abriu_ecossistema', ECO[i].t); });
      b.addEventListener('keydown', function (ev) {
        var alvo = null;
        if (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') alvo = (i + 1) % ECO.length;
        if (ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') alvo = (i - 1 + ECO.length) % ECO.length;
        if (alvo !== null) { ev.preventDefault(); botoesNode[alvo].focus(); selecionar(alvo); }
      });
    });

    selecionar(0);
  }

  /* ---------------------------------------------------------
     8b. Mapa — se o iframe não carregar (bloqueio de CSP do
         ambiente de preview), mostra o cartão de endereço.
     --------------------------------------------------------- */
  var mapaFrame = document.getElementById('mapaFrame');
  var mapaFallback = document.getElementById('mapaFallback');
  if (mapaFrame && mapaFallback) {
    var carregou = false;
    mapaFrame.addEventListener('load', function () {
      carregou = true;
      mapaFallback.hidden = true;
    });
    setTimeout(function () { if (!carregou) mapaFallback.hidden = false; }, 3000);
  }

  /* ---------------------------------------------------------
     9. FAQ — apenas um aberto por vez + evento no GTM
     --------------------------------------------------------- */
  var perguntas = document.querySelectorAll('details[data-faq]');
  [].forEach.call(perguntas, function (d) {
    d.addEventListener('toggle', function () {
      if (!d.open) return;
      [].forEach.call(perguntas, function (outra) { if (outra !== d) outra.open = false; });
      var q = d.querySelector('summary');
      track('abriu_faq', q ? q.textContent.trim() : '');
    });
  });

})();
