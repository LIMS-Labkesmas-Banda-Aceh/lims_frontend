import React from "react";
import logoLabkesmas from "../../../assets/logo.svg";
import QRCode from "react-qr-code";

export default function FinancePrintTemplate({
  financeData,
  periodLabel = "-",
  formatRupiah = (val) => val,
  currentUser,
}) {
  const dataToPrint = Array.isArray(financeData?.recentData)
    ? financeData.recentData
    : [];

  if (!financeData) return null;

  // Hitung Total
  const totalPendapatan = dataToPrint.reduce((sum, item) => {
    if (item?.status_pembayaran === "sudah_bayar") {
      return sum + Number(item?.total_biaya || 0);
    }
    return sum;
  }, 0);

  // Fungsi aman untuk memformat tanggal
  const safeFormatDate = (dateString) => {
    if (!dateString) return "-";
    const d = new Date(dateString);
    return isNaN(d.getTime()) ? "-" : d.toLocaleDateString("id-ID");
  };

  const printDate = new Date().toLocaleDateString("id-ID");
  const printedBy = currentUser?.fullname || "Petugas Kasir";

  // Cek apakah user memiliki role 'kasir' dengan aman
  const userRoles = Array.isArray(currentUser?.roles)
    ? currentUser.roles
    : currentUser?.role
      ? [currentUser.role]
      : [];

  const isKasir = userRoles.includes("kasir");
  const jabatanText = isKasir ? "Pengelola PNBP" : "Admin";
  // ============================================

  // Data yang akan muncul jika QR Code di-scan
  const qrData = JSON.stringify({
    Dokumen: "Laporan Keuangan PNBP",
    Periode: periodLabel,
    TanggalCetak: new Date().toLocaleString("id-ID"),
    DicetakOleh: printedBy,
  });

  return (
    <div className="hidden print:block print-content-padding">
      {/* KOP SURAT */}
      <div className="flex justify-between items-center pb-4 mb-4 border-b-2 border-black">
        <img
          src={logoLabkesmas}
          alt="Logo"
          className="h-16 w-auto object-contain"
          onError={(e) => {
            e.target.style.display = "none";
          }}
        />
        <div className="text-right">
          <h2 className="text-lg font-bold uppercase text-black">
            Laporan Keuangan
          </h2>
          <p className="text-sm">Balai Laboratorium Kesehatan Masyarakat</p>
        </div>
      </div>

      {/* HEADER INFO */}
      <div className="mb-6">
        <h3 className="text-sm font-bold text-center underline uppercase mb-4">
          Rincian Transaksi Keuangan
        </h3>
        <div className="flex justify-between text-xs text-black">
          <p>
            Periode: <strong>{periodLabel}</strong>
          </p>
          <p>Tanggal Cetak: {printDate}</p>
        </div>
      </div>

      {/* TABEL DATA */}
      <table className="w-full text-xs border-collapse border border-gray-400 mb-4">
        <thead>
          <tr className="bg-gray-100">
            <th className="border border-gray-400 px-2 py-1.5 text-left">No</th>
            <th className="border border-gray-400 px-2 py-1.5 text-left">
              No. Registrasi
            </th>
            <th className="border border-gray-400 px-2 py-1.5 text-left">
              Tanggal
            </th>
            <th className="border border-gray-400 px-2 py-1.5 text-left">
              Nama Pasien
            </th>
            <th className="border border-gray-400 px-2 py-1.5 text-center">
              Status
            </th>
            <th className="border border-gray-400 px-2 py-1.5 text-right">
              Total Biaya
            </th>
          </tr>
        </thead>
        <tbody>
          {dataToPrint.map((item, index) => (
            <tr key={item?.id || index}>
              <td className="border border-gray-400 px-2 py-1.5 text-center text-xs">
                {index + 1}
              </td>
              <td className="border border-gray-400 px-2 py-1.5 text-xs">
                {item?.no_reg || "-"}
              </td>
              <td className="border border-gray-400 px-2 py-1.5 text-xs">
                {safeFormatDate(item?.created_at)}
              </td>
              <td className="border border-gray-400 px-2 py-1.5 text-xs">
                {item?.nama_pasien || "-"}
              </td>
              <td className="border border-gray-400 px-2 py-1.5 text-center text-xs">
                {item?.status_pembayaran === "sudah_bayar"
                  ? "LUNAS"
                  : item?.status_pembayaran === "belum_bayar"
                    ? "BELUM BAYAR"
                    : "GRATIS"}
              </td>
              <td className="border border-gray-400 px-2 py-1.5 text-right text-xs">
                {formatRupiah(Number(item?.total_biaya || 0))}
              </td>
            </tr>
          ))}

          {dataToPrint.length === 0 && (
            <tr>
              <td
                colSpan="6"
                className="border border-gray-400 px-2 py-4 text-center"
              >
                Tidak ada data transaksi pada periode ini
              </td>
            </tr>
          )}
        </tbody>

        {/* TOTAL */}
        <tfoot>
          <tr className="bg-gray-100 font-bold">
            <td
              colSpan="5"
              className="border border-gray-400 px-2 py-2 text-right uppercase"
            >
              Total Pendapatan (Lunas):
            </td>
            <td className="border border-gray-400 px-2 py-2 text-right text-sm text-[#000000]">
              {formatRupiah(totalPendapatan)}
            </td>
          </tr>
        </tfoot>
      </table>

      {/* TANDA TANGAN DENGAN QR CODE */}
      <div className="flex justify-end mt-12 text-sm text-center break-inside-avoid">
        <div className="flex flex-col items-center justify-center text-center w-64">
          <p>Banda Aceh, {printDate}</p>
          <p>{jabatanText}</p>

          <div className="py-2">
            <QRCode
              value={qrData}
              size={80}
              level="M"
              style={{ height: "auto", maxWidth: "100%", width: "100%" }}
            />
          </div>

          <span className="text-[9px] text-gray-400 mb-1 block">
            Dokumen ini ditandatangani secara elektronik
          </span>
          <p className="font-bold underline">{printedBy}</p>
        </div>
      </div>
    </div>
  );
}
