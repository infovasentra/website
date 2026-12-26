/**
 * VasEntra Mandarin audio: the one player behind every "Listen" button
 * (home page, Study Lab, Quiz Arena and Magic Book).
 *
 *   VasEntraVoice.speak('你好', { pinyin: 'nǐ hǎo', rate: 1, onend: fn })   // rate below 1 = slower, same pitch
 *   VasEntraVoice.stop()
 *
 * It plays a recorded clip from /audio/zh/<id>.mp3, so every visitor hears the same
 * standard Mandarin whatever phone or computer they use. The id is worked out
 * from the text (clipKey + clipId). If a clip is missing, or the network
 * fails, the device's own Mainland Mandarin voice reads the text instead.
 *
 * Clips are made by scripts/audio/ (see docs/AUDIO.md). After adding words,
 * books or sentences, run it again so that the new text has clips too.
 */
(function () {
  'use strict';

  // Characters with more than one reading: the pinyin decides which clip plays.
  var READINGS = /*READINGS*/{"上": ["shang"], "得": ["děi"], "还": ["huán"], "长": ["zhǎng"], "啊": ["ā"], "地": ["dì"], "教": ["jiào"], "只": ["zhī"], "种": ["zhòng"], "过": ["guo"], "当": ["dàng"], "呀": ["yā"], "老子": ["lǎozǐ"], "买卖": ["mǎimài"], "大意": ["dàyì"]}/*END*/;

  function clipKey(text) {
    return String(text).replace(/\s+/g, '').replace(/[。！!，、.]+$/, '');
  }

  // cyrb53-style hash; scripts/audio/plan.py has the same function.
  function clipId(key) {
    var a = 0xdeadbeef, b = 0x41c6ce57;
    for (var i = 0; i < key.length; i++) {
      var c = key.charCodeAt(i);
      a = Math.imul(a ^ c, 2654435761);
      b = Math.imul(b ^ c, 1597334677);
    }
    a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
    b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
    return ('0000000' + (b >>> 0).toString(16)).slice(-8) + ('00000' + (a & 0xffffff).toString(16)).slice(-6);
  }

  function clipUrl(text, pinyin) {
    var key = clipKey(text);
    var p = String(pinyin || '').toLowerCase().trim();
    if (READINGS[key] && READINGS[key].indexOf(p) !== -1) key += '|' + p;
    return '/audio/zh/' + clipId(key) + '.mp3';
  }

  // Device voice, used only when a clip cannot be played. Mainland Mandarin
  // only: Cantonese (zh-HK, yue) and Taiwan voices would teach the wrong sounds.
  function deviceVoice() {
    var best = null, top = 0;
    speechSynthesis.getVoices().forEach(function (v) {
      var lang = v.lang.replace('_', '-').toLowerCase();
      if (!/^(zh-cn|zh-hans|cmn-hans|cmn-cn|zh$)/.test(lang) || /liaoning|shaanxi|sichuan|henan|shandong/i.test(v.lang + v.name)) return;
      var score = /natural|neural|premium|enhanced|siri/i.test(v.name) ? 3 : /google|xiaoxiao|yunxi|ting-?ting/i.test(v.name) ? 2 : 1;
      if (score > top) { top = score; best = v; }
    });
    return best;
  }

  var player = null, run = 0, finish = null;

  function stop() {
    run++;
    if (player) player.pause();
    if ('speechSynthesis' in window) speechSynthesis.cancel();
    var done = finish;
    finish = null;
    if (done) done();
  }

  function speak(text, options) {
    var opt = options || {};
    stop();
    if (!text) return;
    var mine = ++run, fellBack = false;
    finish = opt.onend || null;

    function end() { if (mine === run) stop(); }
    function useDevice() {
      if (mine !== run || fellBack) return;
      fellBack = true;
      if (!('speechSynthesis' in window)) { end(); return; }
      var u = new SpeechSynthesisUtterance(text), v = deviceVoice();
      u.lang = 'zh-CN';
      u.rate = 0.85 * (opt.rate || 1);
      u.volume = 1;
      if (v) u.voice = v;
      u.onend = u.onerror = end;
      speechSynthesis.speak(u);
    }

    if (!player) { player = new Audio(); player.preload = 'auto'; }
    player.onended = end;
    player.onerror = useDevice;
    player.volume = 1;
    player.src = clipUrl(text, opt.pinyin);
    // set after src, because loading a new clip resets it
    player.preservesPitch = player.webkitPreservesPitch = true;
    player.playbackRate = opt.rate || 1;
    var started = player.play();
    // AbortError only means that another clip was started; a blocked autoplay stays silent.
    if (started) started.catch(function (e) {
      if (e.name === 'NotSupportedError') useDevice();
      else if (e.name === 'NotAllowedError') end();
    });
  }

  if ('speechSynthesis' in window) speechSynthesis.getVoices(); // starts loading the fallback list

  window.VasEntraVoice = { speak: speak, stop: stop, clipUrl: clipUrl };
})();
