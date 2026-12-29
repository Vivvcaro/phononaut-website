// The five science moments: the arrows step through them.
const moments = [
  ["A song that gave you chills.", "Dopamine and endogenous opioid release",
   "Salimpoor et al. (2011). Anatomically distinct dopamine release during anticipation and experience of peak emotion to music. Nature Neuroscience.", "https://doi.org/10.1038/nn.2726"],
  ["A melody that brought back a forgotten memory.", "Prefrontal–hippocampal memory circuits",
   "Janata (2009). The neural architecture of music-evoked autobiographical memories. Cerebral Cortex.", "https://doi.org/10.1093/cercor/bhp008"],
  ["A voice that made you feel safe.", "Oxytocin and vagal regulation",
   "Seltzer, Ziegler & Pollak (2010). Social vocalizations can release oxytocin in humans. Proceedings of the Royal Society B.", "https://doi.org/10.1098/rspb.2010.0567"],
  ["A chord that moved you to tears.", "Endogenous opioid release",
   "Blood & Zatorre (2001). Intensely pleasurable responses to music correlate with activity in brain regions implicated in reward and emotion. PNAS.", "https://doi.org/10.1073/pnas.191355898"],
  ["A rhythm that changed your mood in seconds.", "Dopamine and noradrenaline release",
   "Chanda & Levitin (2013). The neurochemistry of music. Trends in Cognitive Sciences.", "https://doi.org/10.1016/j.tics.2013.02.007"],
];

const moment = document.getElementById("moment");
const mechanism = document.getElementById("mechanism");
const count = document.getElementById("count");
const dashes = document.querySelectorAll(".progress__dashes span");
let current = 0;

const card = document.querySelector(".deck .card");
const paper = document.getElementById("paper");
function setPaper(i) { if (paper) { paper.textContent = moments[i][2]; paper.href = moments[i][3]; } }
const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function show(i) {
  current = (i + moments.length) % moments.length;
  moment.textContent = moments[current][0];
  if (calm || !card) {
    mechanism.textContent = moments[current][1]; setPaper(current);
  } else {
    // the card slips away and the next one arrives with the new element
    card.classList.add("is-changing");
    setTimeout(() => { mechanism.textContent = moments[current][1]; setPaper(current); card.classList.remove("is-changing"); }, 250);
  }
  count.textContent = String(current + 1).padStart(2, "0") + " / 05";
  dashes.forEach((d, k) => d.classList.toggle("is-on", k === current));
}

// Keep the science section the same height for every moment, so the arrows never move under the mouse.
function steadyScience() {
  if (!moment || !card) return;
  const felt = document.querySelector(".science__felt");
  card.style.minHeight = ""; moment.style.minHeight = "";
  const keep = [moment.textContent, mechanism.textContent, paper && paper.textContent];
  let tallCard = 0, tallMoment = 0;
  moments.forEach((m) => {
    moment.textContent = m[0]; mechanism.textContent = m[1]; if (paper) paper.textContent = m[2];
    tallCard = Math.max(tallCard, card.offsetHeight); tallMoment = Math.max(tallMoment, moment.offsetHeight);
  });
  moment.textContent = keep[0]; mechanism.textContent = keep[1]; if (paper) paper.textContent = keep[2];
  card.style.minHeight = tallCard + "px"; moment.style.minHeight = tallMoment + "px";
}
if (moment) {
  steadyScience();
  window.addEventListener("resize", steadyScience);
  if (document.fonts) document.fonts.ready.then(steadyScience);
  document.getElementById("prev").addEventListener("click", () => show(current - 1));
  document.getElementById("next").addEventListener("click", () => show(current + 1));
}

// The sound wave on the science card.
const wave = document.getElementById("wave");
if (wave) {
  for (let i = 0; i < 66; i++) {
    const bar = document.createElement("span");
    const t = i / 65;
    const h = 8 + 70 * Math.pow(Math.sin(Math.PI * t), 2) * (0.6 + 0.4 * Math.abs(Math.sin(i * 1.7)));
    bar.style.height = h + "%";
    wave.appendChild(bar);
  }
}

// Testimonies: the deck of cards from acousticstates.com. It fans out under the pointer; a click or Enter
// brings one card forward, and another click, anywhere, puts it back. On a phone it is a row to swipe.
(function () {
  var deck = document.getElementById('quotes');
  if (!deck) return;
  var cards = Array.prototype.slice.call(deck.querySelectorAll('.quote'));
  deck.classList.add('deck');
  var spread = false, hover = -1, chosen = -1, n = cards.length, mid = (n - 1) / 2;
  cards.forEach(function (c, i) { c.tabIndex = 0; c.setAttribute('role', 'button'); c.setAttribute('aria-label', c.querySelector('blockquote').textContent + ' ' + c.querySelector('b').textContent + ' ' + c.querySelector('figcaption span').textContent); });
  var narrow = function () { return innerWidth <= 640; };
  var lay = function () {
    if (narrow()) return;
    var W = deck.clientWidth, cw = cards[0].offsetWidth, room = Math.min(W - cw - 20, 980);
    cards.forEach(function (c, i) {
      var k = i - mid, x, y, r, s = 1, o = 1, z = i;
      if (chosen >= 0) {
        if (i === chosen) { x = 0; y = -18; r = 0; s = 1.1; z = 50; }
        else { var j = i < chosen ? i - chosen : i - chosen; x = j * (room / (n - 1)) * 1.08; y = 40 + Math.abs(j) * 10; r = j * 4; s = .9; o = .45; }
      } else if (spread) {
        x = k * (room / (n - 1)); y = Math.abs(k) * 22; r = k * 5;
        if (i === hover) { y -= 30; s = 1.04; z = 40; }
      } else { x = k * 16; y = Math.abs(k) * 6; r = k * 3.2; }
      c.style.transform = 'translateX(-50%) translate(' + x + 'px,' + y + 'px) rotate(' + r + 'deg) scale(' + s + ')';
      c.style.zIndex = z; c.style.opacity = o;
      c.classList.toggle('lift', i === hover && chosen < 0 && spread);
      c.classList.toggle('chosen', i === chosen);
    });
  };
  deck.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { spread = true; lay(); } });
  deck.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse' && chosen < 0) { spread = false; hover = -1; lay(); } });
  deck.addEventListener('pointermove', function (e) {
    if (!spread || chosen >= 0) return;
    // the card whose centre is nearest the pointer lifts
    var best = -1, bd = 1e9;
    cards.forEach(function (c, i) { var b = c.getBoundingClientRect(), d = Math.abs(e.clientX - (b.left + b.width / 2)); if (d < bd) { bd = d; best = i; } });
    if (best !== hover) { hover = best; lay(); }
  });
  cards.forEach(function (c, i) {
    var pick = function () { if (narrow()) return; spread = true; chosen = chosen === i ? -1 : i; hover = -1; lay(); };
    c.addEventListener('click', function (e) { e.stopPropagation(); if (!spread) { spread = true; hover = i; lay(); return; } pick(); });
    c.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
    c.addEventListener('focus', function () { if (chosen < 0) { spread = true; hover = i; lay(); } });
  });
  document.addEventListener('click', function () { if (chosen >= 0 || spread) { chosen = -1; spread = false; hover = -1; lay(); } });
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && chosen >= 0) { chosen = -1; lay(); } });
  addEventListener('resize', lay);
  lay();
})();

// Join the waitlist and Subscribe open the same small form, sent to Formspree.
const signup = document.getElementById("signup");
if (signup) {
  const form = document.getElementById("signup-form");
  const email = document.getElementById("signup-email");
  const error = document.getElementById("signup-error");
  const done = document.getElementById("signup-done");
  const submit = document.getElementById("signup-submit");
  const copy = {
    waitlist: { eyebrow: "Private beta", title: "Join the waitlist", lead: "Leave your email and we’ll let you know when there is a place for you.", button: "Join the waitlist", list: "Waitlist", subject: "New Acousticon waitlist sign-up", done: "Thank you, you’re on the list." },
    subscribe: { eyebrow: "News", title: "Subscribe", lead: "Leave your email to hear about Acousticon, new journeys and live sessions.", button: "Subscribe", list: "Newsletter", subject: "New Acousticon newsletter subscriber", done: "Thank you for subscribing." },
  };
  let current = copy.waitlist;

  function open(kind) {
    current = copy[kind] || copy.waitlist;
    document.getElementById("signup-eyebrow").textContent = current.eyebrow;
    const titleEl = document.getElementById("signup-title");
    titleEl.setAttribute("aria-label", current.title);
    titleEl.innerHTML = '<span aria-hidden="true">' + current.title.split(" ").map((w) => '<span class="nw">' + w.replace(/[Aa]/g, '<span class="lam">V</span>') + "</span>").join(" ") + "</span>";
    document.getElementById("signup-lead").textContent = current.lead;
    document.getElementById("signup-list").value = current.list;
    document.getElementById("signup-subject").value = current.subject;
    submit.textContent = current.button;
    form.querySelectorAll(".signup__label, .signup__input, .signup__submit, .signup__error, #signup-eyebrow, #signup-title, #signup-lead").forEach((el) => (el.hidden = false));
    done.hidden = true; error.textContent = ""; email.removeAttribute("aria-invalid"); email.value = "";
    signup.showModal();
    email.focus();
  }

  document.querySelectorAll("[data-signup]").forEach((b) => b.addEventListener("click", () => open(b.dataset.signup)));
  document.getElementById("signup-close").addEventListener("click", () => signup.close());
  signup.addEventListener("click", (e) => { if (e.target === signup) signup.close(); });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    error.textContent = "";
    if (!email.checkValidity()) {
      email.setAttribute("aria-invalid", "true");
      error.textContent = "Please enter a valid email address.";
      email.focus();
      return;
    }
    email.removeAttribute("aria-invalid");
    submit.disabled = true;
    const label = submit.textContent; submit.textContent = "Sending…";
    try {
      const res = await fetch(form.action, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } });
      if (!res.ok) throw new Error("not ok");
      form.querySelectorAll(".signup__label, .signup__input, .signup__submit, .signup__error, #signup-eyebrow, #signup-title, #signup-lead").forEach((el) => (el.hidden = true));
      done.textContent = current.done; done.hidden = false;
    } catch (err) {
      error.textContent = "Something went wrong. Please try again, or write to hello@acousticon.app.";
    } finally {
      submit.disabled = false; submit.textContent = label;
    }
  });
}

// Apply as a collaborator: a fuller form, with social links, a message and a music sample.
const collab = document.getElementById("collab");
if (collab) {
  const form = document.getElementById("collab-form");
  const fields = form.querySelector(".collab__fields");
  const error = document.getElementById("collab-error");
  const done = document.getElementById("collab-done");
  const submit = document.getElementById("collab-submit");
  const file = document.getElementById("collab-file");
  const fileName = document.getElementById("collab-file-name");
  const MAX = 25 * 1024 * 1024;

  document.getElementById("collab-open").addEventListener("click", () => {
    fields.hidden = false; done.hidden = true; error.textContent = "";
    collab.showModal(); document.getElementById("collab-name").focus();
  });
  document.getElementById("collab-close").addEventListener("click", () => collab.close());
  collab.addEventListener("click", (e) => { if (e.target === collab) collab.close(); });
  file.addEventListener("change", () => { fileName.textContent = file.files[0] ? file.files[0].name : "No file chosen"; });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    error.textContent = "";
    form.querySelectorAll("[aria-invalid]").forEach((el) => el.removeAttribute("aria-invalid"));
    for (const id of ["collab-name", "collab-email", "collab-message", "collab-link"]) {
      const el = document.getElementById(id);
      if (!el.checkValidity()) {
        el.setAttribute("aria-invalid", "true"); el.focus();
        error.textContent = id === "collab-email" ? "Please enter a valid email address."
          : id === "collab-link" ? "Please enter a full link, starting with https://"
          : "Please fill in your " + (id === "collab-name" ? "name." : "message.");
        return;
      }
    }
    const chosen = file.files[0];
    if (!chosen && !document.getElementById("collab-link").value.trim()) {
      error.textContent = "Please add a link to your music or upload a sample."; return;
    }
    if (chosen && chosen.size > MAX) { error.textContent = "That file is over 25 MB. Please share a link instead."; return; }

    submit.disabled = true; const label = submit.textContent; submit.textContent = "Sending…";
    const send = (data) => fetch(form.action, { method: "POST", body: data, headers: { Accept: "application/json" } });
    try {
      let res = await send(new FormData(form));
      if (!res.ok && chosen) {
        // If the upload is refused, send the application without the file so nothing is lost.
        const data = new FormData(form); data.delete("sample");
        data.append("sample_note", "They tried to upload " + chosen.name + " but the upload did not go through.");
        res = await send(data);
        if (res.ok) error.textContent = "";
      }
      if (!res.ok) throw new Error("not ok");
      form.reset(); fileName.textContent = "No file chosen";
      fields.hidden = true; done.hidden = false;
    } catch (err) {
      error.textContent = "Something went wrong. Please try again, or write to hello@acousticon.app.";
    } finally {
      submit.disabled = false; submit.textContent = label;
    }
  });
}

// Our story: the words scroll inside the bubble. The line under them moves on a little, and at the end leads to the founder.
const storyBody = document.getElementById("story-body");
if (storyBody) {
  const more = document.getElementById("story-more"), words = more.querySelector("b");
  const calm = () => (window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth");
  const atEnd = () => storyBody.scrollTop + storyBody.clientHeight > storyBody.scrollHeight - 40;
  const check = () => { const say = atEnd() ? "Meet the founder" : "Scroll to keep reading"; if (words.textContent !== say) words.textContent = say; };
  storyBody.addEventListener("scroll", check, { passive: true });
  addEventListener("resize", check);
  more.addEventListener("click", () => {
    if (atEnd()) document.getElementById("about").scrollIntoView({ behavior: calm(), block: "start" });
    else {
      // near the end it goes all the way, so that the last line is left alone in the centre
      const left = storyBody.scrollHeight - storyBody.clientHeight - storyBody.scrollTop, step = storyBody.clientHeight * 0.6;
      storyBody.scrollBy({ top: left < storyBody.clientHeight * 1.05 ? left : step, behavior: calm() });
    }
  });
  check();
}
