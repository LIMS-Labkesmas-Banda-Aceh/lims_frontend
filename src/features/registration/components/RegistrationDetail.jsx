import React, { useState, useEffect } from "react";
import api from "../../../api/axios.js";
import { toast } from "react-toastify";
import { useAuth } from "../../../context/AuthContext";
import { getDetailedAge } from "../../../utils/ageHelper.js";

import {
  ArrowLeft,
  Printer,
  Save,
  AlertCircle,
  Settings2,
  X,
  Loader2,
} from "lucide-react";

import InvoicePrintTemplate from "./InvoicePrintTemplate";
import KeslingInvoicePrintTemplate from "./KeslingInvoicePrintTemplate";

export default function RegistrationDetail({ data, onBack }) {
  const {
    user: currentUser,
    hasRole,
    isReadOnly: isReadOnlyManager,
  } = useAuth();

  // --- STATE INVOICE UX & PEMBAYARAN ---
  const [isEditingNo, setIsEditingNo] = useState(false);
  const [invoiceNo, setInvoiceNo] = useState("");
  const [invoiceBaseSeq, setInvoiceBaseSeq] = useState("");
  const [lastInvoice, setLastInvoice] = useState("");
  const [isInvoiceSaved, setIsInvoiceSaved] = useState(false);
  const [loadingSave, setLoadingSave] = useState(false);
  const [signatureMode, setSignatureMode] = useState("qr");

  useEffect(() => {
    const fetchSignatureMode = async () => {
      try {
        const res = await api.get("/settings");
        if (res.data.success && res.data.data.signature_mode) {
          setSignatureMode(res.data.data.signature_mode);
        }
      } catch (error) {
        console.error("Gagal mengambil pengaturan signature", error);
      }
    };
    fetchSignatureMode();
  }, []);

  // Fetch riwayat invoice terakhir khusus untuk Kasir / Admin / Kepala Labkesmas
  useEffect(() => {
    const fetchLastInvoice = async () => {
      try {
        const res = await api.get("/registrations/last-invoice");
        if (res.data.success && res.data.data) {
          setLastInvoice(res.data.data);
        }
      } catch (error) {
        console.error("Gagal mengambil history invoice", error);
      }
    };

    if (hasRole("admin", "kasir", "kepala_labkesmas")) {
      fetchLastInvoice();
    }
  }, [currentUser, hasRole]);

  useEffect(() => {
    if (data) {
      // Jika sudah ada no_invoice ATAU status sudah_bayar / gratis, anggap tersimpan
      const isSaved =
        !!data.no_invoice ||
        data.status_pembayaran === "sudah_bayar" ||
        data.status_pembayaran === "gratis";
      setIsInvoiceSaved(isSaved);

      const year = new Date().getFullYear();

      if (data.no_invoice) {
        setInvoiceNo(data.no_invoice);
        const match = data.no_invoice.match(/^(\d+)/);
        setInvoiceBaseSeq(match ? match[1] : "");
      } else if (lastInvoice) {
        const match = lastInvoice.match(/^(\d+)/);
        if (match) {
          const nextSeq = String(parseInt(match[1], 10) + 1);
          setInvoiceBaseSeq(nextSeq);
          setInvoiceNo(`${nextSeq}/690798/PNBP/${year}`);
        } else {
          setInvoiceBaseSeq("1");
          setInvoiceNo(`1/690798/PNBP/${year}`);
        }
      } else {
        setInvoiceBaseSeq("1");
        setInvoiceNo(`1/690798/PNBP/${year}`);
      }
    }
  }, [data, lastInvoice]);

  if (!data) return null;

  // Deteksi apakah data merupakan registrasi Kesehatan Lingkungan
  const isKesling =
    Boolean(data.kesling_detail) ||
    ["PPC", "NON_PPC", "VEKTOR", "VEKTOR_BPP"].includes(data.asal_sampel);

  // SIMPAN INVOICE SEKALIGUS OTOMATIS TRIGER PELUNASAN (LUNAS)
  const handleSaveInvoice = async () => {
    if (isReadOnlyManager) return;
    setLoadingSave(true);
    try {
      const payload = {
        no_invoice: invoiceNo,
      };

      // Jika belum bayar (dan bukan gratis), otomatis ubah jadi sudah_bayar saat disimpan
      if (data.status_pembayaran === "belum_bayar") {
        payload.status_pembayaran = "sudah_bayar";
      }

      await api.put(`/registrations/${data.id}`, payload);

      toast.success(
        data.status_pembayaran === "belum_bayar"
          ? "Nomor Invoice disimpan & Pembayaran dikonfirmasi LUNAS!"
          : "Nomor Invoice sukses diperbarui",
      );

      setIsEditingNo(false);
      setIsInvoiceSaved(true);

      // Update state lokal
      data.no_invoice = invoiceNo;
      if (data.status_pembayaran === "belum_bayar") {
        data.status_pembayaran = "sudah_bayar";
        if (isKesling && data.status === "terdaftar") {
          data.status = "diterima_lab";
        }
      }
    } catch (error) {
      console.error("Gagal memperbarui nomor:", error);
      toast.error(error.response?.data?.message || "Gagal menyimpan nomor");
    } finally {
      setLoadingSave(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const formatRupiah = (num) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(num || 0);
  };

  const formatTime = (timeData) => {
    if (!timeData) return "00:00";
    if (typeof timeData === "string" && /^\d{2}:\d{2}/.test(timeData)) {
      return timeData.substring(0, 5);
    }
    const dateObj = new Date(timeData);
    if (!isNaN(dateObj.getTime())) {
      const h = String(dateObj.getHours()).padStart(2, "0");
      const m = String(dateObj.getMinutes()).padStart(2, "0");
      return `${h}:${m}`;
    }
    return "00:00";
  };

  const qrInvoiceData = JSON.stringify({
    type: "INVOICE_PNBP",
    reg: data.no_reg,
    inv: invoiceNo,
    pasien: data.nama_pasien,
    total: data.total_biaya,
    status_bayar:
      data.status_pembayaran === "sudah_bayar" ? "LUNAS" : "BELUM BAYAR",
    petugas: currentUser?.fullname || currentUser?.username || "Admin",
    date: new Date().toISOString(),
  });

  const renderItemTable = () => {
    const details = data.details || [];
    const isGratis = data.status_pembayaran === "gratis";

    const groupedDetails = details.reduce((acc, item) => {
      const key = item.nama_pemeriksaan;
      if (!acc[key]) {
        acc[key] = {
          nama: item.nama_pemeriksaan,
          harga: Number(item.harga_saat_ini),
          qty: 1,
        };
      } else {
        acc[key].qty += 1;
      }
      return acc;
    }, {});

    const items = Object.values(groupedDetails);
    const midIndex = Math.ceil(items.length / 2);
    const leftColumnItems = items.slice(0, midIndex);
    const rightColumnItems = items.slice(midIndex);

    const TableContent = ({ columnItems }) => (
      <table className="w-full text-xs border-collapse">
        <thead>
          <tr className="bg-gray-50 border-b border-gray-200">
            <th className="px-2 py-2 text-left font-bold text-gray-600">
              Pemeriksaan
            </th>
            <th className="px-2 py-2 text-center font-bold text-gray-600 w-8">
              Qty
            </th>
            <th className="px-2 py-2 text-right font-bold text-gray-600">
              Subtotal
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {columnItems.map((item, idx) => (
            <tr key={idx}>
              <td
                className="px-2 py-2 text-gray-700 font-medium truncate max-w-[120px]"
                title={item.nama}
              >
                {item.nama}
              </td>
              <td className="px-2 py-2 text-center text-cyan-700 font-bold">
                {item.qty}
              </td>
              <td className="px-2 py-2 text-right text-gray-700 font-mono">
                {formatRupiah(item.harga * item.qty)
                  .replace("Rp", "")
                  .trim()}
              </td>
            </tr>
          ))}
          {columnItems.length === 0 && (
            <tr>
              <td colSpan="3" className="py-2 text-center text-gray-300">
                -
              </td>
            </tr>
          )}
        </tbody>
      </table>
    );

    return (
      <div className="mt-2 border border-gray-200 rounded-xl overflow-hidden">
        <div className="grid grid-cols-2 divide-x divide-gray-200">
          <div className="col-span-1">
            <TableContent columnItems={leftColumnItems} />
          </div>
          <div className="col-span-1">
            <TableContent columnItems={rightColumnItems} />
          </div>
        </div>

        <div className="border-t border-gray-200">
          {isGratis ? (
            <div className="bg-green-50/50 px-4 py-2 flex justify-between items-center border-b border-gray-200">
              <span className="text-xs text-green-700 italic font-medium">
                Diskon / Subsidi Program:
              </span>
              <span className="text-xs text-green-700 font-bold font-mono">
                - {formatRupiah(data.total_biaya || 0)}
              </span>
            </div>
          ) : null}

          <div
            className={`${
              isGratis ? "bg-[#07b8a3]" : "bg-cyan-500"
            } text-white print:bg-gray-100 print:text-black px-4 py-3 flex justify-between items-center`}
          >
            <span className="font-medium text-xs uppercase tracking-wider">
              {isGratis
                ? "Total Yang Harus Dibayar"
                : "Total Biaya Pemeriksaan"}
            </span>
            <span className="font-black text-xs font-mono">
              {isGratis ? "Rp 0" : formatRupiah(data.total_biaya)}
            </span>
          </div>
        </div>
      </div>
    );
  };

  // Cek apakah invoice sudah aman tersimpan atau transaksi sudah lunas
  const isInvoiceValidAndSaved =
    isInvoiceSaved ||
    !!data.no_invoice ||
    data.status_pembayaran === "sudah_bayar" ||
    data.status_pembayaran === "gratis";

  return (
    <div className="space-y-6 animate-fade-in">
      {/* HEADER ACTIONS */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 print:hidden">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-gray-500 hover:text-gray-800 transition font-medium cursor-pointer"
        >
          <div className="p-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 shadow-sm">
            <ArrowLeft size={18} />
          </div>
          Kembali ke List
        </button>

        {/* Proteksi Role: Admin, Kasir, dan Kepala Labkesmas */}
        {hasRole("admin", "kasir", "kepala_labkesmas") && (
          <div className="flex flex-col md:flex-row gap-3 items-end md:items-center">
            {/* PANEL KONFIGURASI INVOICE */}
            <div
              className={`flex flex-col bg-white border ${
                isInvoiceValidAndSaved
                  ? "border-gray-200"
                  : "border-red-300 shadow-red-100 bg-red-50/20"
              } rounded-xl shadow-sm relative transition-all ${
                isEditingNo
                  ? "p-4 w-full md:w-[380px]"
                  : "px-4 h-[46px] justify-center min-w-[260px]"
              }`}
            >
              {!isInvoiceValidAndSaved && !isEditingNo && (
                <span className="absolute -top-2.5 -right-2 bg-red-500 text-white text-[9px] px-2 py-0.5 rounded-full font-bold shadow-sm flex items-center gap-1 animate-pulse z-10">
                  <AlertCircle size={10} /> WAJIB DISIMPAN
                </span>
              )}

              {isEditingNo && !isReadOnlyManager ? (
                <div className="flex flex-col gap-3 animate-fade-in">
                  <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                    <span className="text-sm font-bold text-gray-800 flex items-center gap-2">
                      <Settings2 size={16} className="text-cyan-600" />{" "}
                      Konfigurasi Invoice
                    </span>
                    <button
                      onClick={() => setIsEditingNo(false)}
                      className="text-gray-400 hover:text-gray-600 p-1 rounded-md transition hover:bg-gray-100 cursor-pointer"
                    >
                      <X size={16} />
                    </button>
                  </div>

                  <div className="bg-yellow-50/80 border border-yellow-200 rounded-lg p-2.5 shadow-sm">
                    <p className="text-[10px] text-yellow-700 font-bold uppercase mb-0.5">
                      Riwayat Terakhir Database:
                    </p>
                    <p className="text-xs font-mono font-bold text-black">
                      {lastInvoice || "Belum ada invoice di tahun ini"}
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-3 items-start">
                    <div className="col-span-1 flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold text-gray-500 uppercase">
                        Start Urutan
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        className="w-full px-2 py-2 rounded-lg border border-gray-300 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-200 outline-none text-sm font-bold text-center"
                        value={invoiceBaseSeq}
                        onChange={(e) => {
                          const val = e.target.value.replace(/\D/g, "");
                          setInvoiceBaseSeq(val);
                          const year = new Date().getFullYear();
                          setInvoiceNo(
                            val
                              ? `${val}/690798/PNBP/${year}`
                              : `/690798/PNBP/${year}`,
                          );
                        }}
                        placeholder="1"
                      />
                    </div>

                    <div className="col-span-2 flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold text-gray-500 uppercase">
                        Preview / Edit Manual
                      </label>
                      <input
                        type="text"
                        className="w-full px-2 py-2 rounded-lg border border-gray-300 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-200 outline-none text-sm font-bold font-mono text-cyan-800"
                        value={invoiceNo}
                        onChange={(e) => {
                          setInvoiceNo(e.target.value);
                          const match = e.target.value.match(/^(\d+)/);
                          setInvoiceBaseSeq(match ? match[1] : "");
                        }}
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-2 border-t border-gray-100 mt-1">
                    <button
                      onClick={() => setIsEditingNo(false)}
                      className="text-xs px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition font-bold border border-gray-200 cursor-pointer"
                    >
                      Batal
                    </button>
                    <button
                      onClick={handleSaveInvoice}
                      disabled={loadingSave}
                      className="text-xs px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition flex items-center gap-1.5 font-bold shadow-sm cursor-pointer"
                    >
                      {loadingSave ? (
                        <Loader2 size={14} className="animate-spin" />
                      ) : (
                        <Save size={14} />
                      )}{" "}
                      Simpan Invoice
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between w-full">
                  <div className="flex items-center">
                    <span className="text-xs font-bold text-gray-400 mr-2 uppercase">
                      No Invoice:
                    </span>
                    <span
                      className={`text-sm font-bold font-mono ${
                        isInvoiceValidAndSaved
                          ? "text-gray-800"
                          : "text-red-600"
                      }`}
                    >
                      {invoiceNo || "-"}
                    </span>
                  </div>
                  {!isReadOnlyManager && (
                    <button
                      onClick={() => setIsEditingNo(true)}
                      className="text-cyan-600 p-1.5 ml-3 hover:bg-cyan-50 rounded-lg transition cursor-pointer"
                      title="Konfigurasi Invoice"
                    >
                      <Settings2 size={16} />
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* TOMBOL PRINT */}
            <button
              onClick={() => {
                if (!isInvoiceValidAndSaved && !isReadOnlyManager) {
                  toast.error(
                    "Simpan Nomor Invoice terlebih dahulu sebelum mencetak.",
                  );
                  setIsEditingNo(true);
                  return;
                }
                globalThis.print();
              }}
              className="flex items-center justify-center gap-2 px-4 h-[46px] rounded-xl transition shadow-lg shrink-0 bg-gray-800 text-white hover:bg-gray-700 hover:-translate-y-0.5 cursor-pointer"
            >
              <Printer size={18} /> Cetak Bukti
            </button>
          </div>
        )}
      </div>

      {/* RENDER KOMPONEN TEMPLATE CETAK */}
      {isKesling ? (
        <KeslingInvoicePrintTemplate
          data={data}
          invoiceNo={invoiceNo}
          currentUser={currentUser}
          signatureMode={signatureMode}
          qrInvoiceData={qrInvoiceData}
          formatDate={formatDate}
          formatTime={formatTime}
          formatRupiah={formatRupiah}
          renderItemTable={renderItemTable}
        />
      ) : (
        <InvoicePrintTemplate
          data={data}
          invoiceNo={invoiceNo}
          currentUser={currentUser}
          signatureMode={signatureMode}
          qrInvoiceData={qrInvoiceData}
          formatDate={formatDate}
          formatTime={formatTime}
          formatRupiah={formatRupiah}
          renderItemTable={renderItemTable}
        />
      )}
    </div>
  );
}
