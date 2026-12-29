// Movement: the silk bubble in Our story, and the landing page's living pictures.
// Without this script, or when someone's device asks for less movement, the still pictures stay as they are.
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const TAU = Math.PI * 2;

  // Runs draw(seconds, step) on every frame, only while the element is on screen.
  function whileSeen(el, draw) {
    let id = 0, last = 0, t = 0;
    const frame = (now) => {
      const dt = last ? Math.max(0, Math.min((now - last) / 1000, 0.05)) : 0.016;
      last = now; t += dt; draw(t, dt); id = requestAnimationFrame(frame);
    };
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !id) { last = 0; id = requestAnimationFrame(frame); }
      else if (!e.isIntersecting && id) { cancelAnimationFrame(id); id = 0; }
    }).observe(el);
  }

  // The snailfish's body, from head to tail: a wave that grows towards the tail.
  function drawFish(c, fish, w, h, room, beat, push) {
    c.clearRect(0, 0, w, h + room * 2);
    const strip = 2, k = fish.width / w, reach = h * (0.13 + 0.16 * push);
    for (let i = 0; i < w; i += strip) {
      const s = i / w, bend = (0.05 + s ** 1.9) * reach * Math.sin(beat - s * 4.2);
      c.drawImage(fish, i * k, 0, strip * k, fish.height, i, room + bend, strip, h);
    }
  }

  // ---------- Our story: the bubble's edge opens like silk into the communal constellation, as the story is read ----------
  // The edge is a bundle of hair-fine threads. From the top, and round clockwise, they loosen into long curves that sweep
  // round the bubble from six quiet lights, some ending in a tiny dot, and a tunnel of
  // silk opens through them, flowing slowly outwards. Lots of tiny particles come together into it,
  // and at the end the lines melt away and the particles alone make ripples that spread slowly outwards.
  // The silk and the particles part softly round the pointer, and the tunnel leans to it.
  const bubble = document.getElementById("story-bubble");
  if (bubble) {
    const words = document.getElementById("story-body"), canvas = document.createElement("canvas"), c = canvas.getContext("2d");
    canvas.setAttribute("aria-hidden", "true"); bubble.insertBefore(canvas, words); bubble.classList.add("bubble--alive");
    const ease = (v) => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); };
    const chance = (n) => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
    const tones = [[238, 206, 176], [164, 222, 216], [172, 204, 242], [202, 186, 242], [240, 188, 208], [212, 228, 176]];
    const lights = tones.map((o) => {
      const s = document.createElement("canvas"), g = s.getContext("2d"); s.width = s.height = 64;
      const f = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      for (let n = 0; n <= 10; n++) f.addColorStop(n / 10, `rgba(${o},${(0.9 * Math.exp(-((n / 10) ** 2) * 9) * (1 - n / 10)).toFixed(3)})`);
      g.fillStyle = f; g.fillRect(0, 0, 64, 64); return s;
    });
    // where the six lights sit on the edge, as parts of a turn from the top, and the threads that sweep away from each
    const hubs = [0.085, 0.262, 0.408, 0.59, 0.755, 0.915], steps = 120, each = innerWidth < 760 ? 50 : 72;
    const threads = hubs.flatMap((from, h) => Array.from({ length: each }, (_, n) => {
      const i = h * 80 + n, way = n % 2 ? 1 : -1, long = 0.07 + 0.36 * chance(i) ** 1.15;
      return { from, h, by: way * long, end: 0.17 * (chance(i + 1300) - 0.5), bow: (0.13 - 0.27 * chance(i + 2600)) * (0.45 + long * 1.6), p: chance(i + 3900) * TAU, r: n % 5 < 2 ? 1.7 + 1.9 * chance(i + 5200) : 0, n: Math.ceil(10 + long * 50) };
    }));
    // the colour of the silk, painted once: each light's own, melting into the next
    const sheen = document.createElement("canvas"), sg = sheen.getContext("2d"); sheen.width = sheen.height = 256;
    const sf = sg.createConicGradient(-Math.PI / 2, 128, 128), pale = [206, 228, 238];
    sf.addColorStop(0, `rgba(${pale},.8)`); sf.addColorStop(1, `rgba(${pale},.8)`);
    hubs.forEach((h, i) => { sf.addColorStop(h, `rgba(${tones[i]},.72)`); if (i < 5) sf.addColorStop((h + hubs[i + 1]) / 2, `rgba(${pale},${i % 2 ? 0.8 : 0.5})`); });
    sg.fillStyle = sf; sg.fillRect(0, 0, 256, 256);
    // on a slow phone or computer it draws a little less (0 is everything, 2 the least), so that it stays smooth
    let light1 = 0, counted = 0, since = 0, last1 = 0;
    const ripples = 17;
    // the particles: loose in the water at first, they swirl in and gather on the edge and along the tunnel
    const round = innerWidth < 760 ? 300 : 600;
    const dust = Array.from({ length: ripples * round }, (_, n) => {
      const r = Math.random, edge = r() < 0.58;
      return { edge, late: r() < 0.5, ring: n % ripples, off: (r() + r() - 1) * 0.013, turn: (Math.floor(n / ripples) + 0.7 * r()) / round, z: r(), out: (r() + r() + r() - 1.5) * 0.17, far: 1.04 + 0.6 * r(), swirl: (r() - 0.35) * 0.3, wait: r() * 0.62, tone: n % 6, r: 0.4 + 0.6 * r() ** 2, p: r() * TAU, v: 0.3 + 0.6 * r(), go: 0.002 + 0.003 * chance(n % ripples) };
    }).sort((a, b) => a.tone - b.tone);
    // the particles are drawn by the graphics chip where there is one, on a sheet of their own, as soft round dots
    const sheet = document.createElement("canvas"); sheet.setAttribute("aria-hidden", "true"); bubble.insertBefore(sheet, words);
    let gl = sheet.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false }), uSize = null;
    const each5 = new Float32Array(dust.length * 5);
    if (gl) {
      const made = gl.createProgram(), add = (kind, text) => { const s = gl.createShader(kind); gl.shaderSource(s, text); gl.compileShader(s); gl.attachShader(made, s); };
      add(gl.VERTEX_SHADER, `attribute vec4 a; attribute float tone; uniform float side; varying float lit; varying vec3 hue;
        void main() { gl_Position = vec4(a.x / side * 2. - 1., 1. - a.y / side * 2., 0., 1.); gl_PointSize = a.z; lit = a.w;
        hue = ${tones.slice(0, 5).map((o, i) => `tone < ${i}.5 ? vec3(${o.map((v) => (v / 255).toFixed(3))}) :`).join(" ")} vec3(${tones[5].map((v) => (v / 255).toFixed(3))}); }`);
      add(gl.FRAGMENT_SHADER, `precision mediump float; varying float lit; varying vec3 hue;
        void main() { float d = length(gl_PointCoord - .5) * 2.; float k = lit * exp(-d * d * 2.6) * (1. - smoothstep(.8, 1., d)); gl_FragColor = vec4(hue * k, k); }`);
      gl.linkProgram(made);
      if (gl.getProgramParameter(made, gl.LINK_STATUS)) {
        gl.useProgram(made); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, each5.byteLength, gl.DYNAMIC_DRAW);
        const at = gl.getAttribLocation(made, "a"), hue = gl.getAttribLocation(made, "tone");
        gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 4, gl.FLOAT, false, 20, 0); gl.enableVertexAttribArray(hue); gl.vertexAttribPointer(hue, 1, gl.FLOAT, false, 20, 16);
        gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); uSize = gl.getUniformLocation(made, "side");
        sheet.addEventListener("webglcontextlost", () => { gl = null; sheet.style.display = "none"; });
      } else gl = null;
    }
    let D = 0, S = 0, read = 0, gone = 0, now = 0, told = -1, fine = dpr, px = 0, py = 0, tx = 0, ty = 0, press = 0, held = 0, leanX = 0, leanY = 0, spin = 0;
    const size = () => { D = bubble.clientWidth; S = D * 1.7; fine = Math.min(dpr, [D > 420 ? 1.5 : 2, 1.15, 0.9][light1]); canvas.width = canvas.height = S * fine; if (gl) { sheet.width = sheet.height = S * Math.min(dpr, 2); gl.viewport(0, 0, sheet.width, sheet.height); } };
    size(); new ResizeObserver(size).observe(bubble);
    // how loose the silk is at a place on the edge, and how far out one thread lies there
    const loose = (turn) => { const seam = ease(turn / 0.08), whole = ease((gone - 1) / 0.25); return ease((gone - turn) / 0.25) * (seam + (1 - seam) * whole); };
    const breath = (turn) => 0.009 * Math.sin(turn * TAU * 2 + now * 0.13) + 0.006 * Math.sin(turn * TAU * 3 - now * 0.09);
    // the pointer, over the bubble and the water round it
    const water = bubble.closest(".story") || bubble;
    const point = (e) => { const r = canvas.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width * S; ty = (e.clientY - r.top) / r.height * S; if (!held && press < 0.05) { px = tx; py = ty; } held = 1; };
    const leave = () => { held = 0; };
    water.addEventListener("pointermove", point, { passive: true }); water.addEventListener("pointerdown", point, { passive: true });
    ["pointerleave", "pointercancel"].forEach((n) => water.addEventListener(n, leave));
    water.addEventListener("pointerup", (e) => { if (e.pointerType !== "mouse") leave(); });
    const part = (x, y) => {
      if (press < 0.01) return [x, y];
      const ax = x - px, ay = y - py, reach = D * 0.27, near = (ax * ax + ay * ay) / (reach * reach);
      if (near >= 1) return [x, y];
      const f = (1 - near) ** 2 * press * D * 0.046 / Math.sqrt(ax * ax + ay * ay + D * D * 0.0016);
      return [x + ax * f, y + ay * f];
    };
    // a place in the tunnel: how far out it is, and where that lies once the tunnel leans
    const inside = (a, q) => part(S / 2 + D / 2 * (q * Math.cos(a) + (1 - q) * leanX), S / 2 + D / 2 * (q * Math.sin(a) + (1 - q) * leanY));
    const wide = (z) => 0.4 * 3.75 ** z;
    // faint where the words are, and gone at both ends
    const seen = (z) => { const q = wide(z); return Math.sin(z * Math.PI) ** 0.8 * (0.3 + 0.7 * ease((q - 0.66) / 0.24)); };
    const rings = 20, runs = innerWidth < 760 ? 30 : 44;
    const spot = (turn, out) => {
      const w = turn - Math.floor(turn), k = loose(w), a = turn * TAU - Math.PI / 2, q = (D / 2 - 2) * (1 + k * (breath(turn) + out));
      return [...part(S / 2 + q * Math.cos(a), S / 2 + q * Math.sin(a)), k];
    };
    whileSeen(bubble, (t, dt) => {
      const at = performance.now(), gap = at - last1; last1 = at;
      if (gap < 200) { counted++; since += gap; } else counted = since = 0;
      if (since > 1600) { if (since / counted > 30 && light1 < 2) { light1++; size(); } counted = since = 0; }
      now = t;
      const goal = Math.min(1, words.scrollTop / Math.max(1, words.scrollHeight - words.clientHeight - 30));
      read += (goal - read) * Math.min(1, dt * 1.8); gone = read * 1.26;
      const tell = Math.round(ease(read) * 100) / 100; if (tell !== told) bubble.style.setProperty("--read", told = tell);
      c.setTransform(fine, 0, 0, fine, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = "source-over"; c.clearRect(0, 0, S, S);
      c.lineJoin = "round"; c.strokeStyle = "#fff";
      press += (held - press) * Math.min(1, dt * 1.8); px += (tx - px) * Math.min(1, dt * 4); py += (ty - py) * Math.min(1, dt * 4);
      const toX = held ? Math.max(-1, Math.min(1, (tx - S / 2) / D)) * 0.2 : 0.13 * Math.sin(t * 0.21), toY = held ? Math.max(-1, Math.min(1, (ty - S / 2) / D)) * 0.2 : 0.1 * Math.cos(t * 0.17);
      leanX += (toX - leanX) * Math.min(1, dt); leanY += (toY - leanY) * Math.min(1, dt);
      // the tunnel: soft rings that come slowly out of the distance, each turned a little from the last
      const end = ease((read - 0.62) / 0.36), lines = 1 - end; spin += dt * lines; // at the end nothing turns any more
      const depth = ease((read - 0.08) / 0.6) * lines;
      if (depth > 0.01) {
        for (let n = 0; n < rings; n += light1 ? 2 : 1) {
          const z = (n / rings + t * 0.014) % 1, q = wide(z), light = seen(z) * depth;
          for (let s = 0; s < 3; s++) {
            c.beginPath();
            for (let v = 0; v <= 60; v++) {
              const a = v / 60 * TAU, w = q * (1 + 0.035 * Math.sin(2 * a + z * 7 + s * 0.5 + t * 0.12) + 0.02 * Math.sin(3 * a - z * 9 - s * 0.7));
              c.lineTo(...inside(a, w));
            }
            c.globalAlpha = 0.1 * light; c.lineWidth = 0.55; c.stroke();
          }
          c.globalAlpha = 0.01 * light; c.lineWidth = 12 * q; c.stroke();
        }
        // threads that run along it, curling as they go
        for (let n = 0; n < runs; n++) {
          const a = n / runs * TAU + t * 0.018 + 0.12 * Math.sin(n * 2.3), curl = 0.75 + 0.3 * Math.sin(n * 1.7);
          for (let g = 0; g < 4; g++) {
            c.beginPath();
            for (let v = 0; v <= 6; v++) { const z = 0.42 + (g + v / 6) * 0.14; c.lineTo(...inside(a + curl * z, wide(z))); }
            c.globalAlpha = 0.08 * depth * seen(0.42 + (g + 0.5) * 0.14); c.lineWidth = 0.5; c.stroke();
          }
        }
      }
      // the edge itself: a few threads all the way round, close together
      const ends = [], silk = lines > 0.005;
      for (let s = 0; s < 7 && silk; s++) {
        c.beginPath();
        for (let n = 0; n <= steps; n++) {
          const turn = n / steps, a = turn * TAU, [x, y] = spot(turn, 0.022 * Math.sin(2 * a + s * 0.45 + t * 0.11) + 0.014 * Math.sin(3 * a - s * 0.6 - t * 0.08));
          c.lineTo(x, y + (s - 3) * 0.12);
        }
        if (s % 3 === 0) { c.globalAlpha = 0.022 * lines; c.lineWidth = 15; c.stroke(); c.globalAlpha = 0.032 * lines; c.lineWidth = 6; c.stroke(); }
        c.globalAlpha = 0.17 * lines; c.lineWidth = 0.6; c.stroke();
      }
      // the long threads, which lie on the edge until it opens
      c.lineWidth = 0.5; c.globalAlpha = 0.09 * lines;
      const skip = light1 + 1; c.globalAlpha *= [1, 1.3, 1.6][light1];
      if (silk) for (let n = 0; n < threads.length; n++) {
        const o = threads[n]; if (n % skip) { ends.push(null); continue; }
        const bow = o.bow + 0.012 * Math.sin(t * 0.19 + o.p);
        c.beginPath(); let last;
        for (let n = 0; n <= o.n; n++) {
          const u = n / o.n; last = spot(o.from + o.by * u, o.end * u * u + bow * Math.sin(u * Math.PI));
          c.lineTo(last[0], last[1]);
        }
        c.stroke(); ends.push(last);
      }
      if (silk) { c.globalAlpha = 1; c.globalCompositeOperation = "source-in"; c.drawImage(sheen, 0, 0, S, S); c.globalCompositeOperation = "source-over"; }
      if (silk) threads.forEach((o, n) => {
        if (!o.r || !ends[n]) return; const [x, y, k] = ends[n]; if (k < 0.02) return;
        c.globalAlpha = lines * k * (0.38 + 0.14 * Math.sin(t * 0.45 + o.p)); c.drawImage(lights[o.h], x - o.r, y - o.r, o.r * 2, o.r * 2);
      });
      let tone = -1;
      for (let n = 0; n < dust.length; n += gl ? 1 : skip) {
        const o = dust[n];
        const g = ease((read - o.wait) / 0.38), z = (o.z + t * 0.014) % 1;
        const home = o.edge ? 1 + breath(o.turn) + o.out + 0.01 * Math.sin(t * o.v + o.p) : wide(z), lit = o.edge ? 1 : seen(z);
        const e = ease(end * 1.35 - 0.35 * o.wait / 0.62), a = (o.turn + spin * o.go + (1 - g) * o.swirl) * TAU + (o.edge ? 0 : 0.8 * z * (1 - e)), far = o.far + 0.02 * Math.sin(t * o.v * 0.7 + o.p);
        // the ripple this particle settles on: born on the inside, each dot at its own moment, it drifts straight outwards and dies away
        const w = (o.ring / ripples + t * 0.016) % 1, born = ease((w - o.wait * 0.22) / 0.13);
        const wave = 0.7 + 0.94 * w + o.off + 0.008 * Math.sin(3 * a + o.ring * 1.9) + 0.006 * Math.sin(5 * a - o.ring * 2.7);
        const now1 = far + (home - far) * g, [x, y] = inside(a, now1 + (wave - now1) * e);
        if (!gl && o.tone !== tone) c.fillStyle = `rgb(${tones[tone = o.tone]})`;
        const before = (0.14 + (0.42 * lit - 0.14) * g) * (o.late ? 0.55 : 0.9), after = 0.68 * born * (1 - w) ** 1.1;
        // they grow faint round the small words at the bottom of the bubble, which stay easy to read
        const quiet = 1 - 0.9 * e * ease(1.7 - Math.hypot((x - S / 2) / 88, (y - S / 2 - D * 0.427) / 17));
        const lit1 = (before + (after - before) * e) * quiet * (0.72 + 0.28 * Math.sin(t * o.v * 1.6 + o.p));
        const d = o.r * (1.75 + 0.35 * e) * (1 - 0.5 * e * (1 - born));
        if (gl) { const f = n * 5; each5[f] = x; each5[f + 1] = y; each5[f + 2] = (d * 1.9 + 0.6) * Math.min(dpr, 2); each5[f + 3] = Math.min(1, lit1 * 1.35); each5[f + 4] = o.tone; continue; }
        c.globalAlpha = lit1; c.fillRect(x - d / 2, y - d / 2, d, d);
      }
      if (gl) { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform1f(uSize, S); gl.bufferSubData(gl.ARRAY_BUFFER, 0, each5); gl.drawArrays(gl.POINTS, 0, dust.length); }
      if (silk) hubs.forEach((turn, i) => {
        const [x, y, k] = spot(turn, 0); if (k < 0.02) return;
        const glow = 11 + Math.sin(t * 0.4 + i * 2); c.globalAlpha = 0.26 * k * lines; c.drawImage(lights[i], x - glow, y - glow, glow * 2, glow * 2);
        c.globalAlpha = 0.42 * k * lines; c.drawImage(lights[i], x - 3.5, y - 3.5, 7, 7);
      });
    });
  }

  // ---------- the testimonies: the snailfish swims among the cards ----------
  // It crosses between the cards one way and behind them all the other, turning round out of sight.
  // While someone has the cards fanned out to read, it stays behind them. On a phone it swims below the row.
  const deck = document.getElementById("quotes");
  if (deck) {
    const place = deck.parentNode, still = place.querySelector(".voices__fish"), fish = new Image();
    fish.onload = () => {
      const canvas = document.createElement("canvas"), c = canvas.getContext("2d");
      canvas.className = "voices__swim"; canvas.setAttribute("aria-hidden", "true");
      if (still) still.style.display = "none";
      let w, h, room, phone;
      const size = () => {
        phone = innerWidth <= 640;
        w = Math.round(Math.max(170, Math.min(innerWidth * 0.22, 290)) * dpr);
        h = Math.round(w * fish.height / fish.width); room = Math.round(h * 0.45);
        canvas.width = w; canvas.height = h + room * 2; canvas.style.width = w / dpr + "px";
        const home = phone ? place : deck;
        if (canvas.parentNode !== home) home.append(canvas);
      };
      size(); addEventListener("resize", size);
      let u = 5.6, beat = 0, pitch = 0, away = false;
      whileSeen(place, (t, dt) => {
        const push = Math.max(0, Math.sin(t * TAU / 6.5)) ** 2;
        u += dt * (away ? 0.7 : 0.09 + 0.13 * push); beat += dt * (2.2 + 6.5 * push);
        const home = canvas.parentNode, W = home.clientWidth, H = home.clientHeight, half = w / dpr / 2;
        const at = (v) => [W / 2 + (innerWidth / 2 + half + 30) * Math.sin(v),
          phone ? H - 62 + 14 * Math.sin(1.7 * v) : H * (0.4 + 0.27 * Math.sin(1.7 * v + 0.6) + 0.04 * Math.sin(3.1 * v))];
        const [x, y] = at(u), [x2, y2] = at(u + 0.01), dx = x2 - x, dy = y2 - y;
        const flip = dx > 0 ? -1 : 1;                              // the picture faces left
        const aim = Math.max(-0.35, Math.min(0.35, Math.atan2(dy, Math.abs(dx) + 0.4)));
        pitch += (aim - pitch) * Math.min(1, dt * 2);
        away = Math.abs(x - W / 2) > innerWidth / 2 + half;        // out of sight, it turns round quickly
        const reading = deck.querySelector(".lift, .chosen");
        canvas.style.zIndex = phone ? 0 : dx > 0 && !reading ? 2 : -1;
        canvas.style.transform = `translate(${(x - half).toFixed(1)}px,${(y - canvas.height / dpr / 2).toFixed(1)}px) scaleX(${flip}) rotate(${(-pitch + Math.sin(beat) * 0.02).toFixed(4)}rad)`;
        drawFish(c, fish, w, h, room, beat, push);
      });
    };
    fish.src = "images/snailfish-swim.webp";
  }

  // ---------- the constellations: the picture gathers out of particles of its own light, then keeps drifting ----------
  document.querySelectorAll("[data-particles]").forEach((img) => {
    const start = () => {
      const box = img.parentElement, canvas = document.createElement("canvas"), c = canvas.getContext("2d");
      canvas.className = "particles"; canvas.setAttribute("aria-hidden", "true"); box.append(canvas); box.classList.add("is-alive");
      const sw = 300, sh = Math.round(sw * img.naturalHeight / img.naturalWidth);
      const s = document.createElement("canvas"); s.width = sw; s.height = sh;
      const sc = s.getContext("2d", { willReadFrequently: true }); sc.drawImage(img, 0, 0, sw, sh);
      const px = sc.getImageData(0, 0, sw, sh).data;
      const all = innerWidth < 760 ? 1600 : 3200, dots = [];
      for (let tries = 0; dots.length < all && tries < 400000; tries++) {
        const x = Math.random() * sw | 0, y = Math.random() * sh | 0, i = (y * sw + x) * 4;
        const light = Math.max(px[i], px[i + 1], px[i + 2]) / 255;
        if (light < 0.17 || Math.random() > 0.12 + Math.min(light, 0.5) * 0.5) continue;
        const lift = 1 / Math.max(light, 0.55), a = Math.random() * TAU, far = 0.15 + Math.random() * 0.45;
        const q = (v) => Math.min(255, Math.round(v * lift / 16) * 16);
        dots.push({ x: (x + Math.random()) / sw, y: (y + Math.random()) / sh, ox: Math.cos(a) * far, oy: Math.sin(a) * far,
          c: `rgb(${q(px[i])},${q(px[i + 1])},${q(px[i + 2])})`, r: 0.5 + Math.random() * 0.75 + light * 0.4,
          p: Math.random() * TAU, v: 0.25 + Math.random() * 0.6, d: 0.006 + Math.random() * 0.026 * (1.3 - light), wait: Math.random() * 1.1, light });
      }
      dots.sort((a, b) => (a.c < b.c ? -1 : 1));
      let W, H, mx = -9, my = -9;
      const size = () => { W = box.clientWidth; H = box.clientHeight; canvas.width = W * dpr; canvas.height = H * dpr; };
      size(); new ResizeObserver(size).observe(box);
      box.addEventListener("pointermove", (e) => { const b = box.getBoundingClientRect(); mx = (e.clientX - b.left) / W; my = (e.clientY - b.top) / H; });
      box.addEventListener("pointerleave", () => { mx = my = -9; });
      whileSeen(box, (t) => {
        c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H); c.globalCompositeOperation = "lighter";
        let colour = "";
        for (const o of dots) {
          const g = Math.max(0, Math.min(1, (t - o.wait) / 2.6)), away = (1 - g) ** 3;
          let x = o.x + o.ox * away + Math.sin(t * o.v + o.p + o.y * 5) * o.d, y = o.y + o.oy * away + Math.cos(t * o.v * 0.8 + o.p + o.x * 5) * o.d;
          const ax = x - mx, ay = y - my, near = ax * ax + ay * ay;
          if (near < 0.02) { const f = (1 - near / 0.02) * 0.05 / Math.sqrt(near + 0.0004); x += ax * f; y += ay * f; }
          if (o.c !== colour) c.fillStyle = colour = o.c;
          c.globalAlpha = Math.min(1, (0.5 + o.light * 0.5) * (0.65 + 0.35 * Math.sin(t * o.v * 2.4 + o.p)) * (0.15 + 0.85 * g));
          c.beginPath(); c.arc(x * W, y * H, o.r, 0, TAU); c.fill();
        }
      });
    };
    if (img.complete && img.naturalWidth) start(); else img.addEventListener("load", start, { once: true });
  });

  // ---------- the doses: the wave flows and the particles drift, fuller and faster with each dose ----------
  const doses = { micro: [34, 1, 0.32, 0.5], medium: [80, 2.3, 0.62, 0.75], macro: [170, 4, 0.8, 1] };
  document.querySelectorAll("[data-dose]").forEach((img) => {
    const [n, waves, tall, pace] = doses[img.dataset.dose];
    const canvas = document.createElement("canvas"), c = canvas.getContext("2d"), W = 260, H = 110;
    canvas.className = "dose__picture"; canvas.setAttribute("aria-hidden", "true"); canvas.width = W * dpr; canvas.height = H * dpr;
    img.after(canvas); img.style.display = "none";
    const dots = Array.from({ length: n }, () => ({ x: Math.random(), y: Math.random(), r: 0.7 + Math.random() ** 2 * 4.2, p: Math.random() * TAU, v: 0.4 + Math.random() * 0.8, a: 0.45 + Math.random() * 0.5 }));
    whileSeen(canvas, (t) => {
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
      const line = (x) => H / 2 + Math.sin(x / W * TAU * waves - t * pace * 1.3) * H * 0.36 * tall;
      const fade = c.createLinearGradient(0, 0, W, 0);
      fade.addColorStop(0, "rgba(140,122,190,0)"); fade.addColorStop(0.12, "rgba(140,122,190,.75)"); fade.addColorStop(0.88, "rgba(140,122,190,.75)"); fade.addColorStop(1, "rgba(140,122,190,0)");
      c.strokeStyle = fade; c.lineWidth = 4; c.lineJoin = "round"; c.beginPath();
      for (let x = 0; x <= W; x += 2) c.lineTo(x, line(x));
      c.stroke();
      c.fillStyle = "#f3fbff";
      for (const o of dots) {
        const x = (((o.x + t * pace * o.v * 0.02) % 1) + 1) % 1, y = o.y * H + Math.sin(t * o.v * pace + o.p) * 7 + (line(x * W) - H / 2) * 0.22;
        c.globalAlpha = o.a * Math.min(1, x * 9, (1 - x) * 9);
        c.beginPath(); c.arc(x * W, Math.max(5, Math.min(H - 5, y)), o.r, 0, TAU); c.fill();
      }
      c.globalAlpha = 1;
    });
  });
})();
