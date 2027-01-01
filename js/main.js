(function(){
  'use strict';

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
    toastTimer = setTimeout(function(){ toastEl.classList.remove('show'); }, 2200);
  }
  function copyText(text, label){
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(text).then(function(){ toast(label || ('Copied ' + text)); }).catch(fallback);
    } else { fallback(); }
    function fallback(){
      var ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try{ document.execCommand('copy'); toast(label || ('Copied ' + text)); }catch(e){ toast('Press Ctrl+C to copy'); }
      ta.remove();
    }
  }
  document.addEventListener('click', function(e){
    var btn = e.target.closest && e.target.closest('[data-copy]');
    if(btn) copyText(btn.getAttribute('data-copy'), 'Email copied to clipboard');
  });

  /* ---------- Theme Toggle ---------- */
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
  function toggleTheme(){
    var next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    setTheme(next);
  }
  themeBtn.addEventListener('click', toggleTheme);

  /* ---------- Scroll Progress & Top Fade ---------- */
  var progress = document.getElementById('progress');
  var topFade = document.getElementById('topFade');
  var clkEl = document.getElementById('clk');
  var hlEl = document.querySelector('.hl');
  var scrollCue = document.getElementById('scrollCue');
  function onScroll(){
    var h = document.documentElement.scrollHeight - innerHeight;
    var p = h > 0 ? Math.min(1, Math.max(0, scrollY / h)) : 0;
    progress.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    var sc = scrollY > 40;
    topFade.classList.toggle('show', sc);
    clkEl.classList.toggle('scrolled', sc);
    if(hlEl) hlEl.classList.toggle('scrolled', sc);
    if(scrollCue) scrollCue.style.opacity = scrollY > 60 ? '0' : '';
  }
  addEventListener('scroll', onScroll, {passive:true});
  onScroll();

  /* ---------- Live Clock ---------- */
  var hh = document.getElementById('hh'), mm = document.getElementById('mm'), ap = document.getElementById('ap'), dt = document.getElementById('dt');
  function tick(){
    var d = new Date(), h = d.getHours(), m = d.getMinutes();
    ap.textContent = h >= 12 ? 'pm' : 'am';
    h = h % 12 || 12;
    hh.textContent = (h < 10 ? '0' : '') + h;
    mm.textContent = (m < 10 ? '0' : '') + m;
    dt.textContent = d.toLocaleDateString('en-US', {month:'short', day:'numeric'});
  }
  tick(); setInterval(tick, 1000);

  /* ---------- Wavy Skills Snake & Hero 3D ---------- */
  var skills = ["Networking","Linux","Kali Linux","TCP/IP","DNS","Wireshark","Nmap","Burp Suite","OWASP Top 10","Web Security","Penetration Testing","Vulnerability Assessment","Incident Response","SIEM","Python","Bash","SQL Injection","Broken Access Control","Flask","JavaScript","HTML","CSS","MongoDB","Git"];
  (function(){
    var st = document.getElementById('stage');
    var sv = document.getElementById('snake');
    var hl = document.getElementById('hello');
    var unit = skills.join('   •   ') + '   •   ';
    var off = 0, ul = 1, tp;
    function build(){
      var W = innerWidth + 400, N = 320, A = Math.min(68, innerWidth / 11), per = innerWidth < 700 ? 115 : 175, d = '';
      for(var i = 0; i <= N; i++){
        var x = W * i / N, y = 90 + A * Math.sin(x / per);
        d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
      }
      sv.innerHTML = '<defs><path id="sp" d="' + d + '"/></defs><text><textPath id="tp" href="#sp"></textPath></text>';
      tp = document.getElementById('tp');
      tp.textContent = unit;
      ul = tp.getComputedTextLength() || 1;
      var P = document.getElementById('sp').getTotalLength();
      tp.textContent = new Array(Math.ceil((P + ul) / ul) + 2).join(unit);
    }
    build();
    var rsz; addEventListener('resize', function(){ clearTimeout(rsz); rsz = setTimeout(build, 120); });
    if(!still)(function f(){ off = (off + 0.65) % ul; tp.setAttribute('startOffset', -off); requestAnimationFrame(f); })();

    var cols = ['#2b7fff','#ef4444','#f59e0b','#10b981','#8b5cf6','#ec4899'];
    hl.querySelectorAll('.nm .ch > span').forEach(function(el){
      el.addEventListener('mouseenter', function(){
        el.style.color = cols[Math.floor(Math.random() * cols.length)];
        el.classList.add('pop');
      });
      el.addEventListener('mouseleave', function(){
        el.style.color = '';
        el.classList.remove('pop');
      });
    });
    if(fine && !still){
      st.addEventListener('mousemove', function(e){
        var b = st.getBoundingClientRect();
        var x = (e.clientX - b.left) / b.width - 0.5;
        var y = (e.clientY - b.top) / b.height - 0.5;
        hl.style.transform = 'rotateY(' + (x * 24).toFixed(2) + 'deg) rotateX(' + (-y * 22).toFixed(2) + 'deg)';
      });
      st.addEventListener('mouseleave', function(){ hl.style.transform = ''; });
    }

    var hi = document.getElementById('hi');
    var L = [
      ['शर्मा','hi'],['シャルマ','ja'],['沙尔马','zh'],['شرما','ur'],
      ['శర్మ','te'],['சர்மா','ta'],['শর্মা','bn'],['샤르마','ko'],
      ['Шарма','ru'],['شارما','ar'],['ਸ਼ਰਮਾ','pa'],['Σαρμά','el'],['ชาร์มา','th']
    ];
    var li = 0;
    if(!still){
      setInterval(function(){
        hi.classList.add('swap');
        setTimeout(function(){
          li = (li + 1) % L.length;
          hi.textContent = L[li][0];
          hi.lang = L[li][1];
          hi.dir = (L[li][1] === 'ur' || L[li][1] === 'ar') ? 'rtl' : 'ltr';
          hi.classList.remove('swap');
        }, 520);
      }, 3100);
    }
  })();

  /* ---------- Smooth Clip-Slide Rotating Word ---------- */
  (function(){
    var words = ['hands-on labs','real incidents','clear writing','the fundamentals'];
    var idx = 0, el = document.getElementById('rot');
    if(still) return;
    setInterval(function(){
      el.classList.add('out');
      setTimeout(function(){
        idx = (idx + 1) % words.length;
        el.classList.remove('out');
        el.classList.add('prep');
        el.textContent = words[idx];
        void el.offsetWidth;
        el.classList.remove('prep');
      }, 320);
    }, 2600);
  })();

  /* ---------- Reveal on Scroll + Stat Counters ---------- */
  var rvEls = document.querySelectorAll('.rv');
  if(still || !('IntersectionObserver' in window)){
    rvEls.forEach(function(el){ el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if(en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, {threshold:0.12, rootMargin:'0px 0px -40px 0px'});
    rvEls.forEach(function(el){ io.observe(el); });
  }

  var counted = false;
  var statsSec = document.getElementById('stats');
  function runCounters(){
    if(counted || still) return;
    counted = true;
    statsSec.querySelectorAll('[data-count]').forEach(function(el){
      var target = parseInt(el.getAttribute('data-count'), 10);
      var start = performance.now(), dur = 950;
      (function step(now){
        var t = Math.min(1, (now - start) / dur);
        var eased = 1 - Math.pow(1 - t, 3);
        el.textContent = Math.round(eased * target);
        if(t < 1) requestAnimationFrame(step);
        else el.textContent = target;
      })(start);
    });
  }
  if('IntersectionObserver' in window && statsSec){
    var sio = new IntersectionObserver(function(entries){
      if(entries[0].isIntersecting){ runCounters(); sio.disconnect(); }
    }, {threshold:0.35});
    sio.observe(statsSec);
  }

  /* ---------- Floating Dock Scroll-Spy Pill ---------- */
  var dock = document.getElementById('dock');
  var navPill = document.getElementById('navPill');
  var dockLinks = Array.prototype.slice.call(dock.querySelectorAll('a[data-sec]'));
  function movePill(link){
    if(!link) return;
    var db = dock.getBoundingClientRect(), lb = link.getBoundingClientRect();
    navPill.style.width = lb.width + 'px';
    navPill.style.transform = 'translateX(' + (lb.left - db.left) + 'px)';
    navPill.style.opacity = '1';
    dockLinks.forEach(function(a){ a.classList.toggle('active', a === link); });
  }
  function updateSpy(){
    var current = dockLinks[0];
    var y = scrollY + innerHeight * 0.32;
    dockLinks.forEach(function(a){
      var id = a.getAttribute('data-sec');
      var sec = document.getElementById(id);
      if(sec && sec.offsetTop <= y) current = a;
    });
    movePill(current);
  }
  addEventListener('scroll', updateSpy, {passive:true});
  addEventListener('resize', updateSpy);
  setTimeout(updateSpy, 120);

  /* ---------- Interactive Terminal ---------- */
  var termBody = document.getElementById('termBody');
  var todayStr = new Date().toLocaleDateString('en-US', {weekday:'short', month:'short', day:'numeric'});
  var cmdHistory = [], histIdx = -1;
  var cmdMap = {
    help: [
      {cls:'hi-txt', txt:'Available commands:'},
      {cls:'o', txt:'  whoami               — who I am'},
      {cls:'o', txt:'  cat education.txt    — university & degree'},
      {cls:'o', txt:'  ls projects/         — featured work'},
      {cls:'o', txt:'  open <project>       — preview project (e.g. open bac)'},
      {cls:'o', txt:'  cat skills.txt       — tools & focus'},
      {cls:'o', txt:'  cat experience.txt   — internships & sims'},
      {cls:'o', txt:'  resume               — open quick resume summary'},
      {cls:'o', txt:'  cat contact.txt      — how to reach me'},
      {cls:'o', txt:'  theme                — toggle dark / light mode'},
      {cls:'o', txt:'  clear                — clear terminal'}
    ],
    whoami: [{cls:'ok', txt:'rahul sharma — 2nd-year cybersecurity student, builder & researcher'}],
    'cat education.txt': [{cls:'o', txt:'B.Tech CSE (Cybersecurity), Central University of Jammu'}],
    'ls internships/': [{cls:'o', txt:'extion-infotech   vaultofcodes   inamigos-foundation   forage-sims'}],
    'cat experience.txt': [
      {cls:'o', txt:'• Extion Infotech — Cybersecurity Intern (EVOLVE-4 · AICTE + APSCHE)'},
      {cls:'o', txt:'• VaultOfCodes — AI & Prompt Engineering Intern'},
      {cls:'o', txt:'• InAmigos Foundation — AI Web Development Intern'},
      {cls:'o', txt:'• Deloitte & Walmart — Forage Job Simulations'}
    ],
    'ls projects/': [
      {cls:'o', txt:'whisper   incident   bac   wireshark   planner   savings'},
      {cls:'p', txt:'tip: run "open <name>" to inspect details'}
    ],
    'cat skills.txt': [
      {cls:'o', txt:'Security: Burp Suite, Wireshark, SQLi, Broken Access Control, Pentesting'},
      {cls:'o', txt:'Dev & AI: Python, Java, Flask, JS, MongoDB, OpenAI Whisper, Prompt Eng'}
    ],
    'cat interests.txt': [{cls:'o', txt:'practical cybersecurity, AI, technology'}],
    'cat contact.txt': [{cls:'ok', txt:'email: sharmarahul0725@gmail.com  |  github: @xzent07  |  linkedin: /in/rahulsharmacuj'}],
    date: [{cls:'o', txt:new Date().toString()}],
    ls: [{cls:'o', txt:'education.txt  experience.txt  interests.txt  skills.txt  projects/  internships/'}],
    pwd: [{cls:'o', txt:'/home/rahul/portfolio'}],
    'sudo hire rahul': [{cls:'ok', txt:'Permission granted. Email copied — let’s build something great.'}]
  };
  var autoCmds = Object.keys(cmdMap).concat(['clear', 'theme', 'resume', 'open whisper', 'open incident', 'open bac', 'open wireshark', 'open planner', 'open savings']);

  function appendLine(html, cls){
    var div = document.createElement('div');
    div.className = 'term-line' + (cls ? ' ' + cls : '');
    div.innerHTML = html;
    var row = termBody.querySelector('.term-input-row');
    if(row) termBody.insertBefore(div, row);
    else termBody.appendChild(div);
    termBody.scrollTop = termBody.scrollHeight;
  }
  function esc(s){ return s.replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function addPromptRow(){
    var old = termBody.querySelector('.term-input-row');
    if(old) old.remove();
    var row = document.createElement('div');
    row.className = 'term-input-row';
    row.innerHTML = '<span class="prompt">$</span><input class="term-input" type="text" placeholder="type a command (try: help, Tab to complete)" aria-label="Terminal command input" autocomplete="off" spellcheck="false">';
    termBody.appendChild(row);
    var inp = row.querySelector('input');
    inp.addEventListener('keydown', function(e){
      if(e.key === 'Enter'){
        var v = inp.value.trim();
        inp.value = '';
        if(v){
          cmdHistory.unshift(v);
          histIdx = -1;
          runCmd(v);
        }
      } else if(e.key === 'ArrowUp'){
        if(!cmdHistory.length) return;
        e.preventDefault();
        histIdx = Math.min(cmdHistory.length - 1, histIdx + 1);
        inp.value = cmdHistory[histIdx];
      } else if(e.key === 'ArrowDown'){
        if(histIdx <= 0){ histIdx = -1; inp.value = ''; return; }
        e.preventDefault();
        histIdx--;
        inp.value = cmdHistory[histIdx];
      } else if(e.key === 'Tab'){
        e.preventDefault();
        var q = inp.value.toLowerCase().trim();
        if(!q) return;
        var match = autoCmds.find(function(c){ return c.indexOf(q) === 0; });
        if(match) inp.value = match;
      }
    });
  }
  function runCmd(raw){
    var key = raw.toLowerCase().replace(/\s+/g, ' ');
    appendLine('<span class="c">$</span> <span class="hi-txt">' + esc(raw) + '</span>');
    if(key === 'clear'){ termBody.innerHTML = ''; addPromptRow(); return; }
    if(key === 'theme'){
      toggleTheme();
      appendLine('<span class="ok">switched theme → ' + document.documentElement.getAttribute('data-theme') + '</span>');
      return;
    }
    var GALLERY_UNLOCK_URL = 'https://wztaykvxytgkxmdcfpjy.supabase.co/functions/v1/unlock-gallery';
    if(key === 'resume'){
      openModal(resumeData);
      appendLine('<span class="ok">opened resume summary</span>');
      return;
    }
    if(key.indexOf('open ') === 0){
      var pid = key.slice(5).trim();
      if(projectsData[pid]){
        openProject(pid);
        appendLine('<span class="ok">opened project: ' + esc(projectsData[pid].title) + '</span>');
      } else {
        appendLine('<span class="warn">project not found: ' + esc(pid) + '</span> <span class="p">— try "ls projects/"</span>');
      }
      return;
    }
    if(key === 'sudo hire rahul') copyText('sharmarahul0725@gmail.com', 'Email copied — let’s talk!');
    var res = cmdMap[key];
    if(res){
      res.forEach(function(item){ appendLine('<span class="' + item.cls + '">' + esc(item.txt) + '</span>'); });
    } else if(GALLERY_UNLOCK_URL){
      fetch(GALLERY_UNLOCK_URL, {
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify({command:raw})
      }).then(function(r){ return r.ok ? r.json() : null; }).then(function(data){
        if(data && data.ok && data.urls){
          try{ sessionStorage.setItem('xzent2025_urls', JSON.stringify(data.urls)); }catch(e){}
          appendLine('<span class="ok">clearance granted — redirecting to /xzent2025</span>');
          setTimeout(function(){ location.href = 'xzent2025/index.html'; }, 600);
        } else {
          appendLine('<span class="warn">zsh: command not found: ' + esc(raw) + '</span> <span class="p">— try "help"</span>');
        }
      }).catch(function(){
        appendLine('<span class="warn">zsh: command not found: ' + esc(raw) + '</span> <span class="p">— try "help"</span>');
      });
    } else {
      appendLine('<span class="warn">zsh: command not found: ' + esc(raw) + '</span> <span class="p">— try "help"</span>');
    }
  }
  function seedTerminal(){
    termBody.innerHTML = '';
    appendLine('<span class="p">Last login: ' + todayStr + ' on console</span>');
    var introLines = [
      ['whoami', 'rahul sharma'],
      ['cat education.txt', 'B.Tech CSE (Cybersecurity), Central University of Jammu'],
      ['ls internships/', 'extion-infotech   vaultofcodes   inamigos-foundation'],
      ['cat interests.txt', 'practical cybersecurity, AI, technology']
    ];
    introLines.forEach(function(pair){
      appendLine('<span class="c">$</span> <span class="hi-txt">' + pair[0] + '</span>');
      appendLine('<span class="o">' + pair[1] + '</span>');
    });
    addPromptRow();
  }
  seedTerminal();
  termBody.addEventListener('click', function(){
    var inp = termBody.querySelector('.term-input');
    if(inp) inp.focus();
  });
  document.getElementById('termClear').addEventListener('click', function(){ termBody.innerHTML = ''; addPromptRow(); });
  document.querySelectorAll('.t-chip').forEach(function(ch){
    ch.addEventListener('click', function(){ runCmd(ch.getAttribute('data-cmd')); });
  });

  /* ---------- Project Filter & Spotlight ---------- */
  var filters = document.querySelectorAll('.flt');
  var projRows = document.querySelectorAll('.proj');
  filters.forEach(function(btn){
    btn.addEventListener('click', function(){
      filters.forEach(function(b){ b.classList.remove('active'); b.setAttribute('aria-selected','false'); });
      btn.classList.add('active'); btn.setAttribute('aria-selected','true');
      var f = btn.getAttribute('data-filter');
      var n = 1;
      projRows.forEach(function(row){
        var show = f === 'all' || row.getAttribute('data-cat') === f;
        row.classList.toggle('hidden-item', !show);
        if(show){
          var idxEl = row.querySelector('.proj-idx');
          if(idxEl) idxEl.textContent = (n < 10 ? '0' : '') + n;
          n++;
        }
      });
    });
  });

  function attachSpotlight(selector){
    if(!fine) return;
    document.querySelectorAll(selector).forEach(function(el){
      el.addEventListener('pointermove', function(e){
        var r = el.getBoundingClientRect();
        el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        el.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
  }
  attachSpotlight('.proj');
  attachSpotlight('.fcard');

  /* ---------- Project, Experience & Resume Modal ---------- */
  var projectsData = {
    whisper: {
      icon:'🎙️', cat:'AI & Dev', role:'Team Lead (3)',
      title:'Multilingual Voice Language Detector',
      desc:'A web application powered by OpenAI Whisper that identifies the spoken language from uploaded or recorded audio across multiple languages, with a clean Flask backend and interactive frontend.',
      points:[
        'Led a 3-member student team through scoping, integration, and demo.',
        'Integrated OpenAI Whisper inference inside a lightweight Flask API.',
        'Built a responsive browser UI for fast audio testing and clear results.'
      ],
      tags:['OpenAI Whisper','Python','Flask','JavaScript','HTML/CSS'],
      link:'https://github.com/xzent07',
      linkLabel:'View on GitHub'
    },
    incident: {
      icon:'🛡️', cat:'Security Research', role:'Researcher & Author',
      title:'Incident Research Report',
      desc:'An in-depth breakdown of three major real-world security incidents — AIIMS Delhi, the Angel One AWS breach, and Jaguar Land Rover — prioritizing primary sources, technical detail, and legal context.',
      points:[
        'Mapped timelines, initial access vectors, and operational impact.',
        'Separated verified forensic facts from speculative media reporting.',
        'Documented regulatory, compliance, and defensive takeaways.'
      ],
      snippetTitle:'Research Scope',
      snippet:'Targets: AIIMS Delhi · Angel One (AWS) · Jaguar Land Rover\nFocus:   Initial Access -> Lateral Movement -> Regulatory Impact',
      tags:['Incident Response','Forensics','Threat Research','Legal Context','Markdown']
    },
    bac: {
      icon:'🔓', cat:'Security', role:'Cybersecurity Intern',
      title:'Broken Access Control Writeup',
      desc:'A structured vulnerability assessment writeup exploring Broken Access Control (OWASP Top 10) completed during my EVOLVE-4 internship at Extion Infotech.',
      points:[
        'Tested authorization boundaries responsibly in controlled lab targets.',
        'Documented reproduction steps, risk severity, and remediation advice.',
        'Part of the AICTE + APSCHE recognized Extion Infotech internship.'
      ],
      snippetTitle:'Lab Check Pattern',
      snippet:'GET /api/v1/account/102 HTTP/1.1\nAuthorization: Bearer <user_101_token>\n-> Expect 403 Forbidden (Fail-closed server-side ownership check)',
      tags:['Burp Suite','OWASP','Access Control','Vulnerability Assessment','Reporting']
    },
    wireshark: {
      icon:'🦈', cat:'Security', role:'Hands-on Labs',
      title:'Wireshark Labs',
      desc:'Focused packet-capture and traffic-analysis labs built to turn raw network captures into clear mental models of how DNS, TCP, and HTTP behave on the wire.',
      points:[
        'Filtered and dissected DNS queries, TCP handshakes, and HTTP payloads.',
        'Practiced spotting unusual patterns and diagnosing connection flows.',
        'Built repeatable display-filter workflows for faster triage.'
      ],
      snippetTitle:'Sample Display Filters',
      snippet:'dns.flags.response == 0 || (tcp.flags.syn == 1 && tcp.flags.ack == 0)\nhttp.request.method == "POST" && tcp.port == 80',
      tags:['Wireshark','DNS','TCP/IP','HTTP','Packet Analysis']
    },
    planner: {
      icon:'🧠', cat:'Digital Product', role:'Creator',
      title:'Gentle Focus Planner',
      desc:'A calm, low-friction digital planner designed for GoodNotes and tablet workflows — created, packaged, and sold independently on Gumroad.',
      points:[
        'Designed clean, distraction-free daily and weekly focus layouts.',
        'Shipped end-to-end from concept and layout design to storefront.',
        'Built for practical use rather than cluttered productivity templates.'
      ],
      tags:['GoodNotes','Gumroad','UI Design','Figma','Digital Product']
    },
    savings: {
      icon:'💰', cat:'Digital Product', role:'Creator',
      title:'Savings Challenge Bundle',
      desc:'A bundle of visual savings trackers designed in Canva and organically promoted on Pinterest to reach people building consistent money habits.',
      points:[
        'Designed printable and digital-ready milestone tracker templates.',
        'Created cohesive visual pins for organic discovery on Pinterest.',
        'Practiced iterative product packaging and audience feedback.'
      ],
      tags:['Canva','Pinterest','Template Design','Marketing']
    }
  };

  var experienceData = {
    extion: {
      icon:'🛡️', cat:'Experience · 01', role:'Active · EVOLVE-4',
      title:'Extion Infotech — Cybersecurity Intern',
      desc:'AICTE + APSCHE recognized cybersecurity internship focused on practical web application security, vulnerability assessment, and structured security reporting.',
      points:[
        'Assessed OWASP Top 10 flaws including Broken Access Control in controlled lab environments.',
        'Documented reproducible findings, severity context, and remediation steps.',
        'Practiced Burp Suite request interception and authorization boundary testing.'
      ],
      tags:['Burp Suite','OWASP Top 10','Vulnerability Assessment','Reporting'],
      link:'https://linkedin.com/in/rahulsharmacuj',
      linkLabel:'LinkedIn Profile'
    },
    vaultofcodes: {
      icon:'⚡', cat:'Experience · 02', role:'Virtual Internship',
      title:'VaultOfCodes — AI & Prompt Engineering',
      desc:'Virtual internship focused on structured prompt engineering, reproducible AI workflows, and evaluating LLM outputs for practical tasks.',
      points:[
        'Built structured, constraint-driven prompt templates for reliable outputs.',
        'Explored practical AI tooling pipelines and iterative prompt testing.',
        'Applied prompt engineering concepts alongside University of Illinois AI coursework.'
      ],
      tags:['Prompt Engineering','AI Workflows','LLMs','Evaluation']
    },
    inamigos: {
      icon:'🌐', cat:'Experience · 03', role:'Virtual Internship',
      title:'InAmigos Foundation — AI Web Development',
      desc:'Virtual internship combining front-end web development with AI-assisted prototyping and responsive UI experimentation.',
      points:[
        'Built and iterated on responsive web interfaces using HTML, CSS, and JavaScript.',
        'Experimented with AI-integrated web features and clean component layouts.',
        'Focused on fast loading, zero-bloat UI structure.'
      ],
      tags:['HTML/CSS','JavaScript','Web UI','AI Integration']
    },
    forage: {
      icon:'📊', cat:'Experience · 04', role:'Job Simulations',
      title:'Deloitte & Walmart — Forage Simulations',
      desc:'Completed practical industry job simulations modeled on real-world security and software engineering workflows.',
      points:[
        'Worked through realistic cyber & technology triage scenarios.',
        'Practiced structured analysis and stakeholder-ready technical communication.',
        'Strengthened fundamentals across incident thinking and enterprise workflows.'
      ],
      tags:['Forage','Security Analysis','Enterprise Tech','Triage']
    }
  };

  var resumeData = {
    icon:'📄', cat:'Resume Summary', role:'B.Tech CSE · 2nd Year',
    title:'Rahul Sharma — Quick CV',
    desc:'2nd-year B.Tech CSE (Cybersecurity) student at Central University of Jammu. Focused on web application security, network traffic analysis, incident research, and applied AI.',
    points:[
      'Internships: Extion Infotech (Cybersecurity, AICTE+APSCHE), VaultOfCodes (AI/Prompting), InAmigos Foundation (AI Web Dev).',
      'Projects: Multilingual Voice Language Detector (Whisper/Flask, team lead of 3), Incident Research Report (AIIMS, Angel One, JLR), BAC Writeup, Wireshark Labs.',
      'Achievements & Certs: 2nd Place at GDG Jammu Fintech Scramble Hackathon · University of Illinois AI Certification.'
    ],
    snippetTitle:'Education & Contact',
    snippet:'Central University of Jammu — B.Tech CSE (Cybersecurity)\nEmail: sharmarahul0725@gmail.com  |  GitHub: @xzent07',
    tags:['Burp Suite','Wireshark','Python','Flask','JavaScript','Kali Linux','OWASP Top 10','OpenAI Whisper'],
    link:'https://linkedin.com/in/rahulsharmacuj',
    linkLabel:'View LinkedIn'
  };

  var modalBg = document.getElementById('modalBg');
  var mIcon = document.getElementById('mIcon'), mCat = document.getElementById('mCat'),
      mRole = document.getElementById('mRole'), mTitle = document.getElementById('mTitle'),
      mDesc = document.getElementById('mDesc'), mPoints = document.getElementById('mPoints'),
      mTags = document.getElementById('mTags'),
      mSnippetWrap = document.getElementById('mSnippetWrap'),
      mSnippetTitle = document.getElementById('mSnippetTitle'),
      mSnippet = document.getElementById('mSnippet'),
      mExt = document.getElementById('mExt'),
      mExtLabel = document.getElementById('mExtLabel');

  function openModal(p){
    if(!p) return;
    mIcon.textContent = p.icon;
    mCat.textContent = p.cat;
    mRole.textContent = p.role;
    mTitle.textContent = p.title;
    mDesc.textContent = p.desc;
    mPoints.innerHTML = p.points.map(function(pt){ return '<li>' + esc(pt) + '</li>'; }).join('');
    mTags.innerHTML = p.tags.map(function(t){ return '<span>' + esc(t) + '</span>'; }).join('');
    if(p.snippet){
      mSnippetTitle.textContent = p.snippetTitle || 'Technical Sample';
      mSnippet.textContent = p.snippet;
      mSnippetWrap.hidden = false;
    } else {
      mSnippetWrap.hidden = true;
    }
    if(p.link){
      mExt.href = p.link;
      mExtLabel.textContent = p.linkLabel || 'Open link';
      mExt.hidden = false;
    } else {
      mExt.hidden = true;
    }
    modalBg.classList.add('open');
    modalBg.setAttribute('aria-hidden','false');
    document.body.style.overflow = 'hidden';
  }
  function openProject(id){ openModal(projectsData[id]); }
  function closeProject(){
    modalBg.classList.remove('open');
    modalBg.setAttribute('aria-hidden','true');
    document.body.style.overflow = '';
  }
  projRows.forEach(function(row){
    row.addEventListener('click', function(){ openProject(row.getAttribute('data-id')); });
  });
  var openResumeBtn = document.getElementById('openResume');
  if(openResumeBtn) openResumeBtn.addEventListener('click', function(){ openModal(resumeData); });
  document.getElementById('mClose').addEventListener('click', closeProject);
  document.getElementById('mContact').addEventListener('click', closeProject);
  document.getElementById('mCopy').addEventListener('click', function(){ copyText('sharmarahul0725@gmail.com', 'Email copied to clipboard'); });
  modalBg.addEventListener('click', function(e){ if(e.target === modalBg) closeProject(); });

  /* ---------- Experience Cards: 3D Tilt, Foil Sheen, Drag, Click & Arrows ---------- */
  var cardsEl = document.getElementById('cards');
  var hintBar = document.getElementById('hintBar');
  document.getElementById('expPrev').addEventListener('click', function(){ cardsEl.scrollBy({left:-360, behavior:'smooth'}); });
  document.getElementById('expNext').addEventListener('click', function(){ cardsEl.scrollBy({left:360, behavior:'smooth'}); });
  cardsEl.addEventListener('scroll', function(){
    var max = cardsEl.scrollWidth - cardsEl.clientWidth;
    var pct = max > 0 ? cardsEl.scrollLeft / max : 0;
    hintBar.style.transform = 'translateX(' + (pct * 185).toFixed(1) + '%)';
  }, {passive:true});

  var isDown = false, dragMoved = false, startX = 0, scrollStart = 0;
  cardsEl.addEventListener('pointerdown', function(e){
    if(e.pointerType !== 'mouse') return;
    isDown = true; dragMoved = false; startX = e.pageX; scrollStart = cardsEl.scrollLeft;
    cardsEl.classList.add('dragging');
  });
  addEventListener('pointerup', function(){ isDown = false; cardsEl.classList.remove('dragging'); });
  addEventListener('pointermove', function(e){
    if(!isDown) return;
    var dx = e.pageX - startX;
    if(Math.abs(dx) > 6) dragMoved = true;
    cardsEl.scrollLeft = scrollStart - dx * 1.2;
  });
  cardsEl.querySelectorAll('.cc').forEach(function(card){
    card.addEventListener('click', function(){
      if(dragMoved) return;
      openModal(experienceData[card.getAttribute('data-exp')]);
    });
  });

  if(fine && !still){
    cardsEl.querySelectorAll('.cc').forEach(function(card){
      card.addEventListener('pointermove', function(e){
        var r = card.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width;
        var y = (e.clientY - r.top) / r.height;
        card.style.setProperty('--gx', (x * 100).toFixed(1) + '%');
        card.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
        card.style.transform = 'rotateY(' + ((x - 0.5) * 10).toFixed(2) + 'deg) rotateX(' + ((0.5 - y) * 10).toFixed(2) + 'deg) translateY(-3px)';
      });
      card.addEventListener('pointerleave', function(){ card.style.transform = ''; });
    });
  }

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

  /* ---------- Command Palette (Ctrl+K / Cmd+K) ---------- */
  var cmdBg = document.getElementById('cmdBg');
  var cmdInput = document.getElementById('cmdInput');
  var cmdList = document.getElementById('cmdList');
  var cmdActions = [
    {g:'Navigate', ic:'⌂', label:'Home', hint:'top', fn:function(){ location.hash = '#top'; }},
    {g:'Navigate', ic:'◈', label:'Projects', hint:'#projects', fn:function(){ location.hash = '#projects'; }},
    {g:'Navigate', ic:'◎', label:'Focus Areas', hint:'#focus', fn:function(){ location.hash = '#focus'; }},
    {g:'Navigate', ic:'▤', label:'Experience', hint:'#experience', fn:function(){ location.hash = '#experience'; }},
    {g:'Navigate', ic:'✉', label:'Contact', hint:'#contact', fn:function(){ location.hash = '#contact'; }},
    {g:'Projects', ic:'🎙️', label:'Multilingual Voice Language Detector', hint:'view', fn:function(){ openProject('whisper'); }},
    {g:'Projects', ic:'🛡️', label:'Incident Research Report', hint:'view', fn:function(){ openProject('incident'); }},
    {g:'Projects', ic:'🔓', label:'Broken Access Control Writeup', hint:'view', fn:function(){ openProject('bac'); }},
    {g:'Projects', ic:'🦈', label:'Wireshark Labs', hint:'view', fn:function(){ openProject('wireshark'); }},
    {g:'Actions', ic:'📄', label:'View Resume Summary', hint:'open', fn:function(){ openModal(resumeData); }},
    {g:'Actions', ic:'⎘', label:'Copy email address', hint:'copy', fn:function(){ copyText('sharmarahul0725@gmail.com', 'Email copied to clipboard'); }},
    {g:'Actions', ic:'◐', label:'Toggle dark / light mode', hint:'theme', fn:toggleTheme},
    {g:'Actions', ic:'↗', label:'Open GitHub (@xzent07)', hint:'external', fn:function(){ window.open('https://github.com/xzent07','_blank','noopener'); }},
    {g:'Actions', ic:'↗', label:'Open LinkedIn profile', hint:'external', fn:function(){ window.open('https://linkedin.com/in/rahulsharmacuj','_blank','noopener'); }}
  ];
  var cmdFiltered = [], cmdSel = 0;
  function renderCmd(q){
    q = (q || '').toLowerCase().trim();
    cmdFiltered = cmdActions.filter(function(a){
      return !q || a.label.toLowerCase().indexOf(q) > -1 || a.g.toLowerCase().indexOf(q) > -1;
    });
    cmdSel = 0;
    if(!cmdFiltered.length){ cmdList.innerHTML = '<div class="cmd-empty">No matching commands</div>'; return; }
    var html = '', lastG = '';
    cmdFiltered.forEach(function(a, i){
      if(a.g !== lastG){ html += '<div class="cmd-group">' + a.g + '</div>'; lastG = a.g; }
      html += '<button class="cmd-item' + (i === 0 ? ' sel' : '') + '" type="button" data-ci="' + i + '">'
            + '<span class="l"><span class="ic-s">' + a.ic + '</span><span>' + esc(a.label) + '</span></span>'
            + '<span class="hint-k">' + a.hint + '</span></button>';
    });
    cmdList.innerHTML = html;
    var items = cmdList.querySelectorAll('.cmd-item');
    items.forEach(function(btn){
      btn.addEventListener('pointerenter', function(){
        var idx = parseInt(btn.getAttribute('data-ci'), 10);
        if(items[cmdSel]) items[cmdSel].classList.remove('sel');
        cmdSel = idx;
        btn.classList.add('sel');
      });
      btn.addEventListener('click', function(){
        var idx = parseInt(btn.getAttribute('data-ci'), 10);
        closeCmd();
        cmdFiltered[idx].fn();
      });
    });
  }
  function openCmd(){
    cmdBg.classList.add('open');
    cmdBg.setAttribute('aria-hidden','false');
    document.body.style.overflow = 'hidden';
    cmdInput.value = '';
    renderCmd('');
    setTimeout(function(){ cmdInput.focus(); }, 20);
  }
  function closeCmd(){
    cmdBg.classList.remove('open');
    cmdBg.setAttribute('aria-hidden','true');
    document.body.style.overflow = '';
  }
  document.getElementById('openCmd').addEventListener('click', openCmd);
  document.getElementById('dockCmd').addEventListener('click', openCmd);
  cmdBg.addEventListener('click', function(e){ if(e.target === cmdBg) closeCmd(); });
  cmdInput.addEventListener('input', function(){ renderCmd(cmdInput.value); });
  cmdInput.addEventListener('keydown', function(e){
    var items = cmdList.querySelectorAll('.cmd-item');
    if(!items.length) return;
    if(e.key === 'ArrowDown'){
      e.preventDefault();
      items[cmdSel].classList.remove('sel');
      cmdSel = (cmdSel + 1) % items.length;
      items[cmdSel].classList.add('sel');
      items[cmdSel].scrollIntoView({block:'nearest'});
    } else if(e.key === 'ArrowUp'){
      e.preventDefault();
      items[cmdSel].classList.remove('sel');
      cmdSel = (cmdSel - 1 + items.length) % items.length;
      items[cmdSel].classList.add('sel');
      items[cmdSel].scrollIntoView({block:'nearest'});
    } else if(e.key === 'Enter'){
      e.preventDefault();
      var fn = cmdFiltered[cmdSel] && cmdFiltered[cmdSel].fn;
      closeCmd();
      if(fn) fn();
    }
  });
  addEventListener('keydown', function(e){
    if((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k'){
      e.preventDefault();
      cmdBg.classList.contains('open') ? closeCmd() : openCmd();
    } else if(e.key === 'Escape'){
      if(cmdBg.classList.contains('open')) closeCmd();
      else if(modalBg.classList.contains('open')) closeProject();
    }
  });

  /* ---------- Interactive Dot-Grid Canvas (Optimized) ---------- */
  (function(){
    var c = document.getElementById('dots'), x = c.getContext('2d');
    var G = 28, D = [], W, H, mx = -999, my = -999, raf = 0, active = false;
    function hash(i){ var s = Math.sin(i * 127.1) * 43758.5453; return s - Math.floor(s); }
    function size(){
      var dpr = Math.min(devicePixelRatio || 1, 2);
      W = innerWidth; H = innerHeight;
      c.width = W * dpr; c.height = H * dpr;
      c.style.width = W + 'px'; c.style.height = H + 'px';
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
      D = [];
      var cols = Math.ceil(W / G) + 1, rows = Math.ceil(H / G) + 1, k = 0;
      for(var r = 0; r < rows; r++){
        for(var q = 0; q < cols; q++){
          var px = q * G + G / 2, py = r * G + G / 2;
          var e = Math.abs(px - W / 2) / (W / 2);
          e = Math.max(0, (e - 0.42) / 0.58);
          D.push({x:px, y:py, ox:0, oy:0, s:0, a:0.045 + 0.24 * e, f:hash(k++) < 0.09});
        }
      }
    }
    function frame(){
      raf = 0;
      x.clearRect(0, 0, W, H);
      var R = 135, R2 = R * R, rgb = cachedDotRgb, moving = false;
      for(var i = 0; i < D.length; i++){
        var d = D[i], dx = d.x - mx, dy = d.y - my, d2 = dx * dx + dy * dy;
        var t = 0, tx = 0, ty = 0;
        if(d2 < R2){
          var dist = Math.sqrt(d2);
          t = 1 - dist / R;
          var f = t * t * 15 / (dist || 1);
          tx = dx * f; ty = dy * f;
        }
        d.ox += (tx - d.ox) * 0.12;
        d.oy += (ty - d.oy) * 0.12;
        d.s += (t - d.s) * 0.12;
        if(Math.abs(tx - d.ox) > 0.05 || Math.abs(ty - d.oy) > 0.05 || Math.abs(t - d.s) > 0.005) moving = true;
        var rad = 1.9 + d.s * 3, al = Math.min(1, d.a + d.s * 0.65);
        x.beginPath();
        x.arc(d.x + d.ox, d.y + d.oy, rad, 0, 6.2832);
        if(d.f || d.s > 0.52){ x.fillStyle = 'rgba(' + rgb + ',' + (al * 0.85) + ')'; x.fill(); }
        else { x.strokeStyle = 'rgba(' + rgb + ',' + al + ')'; x.lineWidth = 1; x.stroke(); }
      }
      if(!still && (active || moving)) raf = requestAnimationFrame(frame);
    }
    function wake(){ if(!still && !raf) raf = requestAnimationFrame(frame); }
    size(); frame();
    addEventListener('resize', function(){ size(); frame(); });
    if(!still){
      addEventListener('pointermove', function(e){ mx = e.clientX; my = e.clientY; active = true; wake(); }, {passive:true});
      document.documentElement.addEventListener('mouseleave', function(){ mx = my = -999; active = false; wake(); });
    }
  })();

  /* ---------- Click Burst Lines ---------- */
  if(!still){
    document.addEventListener('pointerdown', function(e){
      if(e.target.closest && e.target.closest('input,textarea,.term-body')) return;
      var b = document.createElement('div');
      b.className = 'bu'; b.style.left = e.clientX + 'px'; b.style.top = e.clientY + 'px';
      for(var i = 0; i < 8; i++){
        var l = document.createElement('i');
        l.style.setProperty('--a', (i * 45 + Math.random() * 14 - 7) + 'deg');
        l.style.width = (i % 2 ? 10 : 18) + 'px';
        b.appendChild(l);
      }
      document.body.appendChild(b);
      setTimeout(function(){ b.remove(); }, 600);
    });
  }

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

  /* ---------- Opposing Bottom Marquees ---------- */
  (function(){
    function fill(id, txt){
      var u = txt + ' <b>/</b> ', h = '';
      for(var i = 0; i < 6; i++) h += u;
      document.getElementById(id).innerHTML = h + h;
    }
    fill('s1', 'Thanks for visiting my portfolio');
    fill('s2', 'Crafted with curiosity by Rahul Sharma');
  })();
})();
