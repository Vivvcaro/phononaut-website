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
