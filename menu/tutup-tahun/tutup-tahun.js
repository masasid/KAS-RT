let thn = today().slice(0, 4);
function wa(id) {
  const u = D.users.find((x) => x.id === id),
    due = D.iuran.filter((r) => r.user_id === id && !r.lunas);
  if (!u || !due.length) return "";
  const hp = String(u.no_hp).replace(/\D/g, "").replace(/^0/, "62");
  const pesan = `Halo ${u.nama || u.username} (${u.username}), mengingatkan tagihan RT yang belum dibayar:\n${due.map((r) => `- ${r.jenis} ${r.periode.slice(0, 7)}: ${rp(r.jumlah)}`).join("\n")}\nTotal ${rp(sum(due))}. Terima kasih.`;
  return `<a class="s" target="_blank" rel="noopener" href="https://wa.me/${hp}?text=${encodeURIComponent(pesan)}">Ingatkan WA</a>`;
}
function backup() {
  const wb = XLSX.utils.book_new();
  for (const [n, data] of [
    ["Pemasukan", D.iuran],
    ["Pengeluaran", D.pengeluaran],
    ["Rekap", D.rekap],
    ["Warga", D.users],
    ["Informasi", D.info],
  ])
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(data), n);
  XLSX.writeFile(wb, `Backup RT ${today()}.xlsx`);
  localStorage.setItem("rt_backup", today().slice(0, 7));
}
function meter() {
  const awalan = {
    batas: 10,
    tarif1: 2400,
    tarif2: 2600,
    abonemen: 25000,
    ...JSON.parse(localStorage.getItem("rt_air") || "{}"),
  };
  form(
    "Catat meter air",
    [
      [
        "user_id",
        "Rumah",
        "",
        D.users.map((u) => [
          u.id,
          `${u.username} ${u.nama} (meter lalu ${u.meter_terakhir ?? 0})`,
        ]),
      ],
      ["periode", "Bulan", "month"],
      ["meter_awal", "Meter awal (kosong = meter lalu)", "number"],
      ["meter_akhir", "Meter akhir", "number"],
      ["batas", "Batas tingkat 1 (m³)", "number"],
      ["tarif1", "Tarif tingkat 1 per m³", "number"],
      ["tarif2", "Tarif di atas batas per m³", "number"],
      ["abonemen", "Abonemen", "number"],
      ["jatuh_tempo", "Jatuh tempo", "date"],
    ],
    { periode: bulan, ...awalan },
    (d) => {
      const { batas, tarif1, tarif2, abonemen } = d;
      localStorage.setItem(
        "rt_air",
        JSON.stringify({ batas, tarif1, tarif2, abonemen }),
      );
      return rpc("app_meter", { p_token: token, d });
    },
  );
}
Object.assign(V, {
  "Tutup tahun"() {
    const now = today().slice(0, 4);
    const years = [
      ...new Set([
        now,
        ...D.rekap.map((r) => r.bulan.slice(0, 4)),
        ...D.pengeluaran.map((r) => r.tanggal.slice(0, 4)),
      ]),
    ]
      .sort()
      .reverse();
    const rows = Array.from({ length: 12 }, (_, i) => {
      const m = `${thn}-${String(i + 1).padStart(2, "0")}`;
      const masuk = sum(D.rekap.filter((r) => r.bulan === m)),
        keluar = sum(D.pengeluaran.filter((r) => r.tanggal.startsWith(m)));
      const saldo =
        sum(D.rekap.filter((r) => r.bulan <= m)) -
        sum(D.pengeluaran.filter((r) => r.tanggal.slice(0, 7) <= m));
      return [m, masuk, keluar, saldo];
    });
    const head = ["Bulan", "Pemasukan", "Pengeluaran", "Saldo akhir"];
    const total = [
      "Total",
      rows.reduce((t, r) => t + r[1], 0),
      rows.reduce((t, r) => t + r[2], 0),
      rows[11][3],
    ];
    return `<div class="bar"><select id="th">${years.map((y) => `<option ${y === thn ? "selected" : ""}>${y}</option>`).join("")}</select>${
      admin()
        ? btn(
            "Backup semua data",
            () => {
              backup();
              render();
            },
            "b",
          )
        : ""
    }</div>
  <div class="card scroll"><table><tr>${head.map((h) => `<th>${h}</th>`).join("")}</tr>${[...rows, total].map((r) => `<tr>${r.map((c, i) => `<td>${i ? rp(c) : c}</td>`).join("")}</tr>`).join("")}</table></div>
  ${tombol("Rekap", [["Rekap " + thn, [head, ...rows, total]]], "Rekap tahun " + thn)}
  ${
    ketua() && thn < now
      ? `<div class="card warn">Menutup tahun ${thn} menghapus rincian transaksi lunas dan pengeluaran, lalu menyimpan totalnya per bulan. Tagihan belum dibayar tetap ada.<p></p>${btn(
          "Tutup tahun " + thn,
          () => {
            backup();
            form(
              "Simpan file backup, lalu konfirmasi",
              [["konfirmasi", "Ketik TUTUP " + thn]],
              {},
              (d) => send("tutup", { ...d, tahun: thn }),
            );
          },
          "b",
        )}</div>`
      : ""
  }`;
  },
});
