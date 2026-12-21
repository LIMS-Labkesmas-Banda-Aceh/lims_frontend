const formatDateID = (date) => {
  if (!date) return "-";
  return new Date(date).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export function printGudangLogsPDF(
  logs = [],
  {
    startDate = "",
    endDate = "",
    txMode = "keluar",
    includeTopInstalasi = true,
  } = {},
) {
  // 1. Filter rentang tanggal & jenis transaksi
  const filtered = logs.filter((l) => {
    const logDate = l.created_at ? l.created_at.split("T")[0] : "";
    if (startDate && logDate < startDate) return false;
    if (endDate && logDate > endDate) return false;

    if (txMode === "keluar") return l.jenis_transaksi !== "MASUK";
    if (txMode === "masuk") return l.jenis_transaksi === "MASUK";
    return true;
  });

  if (filtered.length === 0) {
    alert(
      "Tidak ada data log yang sesuai dengan rentang tanggal dan jenis laporan yang dipilih.",
    );
    return;
  }

  const titleLabel =
    txMode === "keluar"
      ? "LAPORAN DISTRIBUSI / BARANG KELUAR GUDANG BMN"
      : txMode === "masuk"
        ? "LAPORAN PENERIMAAN / BARANG MASUK GUDANG BMN"
        : "LAPORAN RIWAYAT MUTASI (MASUK & KELUAR) GUDANG BMN";

  const qtyHeader =
    txMode === "keluar"
      ? "Qty Keluar"
      : txMode === "masuk"
        ? "Qty Masuk"
        : "Qty";

  // 2. Hitung peringkat Instalasi / Bagian Pengambil Terbanyak (dari data keluar / AMBIL_BARANG)
  let topInstalasiHtml = "";
  if (includeTopInstalasi) {
    const keluarLogs = filtered.filter(
      (l) => l.jenis_transaksi === "AMBIL_BARANG",
    );

    if (keluarLogs.length > 0) {
      const map = {};
      keluarLogs.forEach((l) => {
        const nama =
          l.bagian_instalasi?.trim() ||
          l.master_gudang?.instalasi?.trim() ||
          "Tidak Tercantum";
        if (!map[nama]) {
          map[nama] = { nama, totalTransaksi: 0, totalQty: 0 };
        }
        map[nama].totalTransaksi += 1;
        map[nama].totalQty += Number(l.jumlah || 0);
      });

      const ranked = Object.values(map).sort(
        (a, b) =>
          b.totalQty - a.totalQty || b.totalTransaksi - a.totalTransaksi,
      );

      const rankRows = ranked
        .map(
          (r, i) => `
          <tr>
            <td class="center" style="width:32px;">${i + 1}</td>
            <td class="bold">${r.nama}</td>
            <td class="center" style="width:120px;">${r.totalTransaksi} kali</td>
            <td class="right bold blue" style="width:120px;">${r.totalQty} unit</td>
          </tr>
        `,
        )
        .join("");

      topInstalasiHtml = `
        <div class="summary-section">
          <h4 class="summary-title">Ringkasan Instalasi / Bagian Pengambil Terbanyak</h4>
          <table class="summary-table">
            <thead>
              <tr>
                <th class="center">Peringkat</th>
                <th>Instalasi / Bagian</th>
                <th class="center">Frekuensi Pengambilan</th>
                <th class="right">Total Kuantitas Diambil</th>
              </tr>
            </thead>
            <tbody>${rankRows}</tbody>
          </table>
        </div>
      `;
    } else {
      topInstalasiHtml = `
        <div class="summary-section">
          <p style="font-size:8.5px; color:#64748b; margin:6px 0;">
            <em>* Tidak ada transaksi pengambilan (barang keluar) pada periode ini untuk direkap per instalasi.</em>
          </p>
        </div>
      `;
    }
  }

  // 3. Bangun baris tabel utama (16 Kolom termasuk Sisa Stok)
  const rowsHtml = filtered
    .map((l, idx) => {
      const m = l.master_gudang || {};
      const lot = l.gudang_lot || {};
      const isMasuk = l.jenis_transaksi === "MASUK";
      const tglExp = lot.tgl_kedaluwarsa
        ? formatDateID(lot.tgl_kedaluwarsa)
        : "Non-Exp";
      const noBmn = lot.no_bmn || l.no_bmn || "-";
      const lotText =
        lot.no_lot && lot.no_lot !== "NON-LOT"
          ? `${noBmn} / ${lot.no_lot}`
          : `${noBmn} (Non-Lot)`;
      const picPengirim = l.users?.fullname || l.users?.username || "-";
      const picPenerima = isMasuk
        ? `Gudang (${l.sumber_perolehan?.replace("_", " ") || "Masuk"})`
        : l.nama_pengambil || "-";
      const instalasi = isMasuk
        ? m.instalasi || "-"
        : l.bagian_instalasi || m.instalasi || "-";

      // Ambil sisa stok dari lot terkait, atau fallback ke total stok katalog
      const sisaStok =
        lot.stok_lot !== undefined && lot.stok_lot !== null
          ? Number(lot.stok_lot)
          : m.stok_saat_ini !== undefined && m.stok_saat_ini !== null
            ? Number(m.stok_saat_ini)
            : "-";

      return `
        <tr>
          <td class="center">${idx + 1}</td>
          <td class="nowrap">${formatDateID(l.created_at)}</td>
          <td>${instalasi}</td>
          <td class="mono bold">${m.kode_barang || "-"}</td>
          <td class="bold">${m.nama_barang || "-"}</td>
          <td class="mono">${lotText}</td>
          <td class="nowrap center">${tglExp}</td>
          <td>${m.merk || "-"}</td>
          <td class="center">${m.kategori?.replace("_", " ") || "-"}</td>
          <td>${l.supplier || m.supplier || "-"}</td>
          <td class="right bold ${isMasuk ? "green" : "blue"}">${isMasuk ? "+" : "-"}${l.jumlah}</td>
          <td class="right bold">${sisaStok}</td>
          <td class="center">${m.satuan || "-"}</td>
          <td>${picPengirim}</td>
          <td>${picPenerima}</td>
          <td>${l.catatan || "-"}</td>
        </tr>
      `;
    })
    .join("");

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>${titleLabel}</title>
      <style>
        @page { size: A4 landscape; margin: 8mm; }
        body { font-family: Arial, Helvetica, sans-serif; font-size: 8px; color: #1e293b; margin: 0; }
        .kop { text-align: center; border-bottom: 2px solid #0f172a; padding-bottom: 5px; margin-bottom: 8px; }
        .kop h2 { margin: 0; font-size: 13px; text-transform: uppercase; }
        .kop h3 { margin: 2px 0; font-size: 10.5px; color: #0f766e; }
        .kop p { margin: 2px 0 0; font-size: 8.5px; color: #475569; }
        table { width: 100%; border-collapse: collapse; margin-top: 5px; table-layout: auto; }
        th { background-color: #07b8a3 !important; color: #fff !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; padding: 4px 3px; border: 1px solid #cbd5e1; font-size: 7.5px; text-align: left; }
        td { padding: 3.5px 3px; border: 1px solid #cbd5e1; vertical-align: top; word-break: break-word; }
        .center { text-align: center; }
        .right { text-align: right; }
        .nowrap { white-space: nowrap; }
        .mono { font-family: monospace; font-size: 7px; }
        .bold { font-weight: bold; }
        .green { color: #15803d; }
        .blue { color: #0369a1; }
        .summary-section { margin-top: 12px; page-break-inside: avoid; }
        .summary-title { margin: 0 0 4px; font-size: 9.5px; color: #0f172a; text-transform: uppercase; }
        .summary-table { width: 65%; }
        .summary-table th { background-color: #334155 !important; }
        .footer-sign { margin-top: 18px; display: flex; justify-content: space-between; page-break-inside: avoid; font-size: 8.5px; }
        .sign-box { width: 220px; text-align: center; }
        .sign-space { height: 45px; }
      </style>
    </head>
    <body>
      <div class="kop">
        <h2>Balai Laboratorium Kesehatan Masyarakat (BLKM) Banda Aceh</h2>
        <h3>${titleLabel}</h3>
        <p>Periode: <strong>${startDate || "Semua"}</strong> s/d <strong>${endDate || "Semua"}</strong> • Total Data: <strong>${filtered.length}</strong> • Dicetak: ${new Date().toLocaleString("id-ID")}</p>
      </div>

      <table>
        <thead>
          <tr>
            <th class="center">No</th>
            <th>Tgl Distribusi</th>
            <th>Instalasi</th>
            <th>Kode</th>
            <th>Nama Reagen / Barang</th>
            <th>Kode / Lot</th>
            <th class="center">Expired Date</th>
            <th>Merk</th>
            <th class="center">Kategori</th>
            <th>Supplier</th>
            <th class="right">${qtyHeader}</th>
            <th class="right">Sisa Stok</th>
            <th class="center">Unit</th>
            <th>PIC Pengirim</th>
            <th>PIC Penerima</th>
            <th>Ket</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>

      ${topInstalasiHtml}

      <div class="footer-sign">
        <div class="sign-box">
          <p>Mengetahui,<br/>Kepala Subbagian Administrasi Umum</p>
          <div class="sign-space"></div>
          <p><strong>(...........................................)</strong><br/>NIP.</p>
        </div>
        <div class="sign-box">
          <p>Banda Aceh, ${new Date().toLocaleDateString("id-ID", { dateStyle: "long" })}<br/>Petugas Pengelola BMN / Gudang</p>
          <div class="sign-space"></div>
          <p><strong>(...........................................)</strong><br/>NIP.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  const oldFrame = document.getElementById("gudang-logs-print-frame");
  if (oldFrame) oldFrame.remove();

  const iframe = document.createElement("iframe");
  iframe.id = "gudang-logs-print-frame";
  iframe.style.position = "fixed";
  iframe.style.right = "0";
  iframe.style.bottom = "0";
  iframe.style.width = "0";
  iframe.style.height = "0";
  iframe.style.border = "0";
  document.body.appendChild(iframe);

  const doc = iframe.contentWindow.document;
  doc.open();
  doc.write(htmlContent);
  doc.close();

  setTimeout(() => {
    iframe.contentWindow.focus();
    iframe.contentWindow.print();
  }, 250);
}
