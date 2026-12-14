const bill = (
  r,
) => `<div class="card ${r.lunas ? "" : "warn"}"><div class="row"><div><b>${esc(r.username || "Lain")} ${esc(r.nama || r.keterangan)}</b>
 <small>${r.jenis}, ${r.periode.slice(0, 7)}. ${r.lunas ? "Lunas " + tgl(r.paid_at) : "Belum bayar, jatuh tempo " + tgl(r.jatuh_tempo)}</small></div><b>${rp(r.jumlah)}</b></div>${ts(r)}
 ${r.meter_akhir != null ? `<small>Meter ${r.meter_awal} ke ${r.meter_akhir}</small><div class="pre">${esc(r.keterangan)}</div>` : ""}${admin() && !r.lunas && r.user_id ? wa(r.user_id) : ""}
 ${
   admin() && !r.lunas
     ? btn("Tandai lunas", async () => {
         await send("iuran", {
           ...r,
           periode: r.periode.slice(0, 7),
           lunas: true,
         }).catch((e) => alert(e.message));
         load();
       })
     : ""
 }${tools("iuran", r)}</div>`;
const news = (n) =>
  `<div class="card"><small>${esc(n.kategori)}, ${tgl(n.tanggal)}</small><b>${esc(n.judul)}</b><div class="pre">${esc(n.isi)}</div>${tools("info", n)}</div>`;
const pick = () =>
  `<div class="row card"><select id="mode"><option value="bulan">Per bulan</option><option value="tahun" ${mode === "tahun" ? "selected" : ""}>Per tahun</option></select><input id="bln" type="month" value="${bulan}"></div>`;
const inP = (s) => s.startsWith(mode === "tahun" ? bulan.slice(0, 4) : bulan);
