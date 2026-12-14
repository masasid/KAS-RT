const MENU = ["Dashboard", "Pemasukan", "Pengeluaran", "Tutup tahun", "Informasi", "Profil"];

function render() {
  acts = [];
  const header =
    page === "Dashboard"
      ? ""
      : `<header><h1>${page}</h1><small>${esc(D.me.username)}</small></header>`;
  const nav = MENU.map((p) =>
    btn(
      p,
      () => {
        page = p;
        blok = "";
        render();
        scrollTo(0, 0);
      },
      p === page ? "on" : "",
    ),
  ).join("");
  $("#app").innerHTML = `${header}${V[page]()}<nav>${nav}</nav>`;

  for (const [id, set] of [
    ["#mode", (v) => (mode = v)],
    ["#jns", (v) => (jns = v)],
    ["#sts", (v) => (sts = v)],
    ["#th", (v) => (thn = v)],
    ["#bln", (v) => (bulan = v || bulan)],
  ])
    if ($(id))
      $(id).onchange = (e) => {
        set(e.target.value);
        render();
      };

  const sl = $(".slider");
  if (sl)
    sl.onscroll = () =>
      document
        .querySelectorAll(".dots i")
        .forEach((d, i) =>
          d.classList.toggle(
            "on",
            i === Math.round(sl.scrollLeft / (sl.clientWidth + 10)),
          ),
        );
}
load();
