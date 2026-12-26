const $ = id => document.getElementById(id);
const buat = (tag, teks, induk) => {
  const el = document.createElement(tag);
  el.textContent = teks;
  induk.append(el);
  return el;
};
const diam = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Isi konten
document.title = data.nama + " | Portofolio";
$("nama").textContent = data.nama;
$("intro").textContent = data.intro;
$("profilTeks").textContent = data.profil;
$("github").href = data.github;
$("linkedin").href = data.linkedin;
$("email").href = "mailto:" + data.email;
if (data.cv) $("cv").href = data.cv; else $("cv").remove();
data.skills.forEach(s => buat("li", s, $("skills")));
data.pengalaman.forEach(p => {
  const li = buat("li", "", $(p.grup));
  buat("h3", p.judul, li); buat("strong", p.tahun, li); buat("p", p.isi, li);
});

// Project dan filter
function tampil(kategori) {
  $("daftar").replaceChildren();
  data.projects.filter(p => kategori === "Semua" || p.kategori === kategori).forEach(p => {
    const a = buat("a", "", $("daftar"));
    a.className = "kartu";
    if (p.link) { a.href = p.link; a.target = "_blank"; a.rel = "noopener"; }
    buat("h3", p.judul, a); buat("p", p.isi, a); buat("strong", p.teknologi, a);
    buat("span", p.link ? "Buka project" : "Link belum diisi", a);
  });
  [...$("filter").children].forEach(b => b.setAttribute("aria-pressed", b.textContent === kategori));
}
["Semua", ...new Set(data.projects.map(p => p.kategori))].forEach(k => {
  const b = buat("button", k, $("filter"));
  b.type = "button"; b.onclick = () => tampil(k);
});
tampil("Semua");

// Mode gelap
$("tema").onclick = () => {
  const gelap = document.documentElement.classList.toggle("gelap");
  $("tema").textContent = gelap ? "Mode terang" : "Mode gelap";
};

// Salin email
$("salin").onclick = async () => {
  try { await navigator.clipboard.writeText(data.email); $("salin").textContent = "Email tersalin"; }
  catch { $("salin").textContent = data.email; }
};

// Garis progres scroll
addEventListener("scroll", () => {
  const h = document.documentElement;
  $("progress").style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100 + "%";
});

// Efek mengetik
let i = 0, n = 0, hapus = false;
function ketik() {
  const kata = data.peran[i];
  n += hapus ? -1 : 1;
  $("peran").textContent = kata.slice(0, n);
  let jeda = hapus ? 40 : 90;
  if (!hapus && n === kata.length) { hapus = true; jeda = 1600; }
  else if (hapus && n === 0) { hapus = false; i = (i + 1) % data.peran.length; }
  setTimeout(ketik, jeda);
}
if (diam) $("peran").textContent = data.peran[0]; else ketik();

// Jaring titik yang mengikuti kursor
const c = $("jaring"), x = c.getContext("2d");
let titik = [], mouse = { x: -999, y: -999 };
function ukur() {
  c.width = c.offsetWidth; c.height = c.offsetHeight;
  titik = Array.from({ length: Math.min(90, c.width / 14) }, () => ({
    x: Math.random() * c.width, y: Math.random() * c.height,
    dx: Math.random() - 0.5, dy: Math.random() - 0.5
  }));
}
function garis(a, b, maks) {
  const d = Math.hypot(a.x - b.x, a.y - b.y);
  if (d > maks) return;
  x.strokeStyle = `rgba(255,255,255,${(1 - d / maks) * 0.35})`;
  x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(b.x, b.y); x.stroke();
}
function gambar() {
  x.clearRect(0, 0, c.width, c.height);
  x.fillStyle = "rgba(255,255,255,.6)";
  titik.forEach((t, k) => {
    if (!diam) { t.x += t.dx; t.y += t.dy; }
    if (t.x < 0 || t.x > c.width) t.dx *= -1;
    if (t.y < 0 || t.y > c.height) t.dy *= -1;
    x.fillRect(t.x, t.y, 2, 2);
    titik.slice(k + 1).forEach(u => garis(t, u, 110));
    garis(t, mouse, 180);
  });
  if (!diam) requestAnimationFrame(gambar);
}
c.parentElement.onpointermove = e => {
  const r = c.getBoundingClientRect();
  mouse = { x: e.clientX - r.left, y: e.clientY - r.top };
};
addEventListener("resize", () => { ukur(); if (diam) gambar(); });
ukur(); gambar();
