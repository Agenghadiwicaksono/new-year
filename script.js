// Change these lines
const CRUSH = "Princess";
const ME = "Someone who thinks you’re lovely";
const KEY_NAME = "Khansa Haura Syaifuri";

const $ = id => document.getElementById(id);
document.documentElement.classList.add("js");
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
$("name").textContent = CRUSH;
$("from").textContent = "From: " + ME;

/* ---------- countdown ---------- */
const end = new Date(2027, 0, 1);
const cd = { d: $("cd-d"), h: $("cd-h"), m: $("cd-m"), s: $("cd-s") };
const pad = n => String(n).padStart(2, "0");
let celebrated = false;

function tick() {
    const s = Math.max(0, Math.floor((end - Date.now()) / 1000));
    if (!s) {
        if (!celebrated) {
            celebrated = true;
            $("units").hidden = true;
            $("cd-caption").hidden = true;
            $("count-msg").hidden = false;
            celebrate();
        }
        return;
    }
    cd.d.textContent = pad(Math.floor(s / 86400));
    cd.h.textContent = pad(Math.floor(s / 3600) % 24);
    cd.m.textContent = pad(Math.floor(s / 60) % 60);
    cd.s.textContent = pad(s % 60);
}
function celebrate() {
    confetti();
    launch(W * (.3 + Math.random() * .4), H * (.2 + Math.random() * .25));
}

/* ---------- scroll reveal ---------- */
const reveals = [...document.querySelectorAll(".reveal")];
if (!reduce && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(entries => {
        for (const e of entries) if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
        }
    }, { threshold: .15, rootMargin: "0px 0px -8% 0px" });
    reveals.forEach(el => io.observe(el));
} else reveals.forEach(el => el.classList.add("in"));

/* ---------- ambient sparkles ---------- */
if (!reduce) {
    const layer = $("sparkles");
    const cols = ["#FFD166", "#F9A8D4", "#FFFFFF", "#FF8FB8"];
    for (let i = 0; i < 18; i++) {
        const s = document.createElement("span");
        s.className = "spark";
        s.style.cssText = `left:${(Math.random() * 100).toFixed(1)}%;top:${(Math.random() * 100).toFixed(1)}%;--sz:${6 + Math.random() * 12 | 0}px;--dur:${(2.4 + Math.random() * 3).toFixed(1)}s;--delay:${(-Math.random() * 4).toFixed(1)}s;--c:${cols[i % cols.length]};--rot:${Math.random() * 90 | 0}deg;--depth:${(0.15 + Math.random() * 0.55).toFixed(2)}`;
        s.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 0c.7 6.6 4.7 10.6 12 12-7.3 1.4-11.3 5.4-12 12-.7-6.6-4.7-10.6-12-12C7.3 10.6 11.3 6.6 12 0Z"/></svg>';
        layer.append(s);
    }
}

/* ---------- scroll choreography ---------- */
const bar = document.querySelector(".progress");
const heroInner = document.querySelector(".hero-inner");
const sparkLayer = $("sparkles");
let scrollTick = false;

function paintScroll() {
    scrollTick = false;
    const y = scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max).toFixed(4) : 0})`;
    if (reduce) return;
    const k = Math.min(1, y / Math.max(1, innerHeight));
    heroInner.style.transform = `translateY(${(y * .22).toFixed(1)}px) scale(${(1 - k * .05).toFixed(3)})`;
    heroInner.style.opacity = (1 - Math.min(1, k * 1.35)).toFixed(3);
    sparkLayer.style.setProperty("--sy", y.toFixed(0));
}
addEventListener("scroll", () => {
    if (scrollTick) return;
    scrollTick = true;
    requestAnimationFrame(paintScroll);
}, { passive: true });
addEventListener("resize", paintScroll);
paintScroll();

/* ---------- canvas: fireworks + confetti ---------- */
const c = $("sky"), x = c.getContext("2d"), dpr = Math.min(devicePixelRatio || 1, 2);
let W = innerWidth, H = innerHeight;
let parts = [], rockets = [], running = false;

function size() {
    W = innerWidth;
    H = innerHeight;
    c.width = W * dpr;
    c.height = H * dpr;
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
}
size();
addEventListener("resize", size);

const FW_COLS = ["#FFD166", "#FF8FB8", "#FFFFFF", "#FF5C9A", "#F472B6", "#FFE08A"];
const CF_COLS = ["#EC4899", "#BE185D", "#FFD166", "#FFFFFF", "#F472B6", "#E11D48"];
const rnd = (a, b) => a + Math.random() * (b - a);

function makeBurst(px, py) {
    const col = FW_COLS[Math.random() * FW_COLS.length | 0];
    const col2 = FW_COLS[Math.random() * FW_COLS.length | 0];
    const out = [];
    for (let i = 0; i < 84; i++) {
        const a = i / 84 * Math.PI * 2, v = rnd(1.2, 5);
        out.push({ kind: "spark", x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: .045, drag: .985, life: rnd(55, 85), max: 85, size: rnd(1.4, 2.8), col: i % 3 ? col : col2 });
    }
    for (let i = 0; i < 18; i++) {
        const a = Math.random() * Math.PI * 2, v = rnd(.3, 1.6);
        out.push({ kind: "spark", x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: .01, drag: .97, life: rnd(60, 95), max: 95, size: rnd(1, 1.8), col: "#FFF6D6" });
    }
    return out;
}

function makeConfetti() {
    const out = [];
    for (let i = 0; i < 110; i++) {
        out.push({
            kind: "confetti", x: rnd(W * .08, W * .92), y: rnd(-H * .25, -10),
            vx: rnd(-1.1, 1.1), vy: rnd(1.4, 3.4), g: .025, drag: .995,
            life: rnd(150, 230), max: 230, w: rnd(6, 11), h: rnd(3.5, 5.5),
            rot: rnd(0, Math.PI * 2), vr: rnd(-.18, .18), col: CF_COLS[i % CF_COLS.length]
        });
    }
    return out;
}

function advance(list) {
    for (const p of list) {
        p.life--;
        p.vx *= p.drag;
        p.vy *= p.drag;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.g;
        if (p.kind === "confetti") p.rot += p.vr;
    }
    return list.filter(p => p.life > 0 && p.y < H + 20);
}

function paint(list) {
    for (const p of list) {
        x.globalAlpha = Math.max(0, Math.min(1, p.life / (p.max * .55)));
        x.fillStyle = p.col;
        if (p.kind === "confetti") {
            x.save();
            x.translate(p.x, p.y);
            x.rotate(p.rot);
            x.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
            x.restore();
        } else {
            x.beginPath();
            x.arc(p.x, p.y, p.size, 0, 6.283);
            x.fill();
        }
    }
    x.globalAlpha = 1;
}

function launch(tx, ty) {
    tx = Math.max(20, Math.min(W - 20, tx));
    ty = Math.max(20, Math.min(H - 20, ty));
    if (reduce) {
        let b = makeBurst(tx, ty);
        for (let i = 0; i < 24; i++) b = advance(b);
        paint(b);
        return;
    }
    rockets.push({ sx: tx + rnd(-26, 26), sy: H + 10, tx, ty, t: 0, dur: Math.round(rnd(42, 58)), cx: tx, cy: H });
    kick();
}

function confetti() {
    if (reduce) return;
    parts.push(...makeConfetti());
    kick();
}

function frame() {
    x.clearRect(0, 0, W, H);
    for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.t++;
        const k = Math.min(1, r.t / r.dur), e = 1 - (1 - k) * (1 - k);
        r.cx = r.sx + (r.tx - r.sx) * e;
        r.cy = r.sy + (r.ty - r.sy) * e;
        if (r.t % 2 === 0) parts.push({ kind: "spark", x: r.cx, y: r.cy, vx: rnd(-.35, .35), vy: rnd(.1, .6), g: .012, drag: .98, life: 16, max: 16, size: 1.3, col: "#FFE9A8" });
        if (r.t >= r.dur) {
            parts.push(...makeBurst(r.tx, r.ty));
            rockets.splice(i, 1);
            continue;
        }
        x.globalAlpha = 1;
        x.fillStyle = "#FFF3C4";
        x.beginPath();
        x.arc(r.cx, r.cy, 2, 0, 6.283);
        x.fill();
    }
    parts = advance(parts);
    paint(parts);
    if (parts.length || rockets.length) requestAnimationFrame(frame);
    else running = false;
}

function kick() {
    if (running) return;
    running = true;
    requestAnimationFrame(frame);
}

tick();
setInterval(tick, 1000);

/* ---------- letter ---------- */
const openBtn = $("open"), openLabel = $("open-label"), letter = $("letter"), slot = $("letter-slot");
let letterOpen = false, hideTimer = 0;

const syncSlot = () => {
    if (!letterOpen || letter.hidden) return;
    slot.style.transition = "none";
    slot.style.height = letter.offsetHeight + "px";
    void slot.offsetWidth;
    slot.style.transition = "";
};

letter.addEventListener("transitionend", e => {
    if (e.propertyName === "transform" && !letterOpen) {
        clearTimeout(hideTimer);
        letter.hidden = true;
    }
});

openBtn.onclick = () => {
    letterOpen = !letterOpen;
    clearTimeout(hideTimer);
    openBtn.setAttribute("aria-expanded", letterOpen);
    openLabel.textContent = letterOpen ? "Close my note" : "Open my note";
    if (letterOpen) {
        letter.hidden = false;
        slot.style.height = letter.offsetHeight + "px";
        slot.classList.add("is-open");
        void letter.offsetWidth;
        letter.classList.add("is-open");
        confetti();
        launch(W * rnd(.3, .7), H * rnd(.18, .32));
    } else {
        slot.classList.remove("is-open");
        letter.classList.remove("is-open");
        slot.style.height = "0px";
        if (reduce) letter.hidden = true;
        else hideTimer = setTimeout(() => {
            letter.hidden = true;
        }, 560);
    }
};
addEventListener("resize", syncSlot);

/* ---------- finale sky ---------- */
const finale = $("finale");
let skyTimer = null;

finale.addEventListener("click", e => {
    if (e.target.closest("#boom")) launch(W * rnd(.22, .78), H * rnd(.16, .32));
    else launch(e.clientX, Math.min(e.clientY, H * .78));
});

if ("IntersectionObserver" in window) {
    const fio = new IntersectionObserver(entries => {
        for (const e of entries) {
            if (e.isIntersecting) {
                launch(W * rnd(.25, .75), H * rnd(.16, .34));
                if (!reduce && !skyTimer) skyTimer = setInterval(() => launch(W * rnd(.15, .85), H * rnd(.14, .4)), 3200);
            } else if (skyTimer) {
                clearInterval(skyTimer);
                skyTimer = null;
            }
        }
    }, { threshold: .45 });
    fio.observe(finale);
}

/* ---------- gate & loading screen ---------- */
const gate = $("gate"), gateForm = $("gate-form"), gateName = $("gate-name"), gateErr = $("gate-err"),
    gateBtn = $("gate-btn"), gateLabel = $("gate-btn-label"), gateCard = document.querySelector(".gate-card"),
    app = $("app"), loaderEl = $("loader");
const norm = s => s.trim().replace(/\s+/g, " ").toLocaleLowerCase();

document.documentElement.classList.add("locked");
app.inert = true;
if (matchMedia("(pointer: fine)").matches) gateName.focus();

gateName.addEventListener("input", () => {
    gateErr.hidden = true;
    gateName.classList.remove("is-err");
    gateName.removeAttribute("aria-invalid");
});

gateForm.addEventListener("submit", e => {
    e.preventDefault();
    if (gateBtn.disabled) return;
    if (norm(gateName.value) !== norm(KEY_NAME)) {
        gateErr.textContent = "Hmm, that’s not quite right. Type the full name.";
        gateErr.hidden = false;
        gateName.classList.add("is-err");
        gateName.setAttribute("aria-invalid", "true");
        gateCard.classList.remove("shake");
        void gateCard.offsetWidth;
        gateCard.classList.add("shake");
        gateName.focus();
        return;
    }
    gateBtn.disabled = true;
    gateBtn.classList.add("is-ok");
    gateLabel.textContent = "Unlocked";
    gateName.readOnly = true;
    gateCard.classList.remove("shake");
    startLoader();
    setTimeout(() => { gate.hidden = true; }, reduce ? 0 : 620);
});

const bloomLayer = $("loader-flowers");
bloomLayer.innerHTML = [
    [6, 12, 150, "#FF8FB8", "-14deg", "0s"],
    [93, 9, 120, "#FFD166", "16deg", ".15s"],
    [15, 88, 170, "#F472B6", "10deg", ".1s"],
    [87, 90, 140, "#FFE4F0", "-8deg", ".25s"],
    [3, 55, 96, "#FFB3D1", "24deg", ".35s"],
    [70, 97, 92, "#FFE08A", "-18deg", ".3s"],
    [96, 50, 84, "#FDA4D4", "12deg", ".4s"],
    [36, 3, 80, "#FFC4E1", "-10deg", ".45s"]
].map(([x, y, sz, c, rot, d]) =>
    `<svg class="flower" viewBox="0 0 100 100" style="--x:${x}%;--y:${y}%;--sz:${sz}px;--c:${c};--rot:${rot};--d:${d}"><use href="#bloom"/></svg>`
).join("") + [
    [8, "9s", "0s", "-40deg", "6vw", "#FF8FB8", "#FFD1E6"],
    [22, "12s", "2.4s", "30deg", "-5vw", "#FFD166", "#FFE9A8"],
    [38, "10s", "1.1s", "70deg", "4vw", "#F472B6", "#FFC4E1"],
    [55, "13s", "3.2s", "-25deg", "-6vw", "#FFE4F0", "#FFB3D1"],
    [69, "9.5s", "0.6s", "50deg", "5vw", "#FF8FB8", "#FFD166"],
    [82, "11.5s", "2s", "-60deg", "-4vw", "#FDA4D4", "#FFF1F7"],
    [93, "10.5s", "1.6s", "20deg", "-7vw", "#FFD166", "#FF8FB8"],
    [47, "14s", "4s", "90deg", "3vw", "#FFC4E1", "#F472B6"]
].map(([x, dur, delay, r, dx, c1, c2]) =>
    `<span class="petal" style="--x:${x}%;--dur:${dur};--delay:${delay};--r:${r};--dx:${dx};--c1:${c1};--c2:${c2}"></span>`
).join("");

const lc = $("loadSky"), lx = lc.getContext("2d"), LD = Math.min(devicePixelRatio || 1, 2);
const L_COLS = ["#FFD166", "#FF8FB8", "#FFE08A", "#F472B6", "#FFF3C4"];
let lW = 0, lH = 0, lParts = [], lRockets = [], lSpawn = 0, lRaf = 0, lTimer = 0;

function lSize() {
    lW = innerWidth;
    lH = innerHeight;
    lc.width = lW * LD;
    lc.height = lH * LD;
    lx.setTransform(LD, 0, 0, LD, 0, 0);
}

function lBurst(px, py, col, col2) {
    for (let i = 0; i < 62; i++) {
        const a = i / 62 * 6.283 + rnd(-.04, .04), sp = rnd(1.1, 4.5), life = rnd(38, 72);
        lParts.push({
            x: px, y: py, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
            g: .05, life, max: life, size: rnd(1.2, 2.6),
            col: i % 6 === 0 ? "#FFFFFF" : i % 2 ? col : col2
        });
    }
}

function lPaint() {
    for (let i = lParts.length - 1; i >= 0; i--) {
        const p = lParts[i];
        p.vx *= .985;
        p.vy = p.vy * .985 + p.g;
        p.x += p.vx;
        p.y += p.vy;
        if (--p.life <= 0) {
            lParts.splice(i, 1);
            continue;
        }
        lx.globalAlpha = Math.max(0, Math.min(1, p.life / (p.max * .55)));
        lx.fillStyle = p.col;
        lx.beginPath();
        lx.arc(p.x, p.y, p.size, 0, 6.283);
        lx.fill();
    }
    lx.globalAlpha = 1;
}

function lStaticBurst(px, py, col, col2) {
    const R = Math.min(lW, lH) * .13;
    for (let ring = 0; ring < 2; ring++) {
        const r = R * (ring ? .55 : 1), n = ring ? 16 : 24;
        for (let i = 0; i < n; i++) {
            const a = i / n * 6.283;
            lx.globalAlpha = ring ? .55 : .9;
            lx.fillStyle = i % 4 === 0 ? "#FFFFFF" : i % 2 ? col : col2;
            lx.beginPath();
            lx.arc(px + Math.cos(a) * r, py + Math.sin(a) * r, ring ? 2 : 2.6, 0, 6.283);
            lx.fill();
        }
    }
    lx.globalAlpha = 1;
}

function lStep() {
    lRaf = requestAnimationFrame(lStep);
    lx.clearRect(0, 0, lW, lH);
    if (--lSpawn <= 0) {
        lSpawn = Math.round(rnd(16, 26));
        const tx = rnd(lW * .12, lW * .88), ty = rnd(lH * .12, lH * .46);
        lRockets.push({
            sx: tx + rnd(-34, 34), sy: lH + 8, tx, ty, t: 0, dur: Math.round(rnd(28, 42)), cx: tx, cy: lH,
            col: L_COLS[Math.random() * L_COLS.length | 0], col2: L_COLS[Math.random() * L_COLS.length | 0]
        });
    }
    for (let i = lRockets.length - 1; i >= 0; i--) {
        const r = lRockets[i];
        r.t++;
        const k = Math.min(1, r.t / r.dur), e = 1 - (1 - k) * (1 - k);
        r.cx = r.sx + (r.tx - r.sx) * e;
        r.cy = r.sy + (r.ty - r.sy) * e;
        if (r.t % 2 === 0) lParts.push({ x: r.cx, y: r.cy, vx: rnd(-.3, .3), vy: rnd(.2, .7), g: .02, life: 14, max: 14, size: 1.4, col: "#FFE9A8" });
        if (r.t >= r.dur) {
            lBurst(r.tx, r.ty, r.col, r.col2);
            lRockets.splice(i, 1);
            continue;
        }
        lx.fillStyle = "#FFF3C4";
        lx.beginPath();
        lx.arc(r.cx, r.cy, 1.9, 0, 6.283);
        lx.fill();
    }
    lPaint();
}

function startLoader() {
    loaderEl.hidden = false;
    loaderEl.classList.remove("is-out");
    void loaderEl.offsetWidth;
    loaderEl.classList.add("is-in");
    lSize();
    lParts = [];
    lRockets = [];
    lx.clearRect(0, 0, lW, lH);
    loaderEl.style.setProperty("--loaddur", (reduce ? 1400 : 3200) + "ms");
    if (reduce) {
        lStaticBurst(lW * .24, lH * .2, "#FFD166", "#FF8FB8");
        lStaticBurst(lW * .77, lH * .26, "#F472B6", "#FFE08A");
        lStaticBurst(lW * .5, lH * .14, "#FF8FB8", "#FFD166");
        lTimer = setTimeout(finishLoader, 1500);
        return;
    }
    lSpawn = 8;
    cancelAnimationFrame(lRaf);
    lStep();
    lTimer = setTimeout(finishLoader, 3300);
}

function finishLoader() {
    clearTimeout(lTimer);
    cancelAnimationFrame(lRaf);
    loaderEl.classList.add("is-out");
    setTimeout(enterApp, reduce ? 0 : 650);
}

function enterApp() {
    loaderEl.hidden = true;
    lParts = [];
    lRockets = [];
    document.documentElement.classList.remove("locked");
    app.inert = false;
    $("hero-title").focus({ preventScroll: true });
    if (reduce) launch(W * .5, H * .24);
    else {
        launch(W * .3, H * .26);
        setTimeout(() => launch(W * .7, H * .3), 240);
        setTimeout(() => launch(W * .5, H * .2), 520);
    }
}

addEventListener("resize", () => {
    if (!loaderEl.hidden) lSize();
});
