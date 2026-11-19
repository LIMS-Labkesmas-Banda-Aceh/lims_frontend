import React from "react";
import kopMailImg from "../../../assets/kop_mail.png";
import QRCode from "react-qr-code";
import { getDetailedAge } from "../../../utils/ageHelper.js";
import {
  User,
  Activity,
  CreditCard,
  FlaskConical,
  CheckCircle2,
} from "lucide-react";

export default function InvoicePrintTemplate({
  data,
  invoiceNo,
  currentUser,
  signatureMode,
  qrInvoiceData,
  formatDate,
  formatTime,
  formatRupiah,
  renderItemTable,
}) {
  if (!data) return null;

  return (
    <div id="print-section" className="print-content-padding">
      {/* KOP SURAT */}
      <div className="hidden print:flex justify-between items-center pb-4 mb-4">
        <img
          src={kopMailImg}
          alt="Logo"
          className="w-auto object-contain"
          onError={(e) => {
            e.target.style.display = "none";
          }}
        />
      </div>

      {/* JUDUL PRINT */}
      <div className="hidden print:block text-center mb-6">
        <h3 className="text-sm font-extrabold text-black underline-offset-4 uppercase">
          INVOICE LAYANAN PNBP
          <br />
          BALAI LABORATORIUM KESEHATAN MASYARAKAT BANDA ACEH
        </h3>
        <p className="text-sm mt-1 uppercase tracking-widest">
          Nomor : {invoiceNo}
        </p>
      </div>

      {/* MAIN CARD */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden print:shadow-none print:border-0 print:rounded-none">
        {/* HEADER STATUS */}
        <div className="bg-[#07b8a3] p-8 text-white print:text-black print:bg-none print:p-0 print:border-b print:pb-4 print:mb-4">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-white text-xs font-bold uppercase mb-1 print:text-gray-400">
                Nomor Registrasi Sistem
              </p>
              <h1 className="text-3xl font-bold print:text-xs">
                {data.no_reg}
              </h1>
              {data.no_sampel_lab && (
                <div className="flex items-center gap-1.5 mt-2 print:border-black print:bg-transparent print:px-0 print:border-0">
                  <FlaskConical
                    size={16}
                    className="text-white print:text-black"
                  />
                  <span className="text-xs font-medium opacity-90 print:opacity-100">
                    No. Sampel:{" "}
                    <span className="font-bold text-white print:text-orange-600">
                      {data.no_sampel_lab}
                    </span>
                  </span>
                </div>
              )}
            </div>
            <div className="bg-white/20 px-4 py-1.5 rounded-full border border-white/30 print:border-black print:text-black">
              <span className="font-bold text-sm uppercase">{data.status}</span>
            </div>
          </div>
        </div>

        {/* KONTEN DETAIL & TABEL */}
        <div className="p-8 print:p-0">
          {/* GRID IDENTITAS PASIEN & INFO SAMPEL */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 print:gap-4 print:grid-cols-2">
            <div className="space-y-4 print:space-y-2">
              <div className="flex items-center gap-2 pb-2 border-b border-gray-100 mb-4 print:border-black print:mb-2">
                <User className="text-cyan-600 print:hidden" size={20} />
                <h3 className="font-bold text-gray-800 print:text-black print:text-xs print:uppercase">
                  Identitas Pasien
                </h3>
              </div>
              <div className="print:text-xs space-y-2">
                <div className="grid grid-cols-3">
                  <span className="text-gray-500">No. Rekam Medik</span>
                  <span className="col-span-2 font-bold">
                    : {data.no_rekam_medik || "-"}
                  </span>
                </div>
                <div className="grid grid-cols-3">
                  <span className="text-gray-500">Nama</span>
                  <span className="col-span-2 font-bold">
                    : {data.nama_pasien}
                  </span>
                </div>
                <div className="grid grid-cols-3">
                  <span className="text-gray-500">NIK</span>
                  <span className="col-span-2">: {data.nik || "-"}</span>
                </div>
                <div className="grid grid-cols-3">
                  <span className="text-gray-500">Umur / JK</span>
                  <span className="col-span-2 font-medium">
                    :{" "}
                    {getDetailedAge(data.tgl_lahir, data.tgl_daftar) ||
                      `${data.umur || "-"} Tahun`}{" "}
                    / {data.jenis_kelamin === "L" ? "Laki-laki" : "Perempuan"}
                  </span>
                </div>
                <div className="grid grid-cols-3">
                  <span className="text-gray-500">Tgl Lahir</span>
                  <span className="col-span-2">
                    : {formatDate(data.tgl_lahir)}
                  </span>
                </div>
                <div className="grid grid-cols-3">
                  <span className="text-gray-500">Alamat</span>
                  <span className="col-span-2">: {data.alamat || "-"}</span>
                </div>
                <div className="grid grid-cols-3">
                  <span className="text-gray-500">Kontak</span>
                  <span className="col-span-2">: {data.no_kontak || "-"}</span>
                </div>
              </div>
            </div>

            <div className="space-y-4 print:space-y-2">
              <div className="flex items-center gap-2 pb-2 border-b border-gray-100 mb-4 print:border-black print:mb-2">
                <Activity className="text-cyan-600 print:hidden" size={20} />
                <h3 className="font-bold text-gray-800 print:text-black print:text-xs print:uppercase">
                  Info Sampel & Layanan
                </h3>
              </div>
              <div className="print:text-xs space-y-2">
                <div className="grid grid-cols-3">
                  <span className="text-gray-500">Asal Sampel</span>
                  <span className="col-span-2 font-medium">
                    : {data.asal_sampel || "Mandiri"}
                  </span>
                </div>
                <div className="grid grid-cols-3">
                  <span className="text-gray-500">Instansi</span>
                  <span className="col-span-2 font-medium">
                    : {data.pengirim_instansi || "-"}
                  </span>
                </div>

                <div className="grid grid-cols-3 items-center">
                  <span className="text-gray-500">Pembayaran</span>
                  <div className="col-span-2 flex items-center gap-1 text-xs">
                    :{" "}
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold ${
                        data.status_pembayaran === "sudah_bayar"
                          ? "bg-emerald-100 text-emerald-800"
                          : data.status_pembayaran === "belum_bayar"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-purple-100 text-purple-800"
                      }`}
                    >
                      {data.status_pembayaran === "sudah_bayar" && (
                        <CheckCircle2 size={12} />
                      )}
                      {data.status_pembayaran === "sudah_bayar"
                        ? "LUNAS"
                        : data.status_pembayaran === "belum_bayar"
                          ? "BELUM BAYAR"
                          : "GRATIS / SUBSIDI"}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-3">
                  <span className="text-gray-500">Waktu Daftar</span>
                  <span className="col-span-2">
                    : {formatDate(data.tgl_daftar)} -{" "}
                    {formatTime(data.waktu_daftar)} WIB
                  </span>
                </div>

                <div className="grid grid-cols-3">
                  <span className="text-gray-500">Catatan</span>
                  <span className="col-span-2 font-medium">
                    : {data.catatan_tambahan || "-"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* TABEL RINCIAN */}
          <div className="mt-8 print:mt-6 border-t border-gray-100 pt-6 print:border-black">
            <div className="flex items-center gap-2 mb-4 print:hidden">
              <CreditCard size={16} className="text-cyan-600" />
              <span className="font-bold text-gray-800">
                Rincian Pemeriksaan
              </span>
            </div>

            {/* --- PENAMBAHAN FONT-XS LANGSUNG SEBAGAI WRAPPER --- */}
            <div className="text-xs print:text-[11px]">{renderItemTable()}</div>
            {/* --------------------------------------------------- */}
          </div>

          {/* BAGIAN TTD (SIGNATURE) CETAK */}
          <div className="hidden print:flex mt-4 pt-4 justify-end text-center text-xs text-black break-inside-avoid items-end">
            <div className="flex flex-col items-center justify-center text-center w-64">
              <p>Aceh Besar, {formatDate(data.tgl_daftar)}</p>
              <p>Pengelola PNBP</p>
              <div className="py-2">
                {signatureMode === "qr" ? (
                  <QRCode
                    value={qrInvoiceData}
                    size={80}
                    level="M"
                    style={{ height: "auto", maxWidth: "100%", width: "100%" }}
                  />
                ) : (
                  <div className="h-14 w-full"></div>
                )}
              </div>
              {signatureMode === "qr" && (
                <span className="text-[9px] text-gray-400 mb-1 block">
                  Dokumen ini ditandatangani secara elektronik
                </span>
              )}
              <p className="font-bold underline">
                {currentUser?.fullname ||
                  currentUser?.username ||
                  "Admin Labkesmas"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
