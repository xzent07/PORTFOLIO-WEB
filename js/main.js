var s = [
  "Wireshark",
  "Burp Suite",
  "Python",
  "Java",
  "Flask",
  "JavaScript",
  "HTML",
  "CSS",
  "MongoDB",
  "Figma",
  "Canva",
  "OpenAI Whisper",
  "Prompt Engineering",
  "SQL Injection",
  "Broken Access Control",
  "Penetration Testing",
  "Wix",
  "Markdown",
];
(function () {
  var st = document.getElementById("stage"),
    sv = document.getElementById("snake"),
    hl = document.getElementById("hello");
  var unit = s.join("   •   ") + "   •   ",
    still = matchMedia("(prefers-reduced-motion:reduce)").matches,
    off = 0,
    ul = 1,
    tp;
  function build() {
    var W = innerWidth + 400,
      N = 400,
      A = Math.min(70, innerWidth / 10),
      per = innerWidth < 700 ? 110 : 170,
      d = "";
    for (var i = 0; i <= N; i++) {
      var x = -W / 2 + (W * i) / N,
        y = A * Math.sin(x / per);
      d += (i ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1);
    }
    sv.innerHTML =
      '<defs><path id="sp" d="' +
      d +
      '"/></defs><text><textPath id="tp" href="#sp"></textPath></text>';
    tp = document.getElementById("tp");
    tp.textContent = unit;
    ul = tp.getComputedTextLength() || 1;
    var P = document.getElementById("sp").getTotalLength();
    tp.textContent = new Array(Math.ceil((P + ul) / ul) + 2).join(unit);
  }
  build();
  addEventListener("resize", build);
  if (!still)
    (function f() {
      off = (off + 0.7) % ul;
      tp.setAttribute("startOffset", -off);
      requestAnimationFrame(f);
    })();
  var cols = ["#2b7fff", "#ef4444", "#f59e0b", "#10b981", "#a855f7", "#ec4899"];
  Array.prototype.forEach.call(hl.querySelectorAll(".nm span"), function (el, n) {
    el.style.animationDelay = 300 + n * 70 + "ms";
    el.addEventListener("mouseenter", function () {
      el.style.color = cols[Math.floor(Math.random() * cols.length)];
    });
    el.addEventListener("mouseleave", function () {
      el.style.color = "";
    });
  });
  st.addEventListener("mousemove", function (e) {
    var b = st.getBoundingClientRect(),
      x = (e.clientX - b.left) / b.width - 0.5,
      y = (e.clientY - b.top) / b.height - 0.5;
    hl.style.transform = "rotateY(" + x * 30 + "deg) rotateX(" + -y * 30 + "deg)";
  });
  st.addEventListener("mouseleave", function () {
    hl.style.transform = "";
  });
  var hi = document.getElementById("hi"),
    L = [
      ["ラフル・シャルマ", "ja"],
      ["拉胡尔·沙尔马", "zh"],
      ["راہول شرما", "ur"],
      ["రాహుల్ శర్మ", "te"],
      ["ராகுல் சர்மா", "ta"],
      ["রাহুল শর্মা", "bn"],
      ["라훌 샤르마", "ko"],
      ["Рахул Шарма", "ru"],
      ["راهول شارما", "ar"],
      ["ਰਾਹੁਲ ਸ਼ਰਮਾ", "pa"],
      ["Ραχούλ Σαρμά", "el"],
      ["ราหุล ชาร์มา", "th"],
    ],
    li = 0,
    lt;
  L = [
    ["शर्मा", "hi"],
    ["シャルマ", "ja"],
    ["沙尔马", "zh"],
    ["شرما", "ur"],
    ["శర్మ", "te"],
    ["சர்மா", "ta"],
    ["শর্মা", "bn"],
    ["샤르마", "ko"],
    ["Шарма", "ru"],
    ["شارما", "ar"],
    ["ਸ਼ਰਮਾ", "pa"],
    ["Σαρμά", "el"],
    ["ชาร์มา", "th"],
  ];
  function show(k) {
    hi.textContent = k[0];
    hi.lang = k[1];
    hi.dir = k[1] == "ur" || k[1] == "ar" ? "rtl" : "ltr";
  }
  if (!still)
    setInterval(function () {
      hi.style.opacity = 0;
      setTimeout(function () {
        li = (li + 1) % L.length;
        show(L[li]);
        hi.style.opacity = 1;
      }, 650);
    }, 3200);
})();
var w = ["hands-on labs", "real incidents", "clear writing", "the fundamentals"],
  i = 0,
  r = document.getElementById("rot");
setInterval(function () {
  i = (i + 1) % w.length;
  r.textContent = w[i];
}, 2200);
(function () {
  var tm = document.getElementById("tm"),
    ap = document.getElementById("ap"),
    dt = document.getElementById("dt");
  function tick() {
    var d = new Date(),
      h = d.getHours(),
      m = d.getMinutes();
    ap.textContent = h >= 12 ? "pm" : "am";
    h = h % 12 || 12;
    tm.textContent = (h < 10 ? "0" : "") + h + ":" + (m < 10 ? "0" : "") + m;
    dt.textContent = d.toLocaleDateString("en-US", { month: "long", day: "numeric" });
  }
  tick();
  setInterval(tick, 1000);
  if (!matchMedia("(prefers-reduced-motion:reduce)").matches)
    document.addEventListener("pointerdown", function (e) {
      var b = document.createElement("div");
      b.className = "bu";
      b.style.left = e.clientX + "px";
      b.style.top = e.clientY + "px";
      for (var i = 0; i < 8; i++) {
        var l = document.createElement("i");
        l.style.setProperty("--a", i * 45 + Math.random() * 16 - 8 + "deg");
        l.style.width = (i % 2 ? 12 : 20) + "px";
        b.appendChild(l);
      }
      document.body.appendChild(b);
      setTimeout(function () {
        b.remove();
      }, 650);
    });
})();
(function () {
  var c = document.getElementById("dots"),
    x = c.getContext("2d"),
    G = 20,
    D = [],
    W,
    H,
    mx = -999,
    my = -999,
    still = matchMedia("(prefers-reduced-motion:reduce)").matches;
  function hash(i) {
    var s = Math.sin(i * 127.1) * 43758.5453;
    return s - Math.floor(s);
  }
  function size() {
    var dpr = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth;
    H = innerHeight;
    c.width = W * dpr;
    c.height = H * dpr;
    c.style.width = W + "px";
    c.style.height = H + "px";
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    D = [];
    var cols = Math.ceil(W / G) + 1,
      rows = Math.ceil(H / G) + 1,
      k = 0;
    for (var r = 0; r < rows; r++)
      for (var q = 0; q < cols; q++) {
        var px = q * G + G / 2,
          py = r * G + G / 2,
          e = Math.abs(px - W / 2) / (W / 2);
        e = Math.max(0, (e - 0.45) / 0.55);
        D.push({ x: px, y: py, ox: 0, oy: 0, s: 0, a: 0.05 + 0.3 * e, f: hash(k++) < 0.1 });
      }
  }
  function frame() {
    x.clearRect(0, 0, W, H);
    var R = 130;
    for (var i = 0; i < D.length; i++) {
      var d = D[i],
        dx = d.x - mx,
        dy = d.y - my,
        dist = Math.sqrt(dx * dx + dy * dy),
        t = dist < R ? 1 - dist / R : 0,
        tx = 0,
        ty = 0;
      if (t > 0) {
        var f = (t * t * 16) / (dist || 1);
        tx = dx * f;
        ty = dy * f;
      }
      d.ox += (tx - d.ox) * 0.12;
      d.oy += (ty - d.oy) * 0.12;
      d.s += (t - d.s) * 0.12;
      var rad = 2.2 + d.s * 3.2,
        al = Math.min(1, d.a + d.s * 0.7);
      x.beginPath();
      x.arc(d.x + d.ox, d.y + d.oy, rad, 0, 6.2832);
      if (d.f || d.s > 0.55) {
        x.fillStyle = "rgba(37,99,235," + al * 0.9 + ")";
        x.fill();
      } else {
        x.strokeStyle = "rgba(37,99,235," + al + ")";
        x.lineWidth = 1;
        x.stroke();
      }
    }
    if (!still) requestAnimationFrame(frame);
  }
  size();
  frame();
  addEventListener("resize", function () {
    size();
    if (still) frame();
  });
  if (!still) {
    addEventListener("pointermove", function (e) {
      mx = e.clientX;
      my = e.clientY;
    });
    document.documentElement.addEventListener("mouseleave", function () {
      mx = my = -999;
    });
  }
})();
(function () {
  if (!matchMedia("(hover:hover) and (pointer:fine)").matches) return;
  var a = document.getElementById("cur"),
    b = document.getElementById("cur2"),
    px = 0,
    py = 0,
    bx = 0,
    by = 0,
    on = false,
    k = matchMedia("(prefers-reduced-motion:reduce)").matches ? 1 : 0.18;
  document.documentElement.classList.add("nocur");
  addEventListener("pointermove", function (e) {
    px = e.clientX;
    py = e.clientY;
    if (!on) {
      on = true;
      bx = px;
      by = py;
      a.style.opacity = 1;
      b.style.opacity = 1;
    }
    var t = e.target;
    b.classList.toggle("h", !!(t.closest && t.closest("a,button,.proj,.nm span,.hl")));
  });
  addEventListener("pointerdown", function () {
    b.classList.add("d");
  });
  addEventListener("pointerup", function () {
    b.classList.remove("d");
  });
  document.documentElement.addEventListener("mouseleave", function () {
    on = false;
    a.style.opacity = 0;
    b.style.opacity = 0;
  });
  (function f() {
    bx += (px - bx) * k;
    by += (py - by) * k;
    a.style.transform = "translate(" + px + "px," + py + "px)";
    b.style.transform = "translate(" + bx + "px," + by + "px)";
    requestAnimationFrame(f);
  })();
})();
(function () {
  function f(id, t) {
    var u = t + " <b>|</b> ",
      h = "";
    for (var i = 0; i < 6; i++) h += u;
    document.getElementById(id).innerHTML = h + h;
  }
  f("s1", "Thanks for visiting my portfolio!");
  f("s2", "Code &amp; Crafted with 💛 by Rahul Sharma");
})();
