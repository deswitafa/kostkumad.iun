
(function () {
  var Snd = (function () {
    var ctx, master, nb, timer, on = false, step = 0, next = 0;
    var P = { bpm: 92.3, tick: true, wave: 'triangle', bass: true };

    var M = [
      659.25, 0, 783.99, 659.25, 523.25, 0, 587.33, 0,
      880, 0, 783.99, 0, 659.25, 0, 587.33, 659.25,
      880, 0, 1046.5, 880, 783.99, 0, 659.25, 0,
      587.33, 0, 659.25, 783.99, 659.25, 0, 587.33, 0
    ];

    var R = [130.81, 110, 87.31, 98];

    function init() {
      if (ctx) return;

      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain();
      master.gain.value = 0.2;
      master.connect(ctx.destination);

      nb = ctx.createBuffer(1, 2205, 44100);
      var d = nb.getChannelData(0);

      for (var i = 0; i < d.length; i++) {
        d[i] = Math.random() * 2 - 1;
      }
    }

    function tone(f, t, d, type, v, f2) {
      var o = ctx.createOscillator();
      var g = ctx.createGain();

      o.type = type;
      o.frequency.setValueAtTime(f, t);

      if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d * 0.6);

      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(v, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d);

      o.connect(g);
      g.connect(master);
      o.start(t);
      o.stop(t + d + 0.05);
    }

    function tk(t) {
      var s = ctx.createBufferSource();
      var h = ctx.createBiquadFilter();
      var g = ctx.createGain();

      s.buffer = nb;
      h.type = 'highpass';
      h.frequency.value = 7000;
      g.gain.setValueAtTime(0.12, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);

      s.connect(h);
      h.connect(g);
      g.connect(master);
      s.start(t);
    }

    function sched() {
      var sd = 60 / P.bpm / 2;

      while (next < ctx.currentTime + 0.15) {
        var s = step % 32;
        var f = M[s];

        if (f) {
          tone(f, next, 0.45, P.wave, 0.5);
          tone(f * 2, next, 0.2, 'sine', 0.1);
        }

        if (P.bass && s % 4 === 0) {
          tone(R[s >> 3], next, 0.35, 'sine', 0.7);
        }

        if (P.tick && s % 2) tk(next);

        next += sd;
        step++;
      }
    }

    function seq(a, gap, type, d, v) {
      var t = ctx.currentTime + 0.02;
      a.forEach(function (f, i) {
        tone(f, t + i * gap, d, type, v);
      });
    }

    var FX = {
      boing: function () {
        tone(220, ctx.currentTime, 0.3, 'sine', 0.8, 620);
      },
      whoosh: function () {
        tone(350, ctx.currentTime, 0.3, 'sine', 0.5, 1500);
      },
      sleepy: function () {
        seq([659.25, 523.25, 392], 0.28, 'triangle', 0.5, 0.5);
      },
      fanfare: function () {
        seq([523.25, 659.25, 783.99, 1046.5], 0.1, 'triangle', 0.4, 0.6);
        seq([1568, 2093, 2637], 0.08, 'sine', 0.5, 0.15);
      }
    };

    return {
      get on() {
        return on;
      },

      set: function (p) {
        for (var k in p) P[k] = p[k];
      },

      fx: function (n) {
        if (on && FX[n]) FX[n]();
      },

      start: function () {
        init();
        ctx.resume();
        on = true;
        next = ctx.currentTime + 0.05;
        clearInterval(timer);
        timer = setInterval(sched, 40);
      },

      stop: function () {
        on = false;
        clearInterval(timer);
      }
    };
  })();

  var sb = document.getElementById('snd');

  sb.addEventListener('click', function () {
    if (Snd.on) {
      Snd.stop();
      sb.innerHTML = '&#128263;';
      sb.setAttribute('aria-label', 'Nyalakan suara');
    } else {
      Snd.start();
      sb.innerHTML = '&#128266;';
      sb.setAttribute('aria-label', 'Matikan suara');
    }
  });

  var jp = document.querySelector('.jump');

  (function nb() {
    var a = jp.getAnimations && jp.getAnimations()[0];
    var d = 2340;

    if (a) {
      d = ((2340 - (Number(a.currentTime) % 2600)) + 2600) % 2600;
    }

    setTimeout(function () {
      Snd.fx('boing');
      nb();
    }, d);
  })();

  var TUJUAN = 'portal-pemilik.html';
  var DURASI = 5200;

  var steps = [
    [0, 'Menyiapkan halaman pemilik kos...'],
    [35, 'Merapikan kamar-kamar kos...'],
    [65, 'Menyiapkan kunci untuk Anda...'],
    [90, 'Sedikit lagi, Kosty kebut ya!']
  ];

  var tips = [
    'Foto kos yang terang dan rapi bikin calon penghuni lebih percaya.',
    'Cantumkan harga dan fasilitas selengkap mungkin agar cepat disewa.',
    'Calon penghuni bisa langsung menghubungi Anda lewat WhatsApp.',
    'Pengajuan dan pemeriksaan data gratis. Biaya mitra baru dibayar setelah pengajuan disetujui.'
  ];

  var fill = document.getElementById('fill');
  var pct = document.getElementById('pct');
  var msg = document.getElementById('msg');
  var tip = document.getElementById('tip');
  var center = document.getElementById('center');
  var title = document.getElementById('title');
  var go = document.getElementById('go');

  function masuk() {
    try {
      location.href = TUJUAN;
    } catch (e) {}
  }

  go.addEventListener('click', masuk);

  var ti = 0;

  setInterval(function () {
    ti = (ti + 1) % tips.length;
    tip.style.opacity = 0;

    setTimeout(function () {
      tip.textContent = tips[ti];
      tip.style.opacity = 1;
    }, 280);
  }, 2400);

  var t0 = performance.now();
  var finished = false;

  function tick(now) {
    var p = Math.min(1, (now - t0) / DURASI);
    var eased = 1 - Math.pow(1 - p, 1.6);
    var v = Math.round(eased * 100);

    fill.style.width = v + '%';
    pct.textContent = v + '%';

    for (var i = steps.length - 1; i >= 0; i--) {
      if (v >= steps[i][0]) {
        msg.textContent = steps[i][1];
        break;
      }
    }

    if (p < 1) {
      requestAnimationFrame(tick);
    } else if (!finished) {
      finished = true;
      Snd.fx('fanfare');
      center.classList.add('done');
      title.innerHTML = 'Semua siap, <em>Mitra!</em>';
      msg.textContent = 'Halaman pemilik kos sudah menunggu Anda.';
      setTimeout(masuk, 1200);
    }
  }

  requestAnimationFrame(tick);
})();
