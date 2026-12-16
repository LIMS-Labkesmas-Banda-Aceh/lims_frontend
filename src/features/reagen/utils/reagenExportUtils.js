import * as XLSX from "xlsx";
import { formatDateID, formatDateTimeID } from "./reagenFormatters";

/**
 * Menyusun data laporan dengan format:
 * - Baris Header Barang (Kode, Nama Barang, Merk, Suhu Simpan, Supplier, Total Stok Awal, Masuk, Keluar, Sisa Stok)
 * - Sub-baris Transaksi di bawahnya (BMN: XXX • Sumber: XXX • Lot: XXX • Exp: XXX)
 */
export function buildGroupedReportRows(recapData, txFilter = "all") {
  if (!recapData || !Array.isArray(recapData.logs)) return [];

  const itemsMap = new Map();
  (recapData.by_item || []).forEach((it) => {
    itemsMap.set(Number(it.reagen_id), it);
  });

  const logsByItem = new Map();
  recapData.logs.forEach((log) => {
    const id = Number(log.reagen_id);
    if (!logsByItem.has(id)) logsByItem.set(id, []);
    logsByItem.get(id).push(log);
  });

  const sortedItemIds = Array.from(logsByItem.keys()).sort((a, b) => {
    const itemA = logsByItem.get(a)[0]?.master_reagen || {};
    const itemB = logsByItem.get(b)[0]?.master_reagen || {};
    const nameCompare = (itemA.nama_reagen || "").localeCompare(
      itemB.nama_reagen || "",
    );
    if (nameCompare !== 0) return nameCompare;
    return (itemA.kode_reagen || "").localeCompare(itemB.kode_reagen || "");
  });

  const rows = [];
  let nomorUrut = 1;

  sortedItemIds.forEach((reagenId) => {
    const itemLogs = logsByItem
      .get(reagenId)
      .slice()
      .sort((a, b) => new Date(a.created_at) - new Date(b.created_at));

    const summaryItem = itemsMap.get(reagenId);
    const firstMaster = itemLogs[0]?.master_reagen || {};

    const totalStokAkhir = Number(summaryItem?.stok_akhir ?? 0);
    const totalMasukAll = Number(summaryItem?.total_masuk ?? 0);
    const totalAmbilAll = Number(summaryItem?.total_ambil ?? 0);
    const totalRusakAll = Number(summaryItem?.total_rusak_expired ?? 0);
    const totalKeluarAll = totalAmbilAll + totalRusakAll;

    let totalStokAwal =
      totalStokAkhir - totalMasukAll + totalAmbilAll + totalRusakAll;
    if (totalStokAwal < 0) totalStokAwal = 0;

    let runningStock = totalStokAwal;
    const processedSubRows = [];

    itemLogs.forEach((log) => {
      const qty = Number(log.jumlah || 0);
      const stokSebelum = runningStock;

      let masukQty = 0;
      let keluarQty = 0;

      if (log.jenis_transaksi === "MASUK") {
        masukQty = qty;
        runningStock += qty;
      } else {
        keluarQty = qty;
        runningStock = Math.max(0, runningStock - qty);
      }

      const isMatchFilter =
        txFilter === "all" ||
        (txFilter === "masuk" && log.jenis_transaksi === "MASUK") ||
        (txFilter === "keluar" && log.jenis_transaksi !== "MASUK");

      if (isMatchFilter) {
        const noBmn =
          log.no_bmn || log.reagen_batch?.no_bmn || firstMaster.no_bmn || "-";
        const sumber =
          log.sumber_perolehan || log.reagen_batch?.sumber_perolehan || null;
        const noLot = log.reagen_batch?.no_lot || "NON-LOT";
        const expDate = log.reagen_batch?.tgl_kedaluwarsa
          ? formatDateID(log.reagen_batch.tgl_kedaluwarsa)
          : "Non-Exp";

        const lotPart = noLot !== "NON-LOT" ? `Lot: ${noLot}` : "Non-Lot";
        const sumberPart = sumber ? ` • ${sumber.replace("_", " ")}` : "";
        const lotExpLabel = `BMN: ${noBmn}${sumberPart} • ${lotPart} • Exp: ${expDate}`;

        const pengambilText = log.nama_pengambil
          ? `${log.nama_pengambil}${log.bagian_instalasi ? ` (${log.bagian_instalasi})` : ""}`
          : log.jenis_transaksi === "MASUK"
            ? `Penerimaan${log.supplier || log.reagen_batch?.supplier ? ` (${log.supplier || log.reagen_batch?.supplier})` : " Gudang"}`
            : log.jenis_transaksi === "RUSAK_EXPIRED"
              ? "Barang Rusak / Expired"
              : "Penyesuaian Stok";

        processedSubRows.push({
          rowType: "LOT_DETAIL",
          no: "",
          reagen_id: reagenId,
          kode_barang: firstMaster.kode_reagen || "-",
          no_bmn: noBmn,
          nama_barang: firstMaster.nama_reagen || "-",
          lot_exp_label: lotExpLabel,
          no_lot: noLot,
          tgl_exp: expDate,
          satuan: firstMaster.satuan || "",
          stok_awal: stokSebelum,
          stok_masuk: masukQty,
          diambil_berapa: keluarQty,
          sisa_stok: runningStock,
          tanggal_diambil: formatDateTimeID(log.created_at),
          yang_mengambil: pengambilText,
          jenis_transaksi: log.jenis_transaksi,
          keterangan: log.catatan || "-",
        });
      }
    });

    if (processedSubRows.length > 0) {
      const filteredMasukSum = processedSubRows.reduce(
        (s, r) => s + r.stok_masuk,
        0,
      );
      const filteredKeluarSum = processedSubRows.reduce(
        (s, r) => s + r.diambil_berapa,
        0,
      );

      const extraMeta = [
        firstMaster.suhu_simpan ? `Suhu: ${firstMaster.suhu_simpan}` : null,
        firstMaster.supplier ? `Supplier: ${firstMaster.supplier}` : null,
      ]
        .filter(Boolean)
        .join(" | ");

      rows.push({
        rowType: "ITEM_HEADER",
        no: nomorUrut++,
        reagen_id: reagenId,
        kode_barang: firstMaster.kode_reagen || "-",
        no_bmn: firstMaster.no_bmn || "-",
        nama_barang: firstMaster.nama_reagen || "-",
        merk: firstMaster.merk || "",
        suhu_simpan: firstMaster.suhu_simpan || "",
        supplier: firstMaster.supplier || "",
        kategori: firstMaster.kategori || "",
        satuan: firstMaster.satuan || "",
        stok_awal: totalStokAwal,
        stok_masuk: txFilter === "all" ? totalMasukAll : filteredMasukSum,
        diambil_berapa: txFilter === "all" ? totalKeluarAll : filteredKeluarSum,
        sisa_stok: totalStokAkhir,
        tanggal_diambil: "",
        yang_mengambil: `Total Gabungan (${processedSubRows.length} mutasi)`,
        keterangan: extraMeta || "Akumulasi seluruh batch barang ini",
      });

      rows.push(...processedSubRows);
    }
  });

  return rows;
}

function getFilterTitleLabel(txFilter) {
  if (txFilter === "keluar") return "BARANG KELUAR / PENGAMBILAN";
  if (txFilter === "masuk") return "BARANG MASUK / PENERIMAAN";
  return "SEMUA MUTASI (MASUK & KELUAR)";
}

/**
 * 1. EXPORT KE EXCEL (.XLSX)
 */
export function exportGroupedRecapToExcel(
  recapData,
  startDate,
  endDate,
  txFilter = "all",
) {
  const rows = buildGroupedReportRows(recapData, txFilter);
  if (rows.length === 0) return;

  const filterLabel = getFilterTitleLabel(txFilter);

  const headerTitle = [
    [`LAPORAN ${filterLabel} GUDANG BMN`],
    ["BALAI LABORATORIUM KESEHATAN MASYARAKAT (BLKM) BANDA ACEH"],
    [`Periode: ${startDate || "-"} s/d ${endDate || "-"}`],
    [],
    [
      "No",
      "Kode Katalog / No. BMN",
      "Nama Barang / Rincian BMN, Lot & Exp",
      "Satuan",
      "Stok Awal",
      "Masuk",
      "Diambil / Keluar",
      "Sisa Stok",
      "Tanggal Transaksi",
      "Yang Mengambil / Sumber",
      "Keterangan",
    ],
  ];

  const dataRows = rows.map((r) => {
    if (r.rowType === "ITEM_HEADER") {
      return [
        r.no,
        r.kode_barang,
        `${r.nama_barang}${r.merk ? ` (${r.merk})` : ""} [TOTAL BARANG]`,
        r.satuan,
        r.stok_awal,
        r.stok_masuk > 0 ? r.stok_masuk : "-",
        r.diambil_berapa > 0 ? r.diambil_berapa : "-",
        r.sisa_stok,
        "-",
        r.yang_mengambil,
        r.keterangan,
      ];
    }

    return [
      "",
      r.no_bmn !== "-" ? `BMN: ${r.no_bmn}` : "",
      `   ↳ ${r.lot_exp_label}`,
      r.satuan,
      r.stok_awal,
      r.stok_masuk > 0 ? r.stok_masuk : "-",
      r.diambil_berapa > 0 ? r.diambil_berapa : "-",
      r.sisa_stok,
      r.tanggal_diambil,
      r.yang_mengambil,
      r.keterangan,
    ];
  });

  const worksheet = XLSX.utils.aoa_to_sheet([...headerTitle, ...dataRows]);

  worksheet["!cols"] = [
    { wch: 5 }, // No
    { wch: 20 }, // Kode / No. BMN
    { wch: 48 }, // Nama Barang / Rincian BMN & Lot
    { wch: 10 }, // Satuan
    { wch: 12 }, // Stok Awal
    { wch: 10 }, // Masuk
    { wch: 16 }, // Diambil / Keluar
    { wch: 12 }, // Sisa Stok
    { wch: 19 }, // Tanggal
    { wch: 30 }, // Yang Mengambil
    { wch: 38 }, // Keterangan
  ];

  worksheet["!merges"] = [
    { s: { r: 0, c: 0 }, e: { r: 0, c: 10 } },
    { s: { r: 1, c: 0 }, e: { r: 1, c: 10 } },
    { s: { r: 2, c: 0 }, e: { r: 2, c: 10 } },
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Laporan Gudang BMN");

  const suffix =
    txFilter === "keluar"
      ? "Barang_Keluar"
      : txFilter === "masuk"
        ? "Barang_Masuk"
        : "Semua_Mutasi";
  const filename = `Laporan_${suffix}_BMN_${startDate || "all"}_sd_${endDate || "all"}.xlsx`;
  XLSX.writeFile(workbook, filename);
}

/**
 * 2. CETAK PDF (A4 LANDSCAPE VIA HIDDEN IFRAME DENGAN PILIHAN BAGIAN CETAK)
 */
export function printGroupedRecapPDF(
  recapData,
  startDate,
  endDate,
  printOptions = {},
) {
  const opts =
    typeof printOptions === "string"
      ? { txFilter: printOptions, includeMutasi: true, includeBagian: true }
      : {
          txFilter: printOptions.txFilter || "all",
          includeMutasi: printOptions.includeMutasi ?? true,
          includeBagian: printOptions.includeBagian ?? true,
        };

  if (!opts.includeMutasi && !opts.includeBagian) {
    alert("Pilih minimal satu bagian laporan yang ingin dicetak.");
    return;
  }

  const rows = opts.includeMutasi
    ? buildGroupedReportRows(recapData, opts.txFilter)
    : [];
  const bagianList = opts.includeBagian ? recapData?.by_bagian || [] : [];

  if (rows.length === 0 && bagianList.length === 0) {
    alert("Tidak ada data yang tersedia untuk dicetak pada filter ini.");
    return;
  }

  const filterLabel = getFilterTitleLabel(opts.txFilter);

  let mutasiSectionHtml = "";
  if (opts.includeMutasi && rows.length > 0) {
    const tableRowsHtml = rows
      .map((r) => {
        if (r.rowType === "ITEM_HEADER") {
          return `
            <tr class="item-header">
              <td class="center bold">${r.no}</td>
              <td class="mono bold">${r.kode_barang}</td>
              <td>
                <strong>${r.nama_barang}</strong>${r.merk ? ` <span class="sub">(${r.merk})</span>` : ""}
                <span class="badge-total">TOTAL GABUNGAN</span>
              </td>
              <td class="center bold">${r.satuan}</td>
              <td class="right bold">${r.stok_awal}</td>
              <td class="right bold-green">${r.stok_masuk > 0 ? `+${r.stok_masuk}` : "-"}</td>
              <td class="right bold-blue">${r.diambil_berapa > 0 ? r.diambil_berapa : "-"}</td>
              <td class="right bold">${r.sisa_stok}</td>
              <td class="center">-</td>
              <td class="sub">${r.yang_mengambil}</td>
              <td class="sub">${r.keterangan}</td>
            </tr>
          `;
        }

        return `
          <tr class="lot-detail">
            <td></td>
            <td class="mono sub">${r.no_bmn !== "-" ? r.no_bmn : ""}</td>
            <td class="lot-cell">↳ ${r.lot_exp_label}</td>
            <td class="center">${r.satuan}</td>
            <td class="right">${r.stok_awal}</td>
            <td class="right bold-green">${r.stok_masuk > 0 ? `+${r.stok_masuk}` : "-"}</td>
            <td class="right bold-blue">${r.diambil_berapa > 0 ? r.diambil_berapa : "-"}</td>
            <td class="right">${r.sisa_stok}</td>
            <td class="nowrap">${r.tanggal_diambil}</td>
            <td><strong>${r.yang_mengambil}</strong></td>
            <td>${r.keterangan}</td>
          </tr>
        `;
      })
      .join("");

    mutasiSectionHtml = `
      <h4 class="section-title">A. Rincian Mutasi & Pengambilan Barang per Item, No. BMN & Lot (${filterLabel})</h4>
      <table>
        <thead>
          <tr>
            <th class="center" style="width:26px;">No</th>
            <th style="width:82px;">Kode / No. BMN</th>
            <th style="width:205px;">Nama Barang / Rincian BMN & Lot</th>
            <th class="center" style="width:45px;">Satuan</th>
            <th class="right" style="width:52px;">Stok Awal</th>
            <th class="right" style="width:45px;">Masuk</th>
            <th class="right" style="width:62px;">Diambil / Keluar</th>
            <th class="right" style="width:52px;">Sisa Stok</th>
            <th style="width:92px;">Tanggal</th>
            <th style="width:135px;">Yang Mengambil / Sumber</th>
            <th>Keterangan</th>
          </tr>
        </thead>
        <tbody>
          ${tableRowsHtml}
        </tbody>
      </table>
    `;
  }

  let bagianSectionHtml = "";
  if (opts.includeBagian && bagianList.length > 0) {
    const totalFreq = bagianList.reduce(
      (s, b) => s + Number(b.jumlah_transaksi || 0),
      0,
    );
    const totalQty = bagianList.reduce(
      (s, b) => s + Number(b.total_item_diambil || 0),
      0,
    );

    const bagianRowsHtml = bagianList
      .map(
        (b, idx) => `
        <tr>
          <td class="center">${idx + 1}</td>
          <td><strong>${b.bagian_instalasi}</strong></td>
          <td class="center">${b.jumlah_transaksi}x transaksi</td>
          <td class="right bold-blue">${b.total_item_diambil} unit</td>
        </tr>
      `,
      )
      .join("");

    bagianSectionHtml = `
      <h4 class="section-title" style="margin-top: 16px;">${opts.includeMutasi ? "B." : "A."} Rekapitulasi Pengambilan Barang per Bagian / Instalasi</h4>
      <table style="width: 75%;">
        <thead>
          <tr>
            <th class="center" style="width:35px;">No</th>
            <th>Bagian / Instalasi / Tim Kerja</th>
            <th class="center" style="width:140px;">Frekuensi Pengambilan</th>
            <th class="right" style="width:140px;">Total Kuantitas Diambil</th>
          </tr>
        </thead>
        <tbody>
          ${bagianRowsHtml}
          <tr class="item-header">
            <td colspan="2" class="right bold">TOTAL KESELURUHAN PENGAMBILAN</td>
            <td class="center bold">${totalFreq}x transaksi</td>
            <td class="right bold-blue">${totalQty} unit</td>
          </tr>
        </tbody>
      </table>
    `;
  }

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Laporan Gudang BMN - BLKM Banda Aceh</title>
      <style>
        @page { size: A4 landscape; margin: 12mm; }
        body { font-family: Arial, Helvetica, sans-serif; font-size: 9.5px; color: #1e293b; margin: 0; }
        .kop { text-align: center; border-bottom: 2px solid #0f172a; padding-bottom: 8px; margin-bottom: 12px; }
        .kop h2 { margin: 0; font-size: 14px; text-transform: uppercase; }
        .kop h3 { margin: 2px 0; font-size: 12px; font-weight: bold; color: #0f766e; }
        .kop p { margin: 4px 0 0; font-size: 10px; color: #475569; }
        .section-title { margin: 8px 0 6px; font-size: 10.5px; font-weight: bold; color: #0f172a; text-transform: uppercase; }
        table { width: 100%; border-collapse: collapse; margin-top: 4px; }
        th { background-color: #07b8a3 !important; color: #ffffff !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; font-weight: bold; text-align: left; padding: 5px 6px; border: 1px solid #cbd5e1; font-size: 9px; }
        td { padding: 4.5px 6px; border: 1px solid #cbd5e1; vertical-align: top; }
        tr.item-header { background-color: #e2e8f0 !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        tr.item-header td { border-top: 1.5px solid #475569; }
        tr.lot-detail { background-color: #ffffff; }
        .lot-cell { padding-left: 14px; color: #334155; font-size: 9px; }
        .badge-total { display: inline-block; margin-left: 5px; font-size: 7.5px; background: #0f172a; color: #fff; padding: 1px 4px; border-radius: 3px; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        .center { text-align: center; }
        .right { text-align: right; }
        .nowrap { white-space: nowrap; }
        .mono { font-family: monospace; }
        .bold { font-weight: bold; }
        .bold-blue { font-weight: bold; color: #0369a1; }
        .bold-green { font-weight: bold; color: #15803d; }
        .sub { font-size: 8.5px; color: #475569; }
        .footer-sign { margin-top: 24px; display: flex; justify-content: space-between; page-break-inside: avoid; }
        .sign-box { width: 220px; text-align: center; }
        .sign-space { height: 55px; }
      </style>
    </head>
    <body>
      <div class="kop">
        <h2>Balai Laboratorium Kesehatan Masyarakat (BLKM) Banda Aceh</h2>
        <h3>LAPORAN REKAPITULASI GUDANG BMN (${filterLabel})</h3>
        <p>Periode: <strong>${startDate || "-"}</strong> s/d <strong>${endDate || "-"}</strong> • Dicetak pada: ${new Date().toLocaleString("id-ID")}</p>
      </div>

      ${mutasiSectionHtml}
      ${bagianSectionHtml}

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

  const oldFrame = document.getElementById("bmn-print-frame");
  if (oldFrame) oldFrame.remove();

  const iframe = document.createElement("iframe");
  iframe.id = "bmn-print-frame";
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
