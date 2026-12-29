// Movement: the fish that swims through Our story, and the landing page's living pictures.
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

  // ---------- the snailfish: swims like the koi on Acoustic States, a few tail beats, then a glide ----------
  const pond = document.querySelector(".story__pond");
  if (pond) {
    const still = document.querySelector(".story__creature--snail");
    const text = document.querySelector(".story__text");
    const fish = new Image();
    fish.onload = () => {
      const canvas = document.createElement("canvas"), c = canvas.getContext("2d");
      pond.append(canvas); if (still) still.style.display = "none";
      let w, h, room;
      const size = () => {
        w = Math.round(Math.max(170, Math.min(innerWidth * 0.24, 330)) * dpr);
        h = Math.round(w * fish.height / fish.width); room = Math.round(h * 0.45);
        canvas.width = w; canvas.height = h + room * 2;
        canvas.style.width = w / dpr + "px";
      };
      size(); addEventListener("resize", size);
      let u = 2.3, beat = 0, pitch = 0, seen = 0;
      whileSeen(pond, (t, dt) => {
        const W = innerWidth, H = innerHeight;
        const push = Math.max(0, Math.sin(t * TAU / 6.5)) ** 2;
        u += dt * (0.07 + 0.12 * push);
        beat += dt * (2.2 + 6.5 * push);
        const half = w / dpr / 2;
        // it leaves one edge, turns round out of sight, and comes back
        const at = (v) => [W / 2 + (W / 2 + half + 40) * Math.sin(v), H * (0.52 + 0.26 * Math.sin(1.7 * v + 0.6) + 0.05 * Math.sin(3.1 * v))];
        const [x, y] = at(u), [x2, y2] = at(u + 0.01), dx = x2 - x, dy = y2 - y;
        const flip = dx > 0 ? -1 : 1;                              // the picture faces left
        const aim = Math.max(-0.35, Math.min(0.35, Math.atan2(dy, Math.abs(dx) + 0.4)));
        pitch += (aim - pitch) * Math.min(1, dt * 2);
        // softer while it passes behind the words, so they stay easy to read
        const box = text.getBoundingClientRect();
        const over = Math.max(0, Math.min(1, Math.min(x + half - box.left, box.right - x + half) / half));
        seen += ((1 - 0.55 * over) - seen) * Math.min(1, dt * 2.5);
        canvas.style.opacity = seen.toFixed(3);
        canvas.style.transform = `translate(${(x - half).toFixed(1)}px,${(y - canvas.height / dpr / 2).toFixed(1)}px) scaleX(${flip}) rotate(${(-pitch + Math.sin(beat) * 0.02).toFixed(4)}rad)`;
        // the body: a wave that grows from the head to the tail
        drawFish(c, fish, w, h, room, beat, push);
      });
    };
    fish.src = "images/snailfish-swim.webp";
  }

  // ---------- Our story: loose particles gather into a constellation as the story is read ----------
  // Each passage appears in the middle in turn. How far someone has scrolled decides how much has gathered:
  // scattered through the water at the title, one whole constellation by the last line.
  const sky = document.getElementById("story-sky");
  if (sky) {
    const stage = sky.firstElementChild, passages = [...stage.querySelectorAll(".passage")], more = document.getElementById("story-more");
    const last = passages.length - 1, canvas = document.createElement("canvas"), c = canvas.getContext("2d");
    canvas.setAttribute("aria-hidden", "true"); stage.prepend(canvas);
    sky.style.setProperty("--steps", last); sky.closest(".story").classList.add("story--alive"); more.hidden = false;
    const rnd = Math.random, ease = (v) => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); };
    const tones = [[122, 184, 168], [127, 176, 207], [168, 146, 216], [206, 140, 161], [210, 162, 122], [208, 194, 141]]
      .map((o) => o.map((v, i) => Math.min(255, Math.round((v * 0.85 + [205, 215, 245][i] * 0.15) * 1.14))));
    // a soft light for each colour, drawn once
    const lights = tones.map((o) => {
      const s = document.createElement("canvas"), g = s.getContext("2d"); s.width = s.height = 64;
      const f = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      f.addColorStop(0, "rgba(255,255,255,.95)"); f.addColorStop(0.12, `rgba(${o},.75)`); f.addColorStop(0.4, `rgba(${o},.18)`); f.addColorStop(1, `rgba(${o},0)`);
      g.fillStyle = f; g.fillRect(0, 0, 64, 64); return s;
    });
    // a place on a globe, a place loose in the water, and when in the story it gathers
    const point = (a, up, tone, when) => ({ gx: Math.sqrt(1 - up * up) * Math.cos(a), gy: up, gz: Math.sqrt(1 - up * up) * Math.sin(a), tone, when,
      lx: rnd() * 1.1 - 0.05, ly: rnd() * 1.1 - 0.05, p: rnd() * TAU, v: 0.4 + rnd() * 1.1, r: 0.6 + rnd() ** 3 * 2.2, x: 0, y: 0, z: 0, k: 0 });
    const stars = Array.from({ length: 9 }, (_, i) => point(i * 2.4 + 0.5, (i * 4 % 9 + 0.5) / 4.5 - 1, i % 6, i / 9 * 0.8));
    const dots = [], threads = tones.map(() => []), all = innerWidth < 760 ? 260 : 480;
    for (let i = 0; i < all; i++) {
      const when = rnd(), o = point(rnd() * TAU, rnd() * 2 - 1, 0, when);
      let near = 0, best = 9;
      stars.forEach((s, j) => { const d = (s.gx - o.gx) ** 2 + (s.gy - o.gy) ** 2 + (s.gz - o.gz) ** 2 + rnd() * 0.6; if (d < best) { best = d; near = j; } });
      const s = stars[near]; o.tone = s.tone;
      if (rnd() < 0.5) {                                             // some sit closer to their star, still on the globe
        const m = 0.25 + rnd() * 0.6; for (const g of ["gx", "gy", "gz"]) o[g] = s[g] + (o[g] - s[g]) * m;
        const n = Math.hypot(o.gx, o.gy, o.gz) || 1; o.gx /= n; o.gy /= n; o.gz /= n;
      }
      dots.push(o); threads[o.tone].push([o, s, (rnd() - 0.5) * 0.5]);
      if (i && rnd() < 0.6) threads[o.tone].push([o, dots[rnd() * i | 0], (rnd() - 0.5) * 0.5]);
      if (rnd() < 0.4) threads[o.tone].push([o, stars[rnd() * 9 | 0], (rnd() - 0.5) * 0.5]);
    }
    stars.forEach((s, i) => stars.forEach((o, j) => { if (j > i) threads[s.tone].push([s, o, (rnd() - 0.5) * 0.4]); }));
    let fine = dpr, dark = 0, W = 0, H = 0, here = -1, read = 0, wide = 200, tall = 60, mx = -999, my = -999;
    const size = () => { W = stage.clientWidth; H = stage.clientHeight; fine = Math.min(dpr, W * H > 700000 ? 1.5 : 2); canvas.width = W * fine; canvas.height = H * fine; };
    size(); new ResizeObserver(size).observe(stage);
    const step = () => Math.max(0, Math.min(last, -sky.getBoundingClientRect().top / ((sky.offsetHeight - H) / last)));
    const turn = () => {
      const n = Math.round(step()); if (n === here) return;
      here = n; passages.forEach((p, i) => p.classList.toggle("is-here", i === n)); more.classList.toggle("is-done", n === last);
    };
    addEventListener("scroll", turn, { passive: true }); addEventListener("resize", turn); turn(); read = step() / last;
    more.addEventListener("click", () => {
      const top = scrollY + sky.getBoundingClientRect().top + (sky.offsetHeight - H) / last * Math.min(last, here + 1);
      scrollTo({ top, behavior: "smooth" });
    });
    stage.addEventListener("pointermove", (e) => { const b = stage.getBoundingClientRect(); mx = e.clientX - b.left; my = e.clientY - b.top; });
    stage.addEventListener("pointerleave", () => { mx = my = -999; });
    whileSeen(stage, (t, dt) => {
      read += (step() / last - read) * Math.min(1, dt * 2.6);
      const X = W / 2, Y = H / 2 + 28, R = Math.min(H * 0.42, W * 0.47) * (1.22 - 0.22 * ease(read));
      const a = t * 0.05 + read * 1.6, ca = Math.cos(a), sa = Math.sin(a), b = 0.12 * Math.sin(t * 0.13), cb = Math.cos(b), sb = Math.sin(b);
      const place = (o) => {
        o.k = ease((read * 1.08 - o.when * 0.72) / 0.3);
        const gx = o.gx * ca + o.gz * sa, gz = o.gz * ca - o.gx * sa, gy = o.gy * cb - gz * sb, away = 1 - o.k, swirl = o.k * away * 90;
        o.z = o.gy * sb + gz * cb;
        const lx = o.lx * W + Math.sin(t * o.v * 0.16 + o.p) * 34, ly = o.ly * H + Math.cos(t * o.v * 0.13 + o.p * 2) * 30;
        o.x = lx * away + (X + gx * R) * o.k + swirl * Math.cos(o.p + o.k * 3); o.y = ly * away + (Y + gy * R) * o.k + swirl * Math.sin(o.p + o.k * 3);
        const dx = o.x - mx, dy = o.y - my, d = Math.hypot(dx, dy);
        if (d < 80 && d > 0) { const f = (80 - d) * 0.22 / d; o.x += dx * f; o.y += dy * f; }
      };
      stars.forEach(place); dots.forEach(place);
      c.setTransform(fine, 0, 0, fine, 0, 0); c.globalCompositeOperation = "source-over"; c.globalAlpha = 1; c.clearRect(0, 0, W, H); c.globalCompositeOperation = "lighter";
      // the threads, faint while their ends are still arriving
      threads.forEach((list, i) => {
        c.lineWidth = 0.6;
        let p = null, n = 0, was = -1;                              // many short paths draw far quicker than one long one
        const draw = () => { if (p) { c.strokeStyle = `rgba(${tones[i]},${[0.08, 0.17, 0.27][was]})`; c.stroke(p); } p = null; n = 0; };
        for (const [o, s, bend] of list) {
          const held = Math.min(o.k, s.k); if (held < 0.4) continue;
          const lv = held > 0.93 ? 2 : held > 0.75 ? 1 : 0;
          if (lv !== was || n > 7) { draw(); was = lv; }
          p = p || new Path2D(); n++;
          p.moveTo(o.x, o.y); p.quadraticCurveTo((o.x + s.x) / 2 - (s.y - o.y) * bend, (o.y + s.y) / 2 + (s.x - o.x) * bend, s.x, s.y);
        }
        draw();
      });
      for (const o of dots) {
        const q = (0.62 + 0.3 * Math.sin(t * o.v + o.p)) * (0.8 + 0.2 * o.z * o.k) + 0.15 * o.k;
        if (o.r > 1.5) { const g = o.r * 5; c.globalAlpha = q * 0.5; c.drawImage(lights[o.tone], o.x - g, o.y - g, g * 2, g * 2); }
        c.globalAlpha = Math.max(0.05, Math.min(1, q)); c.fillStyle = `rgb(${tones[o.tone]})`;
        c.beginPath(); c.arc(o.x, o.y, o.r * (1 + 0.25 * o.k), 0, TAU); c.fill();
      }
      for (const s of stars) {
        const g = (12 + 26 * s.k) * (1 + 0.1 * Math.sin(t * 0.8 + s.p));
        c.globalAlpha = 0.55 + 0.4 * s.k; c.drawImage(lights[s.tone], s.x - g, s.y - g, g * 2, g * 2);
      }
      // everything thins out behind the words, so they stay easy to read
      const box = passages[here], soft = Math.min(1, dt * 4);
      dark += ((here ? 1 : 0) - dark) * soft;
      wide += (box.offsetWidth * 0.62 - wide) * soft; tall += (box.offsetHeight * 0.72 + 30 - tall) * soft;
      c.globalAlpha = 1; c.globalCompositeOperation = "destination-out"; c.save(); c.translate(X, Y); c.scale(wide, tall);
      const f = c.createRadialGradient(0, 0, 0, 0, 0, 1); f.addColorStop(0, "rgba(0,0,0,.9)"); f.addColorStop(0.7, "rgba(0,0,0,.84)"); f.addColorStop(1, "rgba(0,0,0,0)");
      c.fillStyle = f; c.beginPath(); c.arc(0, 0, 1, 0, TAU); c.fill();
      // and the water darkens a little there too
      c.globalCompositeOperation = "destination-over"; const w = c.createRadialGradient(0, 0, 0, 0, 0, 1.5); c.globalAlpha = dark;
      w.addColorStop(0, "rgba(1,12,21,.62)"); w.addColorStop(0.4, "rgba(1,12,21,.52)"); w.addColorStop(0.72, "rgba(1,12,21,.2)"); w.addColorStop(1, "rgba(1,12,21,0)");
      c.fillStyle = w; c.beginPath(); c.arc(0, 0, 1.5, 0, TAU); c.fill(); c.restore();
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
