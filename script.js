const S = window.SITE;
const $ = (q) => document.querySelector(q);
const el = (tag, props = {}, ...kids) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...kids);
  return node;
};

/* waveform: bar heights in pixels, copied from the original */
const heights = [6,20,17,17,17,19,25,15,17,39,48,52,55,39,27,19,30,43,39,28,24,13,7,17,22,39,41,36,35,15,23,45,52,51,49,32,21,17,19,23,13,12,23,17,8,28,39,57,57,45,36,13,23,42,42,34,31,17,15,13,15,29,35,36];
$("#bars").append(...heights.map((h, i) => {
  const bar = el("i", { className: i < 26 ? "on" : "" });
  bar.style.height = h + "px";
  return bar;
}));

$("#photo").src = S.photo;
$("#linkedin").href = S.linkedin;
Object.assign($("#email"), { href: "mailto:" + S.email, textContent: S.email });
Object.assign($("#phone"), { href: "tel:" + S.phone.replace(/\s/g, ""), textContent: S.phone });

$("#experience-list").append(...S.experience.map((job) =>
  el("article", { className: "card job" },
    el("h3", { textContent: job.company }),
    el("p", { textContent: job.role }),
    el("p", { className: "label", textContent: job.date }))));

/* showcase: YouTube player loads only after a click */
$("#showcase-list").append(...S.showcase.map((v) => {
  const thumb = el("img", {
    src: v.youtube ? `https://i.ytimg.com/vi/${v.youtube}/hqdefault.jpg` : "assets/images/video.svg",
    alt: "", loading: "lazy",
  });
  const media = el("button", { className: "media", type: "button", ariaLabel: "Play " + v.title },
    thumb, el("span", { className: "play" }));
  media.addEventListener("click", () => {
    if (!v.youtube) return;
    media.replaceWith(el("div", { className: "media" }, el("iframe", {
      src: `https://www.youtube-nocookie.com/embed/${v.youtube}?autoplay=1`,
      title: v.title, allow: "autoplay; encrypted-media; picture-in-picture", allowFullscreen: true,
    })));
  });
  const foot = el("div", { className: "tile-foot" }, el("h3", { textContent: v.title }));
  if (v.playlist) foot.append(el("a", { className: "playlist", href: v.playlist, target: "_blank", rel: "noopener", textContent: "Playlist" }));
  return el("article", { className: "card tile" }, media, foot);
}));

/* Steam links get their thumbnail automatically.
   Your own .jpg/.png/.webp in content.js still takes priority. */
function workImage(p) {
  const img = el("img", { alt: p.title, loading: "lazy" });
  const id = p.link.match(/store\.steampowered\.com\/app\/(\d+)/)?.[1];
  const custom = p.image && !p.image.endsWith(".svg");
  const sources = id && !custom
    ? ["capsule_616x353.jpg", "header.jpg"].map((file) => `https://cdn.cloudflare.steamstatic.com/steam/apps/${id}/${file}`)
    : [];
  if (p.image) sources.push(p.image);
  img.onerror = () => { if (sources.length) img.src = sources.shift(); };
  img.src = sources.shift() || "";
  return img;
}

$("#work-list").append(...S.work.map((p) => {
  const roles = el("span", { className: "roles" });
  p.roles.forEach((r, i) => roles.append(...(i ? [el("br"), r] : [r])));
  const a = el("a", { className: "card tile project", href: p.link },
    el("span", { className: "media" }, workImage(p)),
    el("div", { className: "tile-foot" }, el("h3", { textContent: p.title }), roles));
  if (p.link !== "#") Object.assign(a, { target: "_blank", rel: "noopener" });
  return a;
}));

/* mobile menu */
const menu = $("#menu"), menuBtn = $(".menu-btn");
const setMenu = (open) => { menu.classList.toggle("open", open); menuBtn.setAttribute("aria-expanded", open); };
menuBtn.addEventListener("click", () => setMenu(!menu.classList.contains("open")));

/* any section link leaves the thank-you screen first */
const showThanks = (on) => { $("#thanks").hidden = !on; $("#home").hidden = on; };
document.addEventListener("click", (e) => {
  const link = e.target.closest('a[href^="#"]');
  if (!link) return;
  setMenu(false);
  const id = link.getAttribute("href");
  if (id.length < 2) { e.preventDefault(); return; }
  showThanks(false);
});

/* fade sections in on scroll */
const io = new IntersectionObserver((entries) => entries.forEach((x) => {
  if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); }
}), { threshold: 0.05 });
document.querySelectorAll(".reveal").forEach((n) => io.observe(n));

/* contact form */
const form = $("#form"), send = form.querySelector("button"), status = $(".status");
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const data = new FormData(form);
  status.textContent = "";
  if (!S.formEndpoint) {
    const subject = encodeURIComponent("Portfolio message from " + data.get("name"));
    const body = encodeURIComponent(`${data.get("message")}\n\n${data.get("name")} (${data.get("email")})`);
    location.href = `mailto:${S.email}?subject=${subject}&body=${body}`;
    status.textContent = "Opening your email app. Press send there to finish.";
    return;
  }
  const label = send.textContent;
  send.disabled = true;
  send.textContent = "Sending...";
  try {
    const res = await fetch(S.formEndpoint, { method: "POST", body: data, headers: { Accept: "application/json" } });
    if (!res.ok) throw new Error(res.status);
    form.reset();
    send.textContent = "Sent";
    send.classList.add("sent");
    setTimeout(() => { showThanks(true); scrollTo({ top: 0, behavior: "instant" }); send.textContent = label; send.classList.remove("sent"); send.disabled = false; }, 900);
  } catch {
    send.textContent = label;
    send.disabled = false;
    status.textContent = "Message not sent. Please email " + S.email + " directly.";
  }
});

/* drag the waveform (mouse, touch or arrow keys) */
const wave = $("#bars"), bars = [...wave.children];
let played = bars.filter((b) => b.classList.contains("on")).length;
const setPlayed = (n) => {
  played = Math.max(0, Math.min(bars.length, n));
  bars.forEach((b, i) => b.classList.toggle("on", i < played));
  wave.setAttribute("aria-valuenow", Math.round((played / bars.length) * 100));
};
const seek = (e) => {
  const box = wave.getBoundingClientRect();
  setPlayed(Math.round(((e.clientX - box.left) / box.width) * bars.length));
};
wave.removeAttribute("aria-hidden");
Object.entries({ role: "slider", tabindex: 0, "aria-label": "Waveform position", "aria-valuemin": 0, "aria-valuemax": 100 })
  .forEach(([name, value]) => wave.setAttribute(name, value));
setPlayed(played);
wave.addEventListener("pointerdown", (e) => {
  if (e.button !== 0) return;
  wave.setPointerCapture(e.pointerId);
  seek(e);
});
wave.addEventListener("pointermove", (e) => { if (wave.hasPointerCapture(e.pointerId)) seek(e); });
wave.addEventListener("keydown", (e) => {
  const step = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, Home: -bars.length, End: bars.length }[e.key];
  if (step === undefined) return;
  e.preventDefault();
  setPlayed(played + step);
});