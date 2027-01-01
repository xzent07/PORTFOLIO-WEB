(function(){
  'use strict';

  var basePhotos = Array.isArray(window.GALLERY_PHOTOS) ? window.GALLERY_PHOTOS.slice() : [];
  var isLocal = location.protocol === 'file:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1';
  try{
    var signedMap = JSON.parse(sessionStorage.getItem('xzent2025_urls') || 'null');
    if(signedMap && typeof signedMap === 'object'){
      basePhotos = basePhotos.map(function(p){
        var name = p.src.split('/').pop();
        return signedMap[name] ? Object.assign({}, p, { src: signedMap[name] }) : null;
      }).filter(Boolean);
    } else if(!isLocal){
      location.replace('../index.html');
      return;
    }
  }catch(e){}
  var photos = basePhotos.slice();
  var sortDesc = true;

  var still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var fine = matchMedia('(hover:hover) and (pointer:fine)').matches;

  /* ---------- Toast ---------- */
  var toastEl = document.getElementById('toast');
  var toastMsg = document.getElementById('toastMsg');
  var toastTimer;
  function toast(msg){
    toastMsg.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function(){ toastEl.classList.remove('show'); }, 2100);
  }

  /* ---------- Theme Sync (shared rs_theme key) ---------- */
  var themeBtn = document.getElementById('themeBtn');
  var themeIcon = document.getElementById('themeIcon');
  var metaTheme = document.querySelector('meta[name="theme-color"]');
  var cachedDotRgb = '37,99,235';
  function setTheme(t, silent){
    document.documentElement.setAttribute('data-theme', t);
    cachedDotRgb = t === 'dark' ? '96,165,250' : '37,99,235';
    try{ localStorage.setItem('rs_theme', t); }catch(e){}
    if(metaTheme) metaTheme.content = t === 'dark' ? '#0a0a0c' : '#fbfbfa';
    themeIcon.innerHTML = t === 'dark'
      ? '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>'
      : '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>';
    if(!silent) toast(t === 'dark' ? 'Dark mode enabled' : 'Light mode enabled');
  }
  var savedTheme = null;
  try{ savedTheme = localStorage.getItem('rs_theme'); }catch(e){}
  setTheme(savedTheme === 'dark' ? 'dark' : 'light', true);
  themeBtn.addEventListener('click', function(){
    playClick();
    setTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
    if(typeof drawDots === 'function') drawDots();
  });

  /* ---------- Optional Web Audio Ambient Pad & Click ---------- */
  var soundBtn = document.getElementById('soundBtn');
  var soundIcon = document.getElementById('soundIcon');
  var audioCtx = null, masterGain = null, soundOn = false;
  function playClick(){
    if(!soundOn || !audioCtx) return;
    try{
      var osc = audioCtx.createOscillator(), g = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(220, audioCtx.currentTime + 0.045);
      g.gain.setValueAtTime(0.05, audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.05);
      osc.connect(g); g.connect(audioCtx.destination);
      osc.start(); osc.stop(audioCtx.currentTime + 0.055);
    }catch(e){}
  }
  function toggleSound(){
    var AC = window.AudioContext || window.webkitAudioContext;
    if(!AC){ toast('Audio not supported in this browser'); return; }
    if(!audioCtx){
      audioCtx = new AC();
      masterGain = audioCtx.createGain();
      masterGain.gain.value = 0;
      masterGain.connect(audioCtx.destination);
      [110, 164.81, 220, 277.18].forEach(function(freq){
        var osc = audioCtx.createOscillator(), f = audioCtx.createBiquadFilter();
        osc.type = 'sine';
        osc.frequency.value = freq;
        f.type = 'lowpass';
        f.frequency.value = 420;
        osc.connect(f); f.connect(masterGain);
        osc.start();
      });
    }
    if(audioCtx.state === 'suspended') audioCtx.resume();
    soundOn = !soundOn;
    masterGain.gain.setTargetAtTime(soundOn ? 0.032 : 0, audioCtx.currentTime, 0.25);
    soundBtn.classList.toggle('active', soundOn);
    soundBtn.setAttribute('aria-pressed', soundOn ? 'true' : 'false');
    soundIcon.innerHTML = soundOn
      ? '<path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a9 9 0 0 1 0 14"/>'
      : '<path d="M11 5 6 9H2v6h4l5 4z"/><path d="m22 9-6 6M16 9l6 6"/>';
    toast(soundOn ? 'Ambient sound on' : 'Ambient sound muted');
  }
  soundBtn.addEventListener('click', toggleSound);

  function esc(s){
    return String(s || '').replace(/[&<>"']/g, function(c){
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
    });
  }

  /* ---------- Live Moving Film Reel (GPU translate3d + Drag + Wheel Scroll) ---------- */
  var reelTop = document.getElementById('reelTop');
  var reelBot = document.getElementById('reelBot');
  function setupInteractiveReel(trackEl, speed){
    var rowEl = trackEl.parentElement;
    rowEl.style.overflowX = 'hidden';
    var isHover = false, isDrag = false, dragMoved = false, startX = 0, offset = 0, half = 0;

    function measure(){
      half = trackEl.scrollWidth / 2;
      if(speed < 0 && offset === 0 && half > 0) offset = half * 0.5;
    }
    setTimeout(measure, 40);
    addEventListener('resize', measure);

    function applyOffset(){
      if(half > 0){
        if(offset >= half) offset -= half;
        else if(offset < 0) offset += half;
      }
      trackEl.style.transform = 'translate3d(' + (-offset.toFixed(1)) + 'px,0,0)';
    }

    rowEl.addEventListener('pointerenter', function(){ isHover = true; });
    rowEl.addEventListener('pointerleave', function(){ isHover = false; });
    rowEl.addEventListener('pointerdown', function(e){
      if(e.pointerType !== 'mouse') return;
      isDrag = true; dragMoved = false; startX = e.pageX;
      rowEl.classList.add('dragging');
    });
    addEventListener('pointerup', function(){
      isDrag = false; rowEl.classList.remove('dragging');
    });
    addEventListener('pointermove', function(e){
      if(!isDrag) return;
      var dx = e.pageX - startX;
      if(Math.abs(dx) > 6) dragMoved = true;
      startX = e.pageX;
      offset -= dx * 1.15;
      applyOffset();
    });
    rowEl.addEventListener('wheel', function(e){
      if(Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey){
        e.preventDefault();
        offset += (Math.abs(e.deltaX) > 0 ? e.deltaX : e.deltaY);
        applyOffset();
      }
    }, {passive:false});

    /* Touch swipe on reel */
    var tX = 0;
    rowEl.addEventListener('touchstart', function(e){ isDrag = true; tX = e.touches[0].clientX; }, {passive:true});
    rowEl.addEventListener('touchmove', function(e){
      var cx = e.touches[0].clientX;
      offset += (tX - cx);
      tX = cx;
      applyOffset();
    }, {passive:true});
    rowEl.addEventListener('touchend', function(){ isDrag = false; }, {passive:true});

    if(!still){
      var reelVisible = true;
      if('IntersectionObserver' in window){
        new IntersectionObserver(function(entries){
          reelVisible = entries[0].isIntersecting;
        }, {threshold:0.01}).observe(rowEl);
      }
      (function loop(){
        if(reelVisible && !isOpen && !isHover && !isDrag){
          if(!half) measure();
          offset += speed;
          applyOffset();
        }
        requestAnimationFrame(loop);
      })();
    }

    trackEl.querySelectorAll('.reel-card').forEach(function(btn){
      btn.addEventListener('click', function(){
        if(dragMoved) return;
        playClick();
        photos = basePhotos.slice();
        sortDesc = true;
        document.getElementById('sortLabel').textContent = 'Newest first';
        renderGrid(true);
        openLightbox(parseInt(btn.getAttribute('data-orig'), 10), true);
      });
    });
  }

  function buildReel(){
    var imgs = basePhotos.filter(function(p){ return p.type !== 'video'; });
    var step = Math.max(1, Math.floor(imgs.length / 16));
    var picks = [];
    for(var i = 0; i < imgs.length && picks.length < 16; i += step){
      picks.push({ item: imgs[i], origIdx: basePhotos.indexOf(imgs[i]) });
    }
    var half = Math.ceil(picks.length / 2);
    var topList = picks.slice(0, half);
    var botList = picks.slice(half);
    function renderTrack(el, list, speed){
      var html = list.map(function(entry){
        var p = entry.item;
        return '<button class="reel-card" type="button" data-orig="' + entry.origIdx + '" data-cur="DRAG">'
          + '<img src="' + esc(p.src) + '" alt="' + esc(p.title) + '" loading="lazy" decoding="async">'
          + '<div class="reel-cap"><span>' + esc(p.location) + '</span><span>' + esc(p.date.split('·')[0].trim()) + '</span></div>'
          + '</button>';
      }).join('');
      el.innerHTML = html + html;
      setupInteractiveReel(el, speed);
    }
    if(topList.length) renderTrack(reelTop, topList, 0.55);
    if(botList.length) renderTrack(reelBot, botList, -0.5);
  }
  buildReel();

  /* ---------- Render Bento Grid & Filmstrip ---------- */
  var gridEl = document.getElementById('galleryGrid');
  var stripEl = document.getElementById('lbStrip');
  var countEl = document.getElementById('photoCount');
  countEl.textContent = photos.length + ' frames';

  var cardObserver = null;
  if(!still && 'IntersectionObserver' in window){
    cardObserver = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if(en.isIntersecting){
          en.target.classList.add('in');
          cardObserver.unobserve(en.target);
        }
      });
    }, {threshold:0.06, rootMargin:'0px 0px -20px 0px'});
  }

  var stripBuilt = false;
  var BATCH_SIZE = 18, renderedCount = 0;
  var moreWrap = document.getElementById('gMoreWrap');
  var loadMoreBtn = document.getElementById('loadMoreBtn');

  function buildStrip(){
    if(stripBuilt) return;
    stripBuilt = true;
    stripEl.innerHTML = photos.map(function(p, i){
      var thumb = p.type === 'video'
        ? '<video src="' + esc(p.src) + '" muted preload="metadata"></video>'
        : '<img src="' + esc(p.src) + '" alt="" loading="lazy" decoding="async">';
      return '<button class="lb-thumb" type="button" data-idx="' + i + '" aria-label="Jump to ' + esc(p.title) + '">'
        + thumb
        + '</button>';
    }).join('');
    thumbs = stripEl.querySelectorAll('.lb-thumb');
    thumbs.forEach(function(th){
      th.addEventListener('click', function(){
        playClick();
        renderSlide(parseInt(th.getAttribute('data-idx'), 10), true);
      });
    });
  }

  function renderBatch(reset){
    if(reset){
      stripBuilt = false;
      thumbs = [];
      gridEl.innerHTML = '';
      renderedCount = 0;
    }
    var end = Math.min(photos.length, renderedCount + BATCH_SIZE);
    var frag = document.createDocumentFragment();
    for(var i = renderedCount; i < end; i++){
      var p = photos[i];
      var num = (i + 1 < 10 ? '0' : '') + (i + 1);
      var btn = document.createElement('button');
      btn.className = 'g-card' + (cardObserver ? '' : ' in');
      btn.type = 'button';
      btn.setAttribute('data-idx', String(i));
      btn.setAttribute('data-cur', 'VIEW');
      var media = p.type === 'video'
        ? '<video src="' + esc(p.src) + '" muted loop playsinline preload="metadata"></video>'
        : '<img src="' + esc(p.src) + '" alt="' + esc(p.title) + '" loading="lazy" decoding="async">';
      btn.innerHTML = media
        + '<div class="g-card-overlay">'
        +   '<div class="g-card-top"><span>' + num + '</span><span class="g-card-tag">' + esc(p.tag) + '</span></div>'
        +   '<div class="g-card-bot"><h3>' + esc(p.location) + '</h3><p>' + esc(p.date) + '</p></div>'
        + '</div>';
      if(cardObserver) cardObserver.observe(btn);
      (function(card){
        var vid = card.querySelector('video');
        if(vid){
          card.addEventListener('pointerenter', function(){ vid.play().catch(function(){}); });
          card.addEventListener('pointerleave', function(){ vid.pause(); });
        }
        card.addEventListener('click', function(){
          playClick();
          openLightbox(parseInt(card.getAttribute('data-idx'), 10), false);
        });
      })(btn);
      frag.appendChild(btn);
    }
    gridEl.appendChild(frag);
    renderedCount = end;
    if(moreWrap){
      moreWrap.hidden = renderedCount >= photos.length;
      if(loadMoreBtn) loadMoreBtn.textContent = 'Load more frames (' + (photos.length - renderedCount) + ' left)';
    }
  }
  function renderGrid(reset){ renderBatch(reset !== false); }
  if(loadMoreBtn) loadMoreBtn.addEventListener('click', function(){ playClick(); renderBatch(false); });

  /* ---------- Fullscreen Lightbox Slideshow ---------- */
  var lb = document.getElementById('lightbox');
  var lbBar = document.getElementById('lbBar');
  var lbCounter = document.getElementById('lbCounter');
  var lbImg = document.getElementById('lbImg');
  var lbVid = document.getElementById('lbVid');
  var lbTitle = document.getElementById('lbTitle');
  var lbCaption = document.getElementById('lbCaption');
  var lbDate = document.getElementById('lbDate');
  var lbLoc = document.getElementById('lbLoc');
  var lbTag = document.getElementById('lbTag');
  var lbPlay = document.getElementById('lbPlay');
  var lbPlayIcon = document.getElementById('lbPlayIcon');
  var lbPlayLabel = document.getElementById('lbPlayLabel');
  var lbStage = document.getElementById('lbStage');
  var thumbs = [];

  var curIdx = 0, isOpen = false, playing = false, hovered = false;
  var SLIDE_MS = 4200, slideStart = 0, rafId = 0;

  renderGrid();

  document.getElementById('shuffleBtn').addEventListener('click', function(){
    playClick();
    for(var i = photos.length - 1; i > 0; i--){
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = photos[i]; photos[i] = photos[j]; photos[j] = tmp;
    }
    renderGrid();
    toast('Shuffled archive order');
  });

  document.getElementById('sortBtn').addEventListener('click', function(){
    playClick();
    sortDesc = !sortDesc;
    photos = basePhotos.slice();
    if(!sortDesc) photos.reverse();
    document.getElementById('sortLabel').textContent = sortDesc ? 'Newest first' : 'Oldest first';
    renderGrid();
    toast(sortDesc ? 'Sorted: newest first' : 'Sorted: oldest first');
  });

  function renderSlide(i, animate){
    if(!photos.length) return;
    curIdx = (i + photos.length) % photos.length;
    var p = photos[curIdx];
    var total = photos.length;
    lbCounter.textContent = (curIdx + 1 < 10 ? '0' : '') + (curIdx + 1) + ' / ' + (total < 10 ? '0' : '') + total;
    if(animate && !still){
      lbImg.classList.add('swap');
      lbVid.classList.add('swap');
    }
    lbVid.pause();
    setTimeout(function(){
      if(p.type === 'video'){
        lbImg.hidden = true;
        lbImg.classList.remove('kenburns');
        lbVid.hidden = false;
        lbVid.src = p.src;
        lbVid.classList.remove('swap');
        lbVid.play().catch(function(){});
      } else {
        lbVid.hidden = true;
        lbVid.removeAttribute('src');
        lbImg.hidden = false;
        lbImg.src = p.src;
        lbImg.alt = p.title;
        lbImg.classList.remove('swap');
        if(!still) lbImg.classList.add('kenburns');
      }
      lbTitle.textContent = p.location;
      lbCaption.textContent = p.model ? ('Shot on ' + p.model) : p.title;
      lbDate.textContent = p.date;
      lbLoc.textContent = p.location;
      lbTag.textContent = p.tag;
    }, animate && !still ? 140 : 0);

    thumbs.forEach(function(th, idx){ th.classList.toggle('active', idx === curIdx); });
    if(thumbs[curIdx]) thumbs[curIdx].scrollIntoView({behavior:'smooth', inline:'center', block:'nearest'});
    slideStart = performance.now();
    lbBar.style.transform = 'scaleX(0)';
  }

  function tickAutoplay(now){
    if(!isOpen || !playing){ rafId = 0; return; }
    var curPhoto = photos[curIdx];
    if(!hovered && (!curPhoto || curPhoto.type !== 'video')){
      var elapsed = now - slideStart;
      var pct = Math.min(1, elapsed / SLIDE_MS);
      lbBar.style.transform = 'scaleX(' + pct.toFixed(4) + ')';
      if(elapsed >= SLIDE_MS){
        renderSlide(curIdx + 1, true);
      }
    } else {
      slideStart = now - (parseFloat(lbBar.style.transform.replace(/[^0-9.]/g,'')) || 0) * SLIDE_MS;
    }
    rafId = requestAnimationFrame(tickAutoplay);
  }

  function setPlaying(next){
    playing = next;
    lbPlay.classList.toggle('playing', playing);
    lbPlayLabel.textContent = playing ? 'Pause' : 'Autoplay';
    lbPlayIcon.innerHTML = playing
      ? '<rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>'
      : '<polygon points="6 4 20 12 6 20 6 4"/>';
    if(playing && isOpen){
      slideStart = performance.now();
      if(!rafId) rafId = requestAnimationFrame(tickAutoplay);
    } else {
      cancelAnimationFrame(rafId); rafId = 0;
      if(!playing) lbBar.style.transform = 'scaleX(0)';
    }
  }

  function openLightbox(idx, autoplay){
    if(!photos.length) return;
    isOpen = true;
    buildStrip();
    renderSlide(idx, false);
    lb.classList.add('open');
    lb.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    setPlaying(!!autoplay);
  }
  function closeLightbox(){
    isOpen = false;
    setPlaying(false);
    lbVid.pause();
    lb.classList.remove('open');
    lb.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  document.getElementById('startShow').addEventListener('click', function(){
    playClick();
    openLightbox(0, true);
  });
  document.getElementById('lbClose').addEventListener('click', function(){ playClick(); closeLightbox(); });
  document.getElementById('lbPrev').addEventListener('click', function(){ playClick(); renderSlide(curIdx - 1, true); });
  document.getElementById('lbNext').addEventListener('click', function(){ playClick(); renderSlide(curIdx + 1, true); });
  lbPlay.addEventListener('click', function(){ playClick(); setPlaying(!playing); });
  lbStage.addEventListener('pointerenter', function(){ hovered = true; });
  lbStage.addEventListener('pointerleave', function(){ hovered = false; });

  /* Touch swipe in lightbox */
  var touchX = 0;
  lbStage.addEventListener('touchstart', function(e){ touchX = e.changedTouches[0].clientX; }, {passive:true});
  lbStage.addEventListener('touchend', function(e){
    var dx = e.changedTouches[0].clientX - touchX;
    if(Math.abs(dx) > 45){
      renderSlide(curIdx + (dx < 0 ? 1 : -1), true);
    }
  }, {passive:true});

  addEventListener('keydown', function(e){
    if(!isOpen) return;
    if(e.key === 'Escape') closeLightbox();
    else if(e.key === 'ArrowRight') renderSlide(curIdx + 1, true);
    else if(e.key === 'ArrowLeft') renderSlide(curIdx - 1, true);
    else if(e.key === ' '){ e.preventDefault(); setPlaying(!playing); }
  });

  /* ---------- Magnetic Buttons ---------- */
  if(fine && !still){
    document.querySelectorAll('[data-mag]').forEach(function(el){
      el.addEventListener('pointermove', function(e){
        var r = el.getBoundingClientRect();
        var dx = (e.clientX - (r.left + r.width / 2)) * 0.16;
        var dy = (e.clientY - (r.top + r.height / 2)) * 0.18;
        el.style.transform = 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px)';
      });
      el.addEventListener('pointerleave', function(){ el.style.transform = ''; });
    });
  }

  /* ---------- Static Dot-Grid Canvas (Zero Hover/Scroll Overhead) ---------- */
  var drawDots = null;
  (function(){
    var c = document.getElementById('dots'), x = c.getContext('2d');
    var G = 28;
    function hash(i){ var s = Math.sin(i * 127.1) * 43758.5453; return s - Math.floor(s); }
    drawDots = function(){
      var dpr = Math.min(devicePixelRatio || 1, 2);
      var W = innerWidth, H = innerHeight;
      c.width = W * dpr; c.height = H * dpr;
      c.style.width = W + 'px'; c.style.height = H + 'px';
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
      x.clearRect(0, 0, W, H);
      var cols = Math.ceil(W / G) + 1, rows = Math.ceil(H / G) + 1, k = 0;
      var rgb = cachedDotRgb;
      for(var r = 0; r < rows; r++){
        for(var q = 0; q < cols; q++){
          var px = q * G + G / 2, py = r * G + G / 2;
          var e = Math.abs(px - W / 2) / (W / 2);
          e = Math.max(0, (e - 0.42) / 0.58);
          var al = 0.045 + 0.24 * e;
          x.beginPath();
          x.arc(px, py, 1.9, 0, 6.2832);
          if(hash(k++) < 0.09){ x.fillStyle = 'rgba(' + rgb + ',' + (al * 0.85) + ')'; x.fill(); }
          else { x.strokeStyle = 'rgba(' + rgb + ',' + al + ')'; x.lineWidth = 1; x.stroke(); }
        }
      }
    };
    drawDots();
    addEventListener('resize', drawDots);
  })();

  /* ---------- Liquid Glass Droplet Trail (GPU Wake-on-Move) ---------- */
  (function(){
    if(!fine || still) return;
    var orb = document.getElementById('cur');
    if(!orb) return;
    var tx = -100, ty = -100, cx = -100, cy = -100, raf = 0, on = false, pressed = false;
    function tick(){
      raf = 0;
      var dx = tx - cx, dy = ty - cy;
      cx += dx * 0.22;
      cy += dy * 0.22;
      var dist = Math.sqrt(dx * dx + dy * dy);
      var stretch = Math.min(1.55, 1 + dist * 0.018);
      var squash = Math.max(0.72, 1 / Math.sqrt(stretch));
      if(pressed){ stretch *= 0.84; squash *= 0.84; }
      var ang = dist > 0.6 ? Math.atan2(dy, dx) * 57.2958 : 0;
      orb.style.transform = 'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0) rotate(' + ang.toFixed(1) + 'deg) scale(' + stretch.toFixed(3) + ',' + squash.toFixed(3) + ')';
      if(on && (dist > 0.25 || pressed)) raf = requestAnimationFrame(tick);
    }
    function wake(){ if(!raf) raf = requestAnimationFrame(tick); }
    addEventListener('pointermove', function(e){
      tx = e.clientX + 6; ty = e.clientY + 10;
      if(!on){ on = true; cx = tx; cy = ty; orb.style.opacity = '1'; }
      wake();
    }, {passive:true});
    addEventListener('pointerdown', function(){ pressed = true; wake(); }, {passive:true});
    addEventListener('pointerup', function(){ pressed = false; wake(); }, {passive:true});
    document.documentElement.addEventListener('mouseleave', function(){ on = false; orb.style.opacity = '0'; });
  })();
})();
