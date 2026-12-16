export const formatDateID = (dateVal) => {
  if (!dateVal) return "-";
  return new Date(dateVal).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export const formatDateTimeID = (dateVal) => {
  if (!dateVal) return "-";
  return new Date(dateVal).toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export const exportRecapToCSV = (recapData, startDate, endDate) => {
  if (!recapData?.logs?.length) return;

  const headers = [
    "Tanggal",
    "Jenis Transaksi",
    "Kode Barang",
    "Nama Reagen/BMHP",
    "Merk",
    "No. Lot",
    "Jumlah",
    "Satuan",
    "Nama Pengambil",
    "Bagian / Instalasi",
    "Petugas Gudang",
    "Keterangan",
  ];

  const rows = recapData.logs.map((l) => [
    formatDateTimeID(l.created_at),
    l.jenis_transaksi,
    l.master_reagen?.kode_reagen || "-",
    `"${(l.master_reagen?.nama_reagen || "-").replace(/"/g, '""')}"`,
    `"${(l.master_reagen?.merk || "-").replace(/"/g, '""')}"`,
    l.reagen_batch?.no_lot || "-",
    l.jumlah,
    l.master_reagen?.satuan || "-",
    `"${(l.nama_pengambil || "-").replace(/"/g, '""')}"`,
    `"${(l.bagian_instalasi || "-").replace(/"/g, '""')}"`,
    `"${(l.users?.fullname || l.users?.username || "-").replace(/"/g, '""')}"`,
    `"${(l.catatan || "-").replace(/"/g, '""')}"`,
  ]);

  const csvContent =
    "data:text/csv;charset=utf-8," +
    [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");

  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute(
    "download",
    `Rekap_Gudang_Reagen_${startDate}_sd_${endDate}.csv`,
  );
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
