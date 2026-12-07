/* Central do Workshop Projeto de Primeira + IA · Ed. 9
   Comportamentos compartilhados. Cada bloco só roda se o elemento existir na página.
   Horários sempre no fuso de Brasília (-03:00). */
(function () {
  'use strict';

  var doc = document;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Evento ----------
     "abre" = quando o atalho do WordPress passa a levar ao Zoom (8h).
     "fecha" = quando o atalho deixa de levar ao Zoom (23h59). Mesmos valores das salas de espera. */
  var EVENTO = {
    dia1: { abre: Date.parse('2027-01-23T08:00:00-03:00'), fecha: Date.parse('2027-01-23T23:59:00-03:00') },
    dia2: { abre: Date.parse('2027-01-24T08:00:00-03:00'), fecha: Date.parse('2027-01-24T23:59:00-03:00') }
  };

  /* Venda da gravação da Ed.9: o aviso some sozinho na sexta, 22/01, às 23h59 (Brasília).
     Para desligar antes, troque por null. */
  var GRAVACAO_FIM = Date.parse('2027-01-22T23:59:00-03:00');

  function faseAtual(agora) {
    if (agora < EVENTO.dia1.abre) return 'antes';
    if (agora < EVENTO.dia1.fecha) return 'dia1';
    if (agora < EVENTO.dia2.abre) return 'intervalo';
    if (agora < EVENTO.dia2.fecha) return 'dia2';
    return 'depois';
  }

  function dois(n) { return (n < 10 ? '0' : '') + n; }

  /* ---------- Topo: linha fina ao rolar ---------- */
  function initTopbar() {
    var bar = doc.querySelector('.topbar');
    if (!bar) return;
    var ticking = false;
    function update() { bar.classList.toggle('is-scrolled', window.scrollY > 8); ticking = false; }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
    }, { passive: true });
    update();
  }

  /* ---------- Cartão de status (hub) ---------- */
  function initStatus() {
    var box = doc.querySelector('[data-status]');
    if (!box) return;
    var blocos = box.querySelectorAll('[data-fase]');
    var clock = box.querySelector('[data-clock]');
    var timer = null;

    function pinta(alvo) {
      if (!clock) return;
      var falta = Math.max(0, alvo - Date.now());
      // Arredonda para cima: faltando 30 s ainda mostra "1 min", e o zero coincide com a abertura.
      var min = Math.ceil(falta / 60000);
      var d = Math.floor(min / 1440);
      var h = Math.floor((min % 1440) / 60);
      var m = min % 60;
      var celD = clock.querySelector('[data-u="d"]');
      celD.querySelector('.clock__num').textContent = d;
      celD.hidden = d === 0;
      clock.querySelector('[data-u="h"] .clock__num').textContent = dois(h);
      clock.querySelector('[data-u="m"] .clock__num').textContent = dois(m);
      clock.querySelector('[data-u="d"] .clock__lbl').textContent = d === 1 ? 'dia' : 'dias';
      clock.hidden = false;
    }

    function aplica() {
      var agora = Date.now();
      var fase = faseAtual(agora);
      blocos.forEach(function (b) { b.hidden = b.getAttribute('data-fase') !== fase; });
      if (fase === 'antes') pinta(EVENTO.dia1.abre);
      else if (fase === 'intervalo') pinta(EVENTO.dia2.abre);
      else if (clock) clock.hidden = true;
    }

    function agenda() {
      clearTimeout(timer);
      aplica();
      // Atualiza na virada de cada minuto (o relógio mostra minutos, não segundos)
      // ou no instante exato da próxima mudança de fase, o que vier antes.
      var agora = Date.now();
      var proxMinuto = 60000 - (agora % 60000);
      var viradas = [EVENTO.dia1.abre, EVENTO.dia1.fecha, EVENTO.dia2.abre, EVENTO.dia2.fecha]
        .map(function (t) { return t - agora; })
        .filter(function (ms) { return ms > 0; });
      var espera = Math.min.apply(null, [proxMinuto].concat(viradas));
      timer = setTimeout(agenda, espera + 50);
    }

    agenda();
    doc.addEventListener('visibilitychange', function () { if (!doc.hidden) agenda(); });
    window.addEventListener('pageshow', agenda);
  }

  /* ---------- Passos com progresso (hub) ---------- */
  function initSteps() {
    var lista = doc.querySelector('[data-steps]');
    if (!lista) return;
    var KEY = lista.getAttribute('data-steps');
    var itens = Array.prototype.slice.call(lista.querySelectorAll('[data-card]'));
    var cards = itens.map(function (li) { return li.getAttribute('data-card'); });
    var contador = doc.querySelector('[data-feitos]');
    var medidor = doc.getElementById('progress-track');
    var segs = medidor ? medidor.querySelectorAll('.meter__segs span') : [];

    function ler() {
      try { var v = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(v) ? v : []; }
      catch (e) { return []; }
    }
    function gravar(v) {
      try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { /* modo privado: segue só na tela */ }
    }
    var estado = ler();

    function pinta() {
      // Ignora itens que saíram da página mas ficaram salvos no navegador.
      var feitos = 0;
      itens.forEach(function (li, i) {
        var on = estado.indexOf(li.getAttribute('data-card')) !== -1;
        if (on) feitos += 1;
        li.classList.toggle('is-done', on);
        var btn = li.querySelector('.task__check');
        if (btn) btn.setAttribute('aria-pressed', on ? 'true' : 'false');
        if (segs[i]) segs[i].classList.toggle('is-on', on);
      });
      if (contador) contador.textContent = String(feitos);
      if (medidor) medidor.setAttribute('aria-valuenow', String(feitos));
    }

    lista.addEventListener('click', function (ev) {
      var btn = ev.target.closest('.task__check');
      if (!btn) return;
      var id = btn.closest('[data-card]').getAttribute('data-card');
      estado = estado.indexOf(id) === -1
        ? estado.concat([id])
        : estado.filter(function (c) { return c !== id; });
      gravar(estado);
      pinta();
    });

    pinta();
  }

  /* ---------- Depoimentos em faixa contínua ----------
     Duplica a lista (cópia escondida dos leitores de tela) e anda em loop.
     Para com mouse, foco, toque ou no botão. Com movimento reduzido vira rolagem manual. */
  function initMarquee() {
    var box = doc.querySelector('[data-marquee]');
    if (!box) return;
    var track = box.querySelector('.marquee__track');
    var btn = doc.querySelector('[data-marquee-toggle]');
    var originais = Array.prototype.slice.call(track.children);
    if (reduce || !originais.length) return;

    originais.forEach(function (li) {
      var copia = li.cloneNode(true);
      copia.setAttribute('aria-hidden', 'true');
      copia.querySelectorAll('img').forEach(function (img) { img.alt = ''; });
      track.appendChild(copia);
    });

    function mede() {
      var desloca = track.children[originais.length].offsetLeft - track.children[0].offsetLeft;
      track.style.setProperty('--marquee-shift', desloca + 'px');
      track.style.setProperty('--marquee-dur', Math.max(30, Math.round(desloca / 40)) + 's');
    }
    mede();
    window.addEventListener('resize', mede);

    if (btn) {
      btn.addEventListener('click', function () {
        var pausado = box.classList.toggle('is-paused');
        btn.setAttribute('aria-pressed', pausado ? 'true' : 'false');
        btn.setAttribute('aria-label', pausado ? 'Continuar os depoimentos' : 'Pausar os depoimentos');
      });
    }

    if ('IntersectionObserver' in window) {
      // Fora da tela, a faixa para (economiza bateria) e as imagens são carregadas
      // um pouco antes de a faixa aparecer, para nenhuma surgir em branco.
      var carregou = false;
      new IntersectionObserver(function (entries) {
        var visivel = entries[0].isIntersecting;
        box.classList.toggle('is-off', !visivel);
        if (visivel && !carregou) {
          carregou = true;
          track.querySelectorAll('img').forEach(function (img) { img.loading = 'eager'; });
        }
      }, { rootMargin: '300px 0px' }).observe(box);
    }
  }

  /* ---------- Aviso de venda da gravação ---------- */
  function initOferta() {
    var el = doc.querySelector('[data-oferta-gravacao]');
    if (!el) return;
    function aplica() { el.hidden = !(GRAVACAO_FIM && Date.now() < GRAVACAO_FIM); }
    aplica();
    // Some no minuto exato do fim das vendas, mesmo com a página aberta.
    var falta = GRAVACAO_FIM ? GRAVACAO_FIM - Date.now() : 0;
    if (falta > 0 && falta < 2147483647) setTimeout(aplica, falta + 500);
    doc.addEventListener('visibilitychange', function () { if (!doc.hidden) aplica(); });
  }

  /* ---------- Navegação por seções (central de links) ---------- */
  function initSpy() {
    var nav = doc.querySelector('[data-spy]');
    if (!nav) return;
    var links = Array.prototype.slice.call(nav.querySelectorAll('a[href^="#"]'));
    var alvos = links.map(function (a) { return doc.getElementById(a.getAttribute('href').slice(1)); });
    var marcado = null;
    var ticking = false;

    // Seção atual = a última cujo topo já passou de 40% da tela. Funciona mesmo
    // quando a pessoa salta direto para o meio da página (âncora, busca, voltar).
    function calcula() {
      ticking = false;
      var linha = window.innerHeight * 0.4;
      var atual = null;
      alvos.forEach(function (t) {
        if (t && t.offsetParent !== null && t.getBoundingClientRect().top <= linha) atual = t.id;
      });
      if (window.innerHeight + window.scrollY >= doc.documentElement.scrollHeight - 4) {
        var ultimo = alvos.filter(function (t) { return t && t.offsetParent !== null; }).pop();
        if (ultimo) atual = ultimo.id;
      }
      if (atual === marcado) return;
      marcado = atual;
      links.forEach(function (a) {
        var on = atual !== null && a.getAttribute('href') === '#' + atual;
        if (on) { a.setAttribute('aria-current', 'true'); } else { a.removeAttribute('aria-current'); }
        if (on && nav.scrollWidth > nav.clientWidth) {
          var r = a.getBoundingClientRect(), n = nav.getBoundingClientRect();
          if (r.left < n.left || r.right > n.right - 24) nav.scrollBy({ left: r.left - n.left - 16, behavior: reduce ? 'auto' : 'smooth' });
        }
      });
    }
    // Atalho para seção que sumiu (muro de acesso, modo #alunos) some junto.
    // Feito em JS para funcionar também em iPhones sem suporte a :has().
    function sincroniza() {
      var algum = false;
      links.forEach(function (a, i) {
        var some = !alvos[i] || alvos[i].offsetParent === null;
        a.hidden = some;
        if (!some) algum = true;
      });
      nav.hidden = !algum;
      marcado = undefined;
      calcula();
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(calcula); }
    }, { passive: true });
    window.addEventListener('resize', calcula);
    if ('MutationObserver' in window) {
      var mo = new MutationObserver(sincroniza);
      ['conteudo', 'muro'].concat(alvos.map(function (t) { return t && t.id; })).forEach(function (id) {
        var el = id && doc.getElementById(id);
        if (el) mo.observe(el, { attributes: true, attributeFilter: ['style', 'hidden', 'class'] });
      });
    }
    sincroniza();
  }

  /* ---------- Revelação ao rolar ----------
     O conteúdo nasce visível. Só esconde o que está abaixo da dobra, e só quando o
     navegador sabe observar a rolagem. Sem JS, sem IO ou com movimento reduzido: nada some. */
  function initReveal() {
    if (reduce || !('IntersectionObserver' in window)) return;
    var els = doc.querySelectorAll('[data-reveal]');
    if (!els.length) return;
    var limite = window.innerHeight * 0.9;
    var pendentes = [];

    function revela(el) {
      el.classList.add('is-in');
      io.unobserve(el);
      // Terminada a entrada, devolve o elemento ao estado normal (o hover dos cartões volta a valer).
      setTimeout(function () { el.classList.remove('is-pending', 'is-in'); }, 1500);
      pendentes = pendentes.filter(function (p) { return p !== el; });
      if (!pendentes.length) window.removeEventListener('scroll', aoRolar);
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) revela(e.target); });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });

    // Rede de segurança: numa rolagem rápida o elemento pode pular de "abaixo da tela"
    // para "acima da tela" sem o observador avisar. Tudo que já passou do pé da tela aparece.
    var ticking = false;
    function varre() {
      var fundo = window.innerHeight;
      pendentes.slice().forEach(function (el) {
        if (el.getBoundingClientRect().top < fundo) revela(el);
      });
      ticking = false;
    }
    function aoRolar() {
      if (!ticking) { ticking = true; window.requestAnimationFrame(varre); }
    }

    els.forEach(function (el) {
      if (el.getBoundingClientRect().top < limite) return;
      el.classList.add('is-pending');
      pendentes.push(el);
      io.observe(el);
    });
    if (!pendentes.length) return;
    window.addEventListener('scroll', aoRolar, { passive: true });
    window.addEventListener('beforeprint', function () { pendentes.slice().forEach(revela); });
  }

  function init() {
    initTopbar();
    initStatus();
    initSteps();
    initMarquee();
    initOferta();
    initSpy();
    initReveal();
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init);
  else init();
})();
