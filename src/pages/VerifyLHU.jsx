import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";
import { motion } from "framer-motion";
import {
  CheckCircle2,
  XCircle,
  Download,
  Loader2,
  ArrowLeft,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";
import LHUPrintTemplate from "@/components/LHU/LHUPrintTemplate";

// Komponen Shadcn UI
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { toast } from "@/components/ui/toast";

const formatDateIndo = (dateStr) => {
  if (!dateStr) return "-";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return "-";
  return d.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
};

export default function VerifyLHU() {
  const { no_reg, token } = useParams();
  const [loading, setLoading] = useState(true);
  const [isDownloading, setIsDownloading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [allowDownload, setAllowDownload] = useState(true);

  useEffect(() => {
    const verifyDocument = async () => {
      try {
        const API_URL = import.meta.env.VITE_API_BASE_URL || "";
        const res = await axios.get(
          `${API_URL}/public/verifikasi/${encodeURIComponent(no_reg)}/${token}`,
        );

        if (res.data?.success && res.data?.data) {
          setResult(res.data.data);
          setAllowDownload(res.data.settings?.allow_public_download ?? true);
        } else {
          setError(
            res.data?.message || "Dokumen tidak valid atau tidak ditemukan.",
          );
        }
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Dokumen tidak valid atau tautan verifikasi telah rusak.",
        );
      } finally {
        setLoading(false);
      }
    };

    if (no_reg && token) {
      verifyDocument();
    } else {
      setError("Parameter verifikasi tidak lengkap.");
      setLoading(false);
    }
  }, [no_reg, token]);

  const handleDownloadLHU = async () => {
    if (!result) return;
    setIsDownloading(true);

    if (result.link_hasil && result.link_hasil.includes("custom_lhu_")) {
      try {
        const match = result.link_hasil.match(
          /(custom_lhu_[a-zA-Z0-9-]+\.[a-zA-Z0-9]+)/i,
        );
        if (!match || !match[0]) throw new Error("Format file tidak valid");

        const fileName = match[0];
        const apiBase =
          import.meta.env.VITE_API_BASE_URL || "http://localhost:3000/api";
        const downloadUrl = `${apiBase}/public/download/${fileName}`;

        const response = await axios.get(downloadUrl, { responseType: "blob" });
        const blob = new Blob([response.data], { type: "application/pdf" });
        const objectUrl = window.URL.createObjectURL(blob);

        const link = document.createElement("a");
        link.href = objectUrl;
        link.download = `LHU_CUSTOM_${result.no_reg}.pdf`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(objectUrl);

        toast.add({
          type: "success",
          title: "Unduhan Berhasil",
          description: "Dokumen LHU berhasil diunduh.",
        });
      } catch (e) {
        console.error("Download Error:", e);
        toast.add({
          type: "error",
          title: "Unduhan Gagal",
          description:
            "Gagal mengunduh file, pastikan koneksi internet stabil.",
        });
      } finally {
        setIsDownloading(false);
      }
    } else {
      setTimeout(() => {
        setIsDownloading(false);
        window.print();
      }, 600);
    }
  };

  return (
    <>
      <div className="min-h-screen bg-[#f8fafc] flex flex-col items-center justify-center py-10 px-4 relative overflow-hidden print:hidden">
        {/* Background Blur seperti PublicTracking */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[#07b8a3]/5 rounded-full blur-[120px] -z-10 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-blue-500/5 rounded-full blur-[100px] -z-10 pointer-events-none" />

        {/* Tombol Beranda */}
        <motion.div
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className="absolute top-6 left-4 md:left-6 z-10"
        >
          <Link
            to="/"
            className="flex items-center gap-2 md:gap-3 text-slate-500 hover:text-[#07b8a3] font-medium transition-colors"
          >
            <Button
              variant="outline"
              size="icon"
              className="h-9 w-9 md:h-10 md:w-10 bg-white/50 backdrop-blur-sm shadow-sm border-slate-200 rounded-full hover:bg-white hover:text-[#07b8a3]"
            >
              <ArrowLeft size={18} />
            </Button>
            <span className="text-sm md:text-base">Beranda</span>
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-lg z-10"
        >
          {loading ? (
            <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 p-10 flex flex-col items-center justify-center gap-4">
              <Loader2 className="animate-spin text-[#07b8a3]" size={40} />
              <p className="text-sm text-slate-500 font-medium">
                Memverifikasi keaslian dokumen...
              </p>
            </div>
          ) : result ? (
            <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 border border-[#07b8a3]/30 overflow-hidden">
              {/* Header Hijau/Teal */}
              <div className="bg-[#07b8a3] px-6 py-5 flex items-center gap-3 text-white">
                <CheckCircle2 size={26} className="shrink-0" />
                <div>
                  <h2 className="font-bold text-base md:text-lg leading-tight">
                    Verifikasi Hasil Pemeriksaan SAH
                  </h2>
                </div>
              </div>

              <div className="p-6 md:p-8 space-y-6">
                <p className="text-sm md:text-base font-semibold text-[#07b8a3]">
                  Dokumen hasil pemeriksaan ini valid dan telah ditandatangani
                  secara elektronik.
                </p>

                {/* Tabel Info Ringkas */}
                <div className="border border-slate-200 rounded-2xl overflow-hidden text-sm">
                  <div className="grid grid-cols-2 border-b border-slate-200">
                    <div className="bg-slate-50 px-4 py-3 font-semibold text-slate-700">
                      Nomor Laboratorium
                    </div>
                    <div className="px-4 py-3 text-slate-800 font-medium">
                      {result.no_reg}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 border-b border-slate-200">
                    <div className="bg-slate-50 px-4 py-3 font-semibold text-slate-700">
                      Tanggal Pemeriksaan
                    </div>
                    <div className="px-4 py-3 text-slate-800">
                      {formatDateIndo(result.validated_at || result.tgl_daftar)}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 border-b border-slate-200">
                    <div className="bg-slate-50 px-4 py-3 font-semibold text-slate-700">
                      Divalidasi oleh
                    </div>
                    <div className="px-4 py-3 text-slate-800">
                      {result.validator || "-"}
                    </div>
                  </div>
                  <div className="grid grid-cols-2">
                    <div className="bg-slate-50 px-4 py-3 font-semibold text-slate-700 flex items-center">
                      Status
                    </div>
                    <div className="px-4 py-3">
                      <Badge className="bg-[#07b8a3] hover:bg-[#07b8a3] text-white font-bold uppercase px-3 py-0.5 rounded-full">
                        {result.status === "selesai"
                          ? "SELESAI"
                          : result.status}
                      </Badge>
                    </div>
                  </div>
                </div>

                {/* Tombol Download Hasil (LHU) */}
                {result.status === "selesai" && (
                  <div>
                    {allowDownload ? (
                      <Button
                        onClick={handleDownloadLHU}
                        disabled={isDownloading}
                        className="w-full h-12 md:h-14 bg-[#07b8a3] hover:bg-hover text-white rounded-2xl font-bold text-sm md:text-base shadow-lg shadow-[#07b8a3]/20 transition-all hover:-translate-y-0.5"
                      >
                        {isDownloading ? (
                          <>
                            <Loader2 className="animate-spin mr-2 h-5 w-5" />
                            Mempersiapkan Dokumen...
                          </>
                        ) : (
                          <>
                            <Download size={20} className="mr-2" /> Unduh
                            Dokumen Hasil (LHU)
                          </>
                        )}
                      </Button>
                    ) : (
                      <Alert className="bg-amber-50 border-amber-200 text-amber-900 rounded-2xl">
                        <AlertCircle className="h-4 w-4 text-amber-600" />
                        <AlertTitle>Unduhan Dinonaktifkan</AlertTitle>
                        <AlertDescription>
                          Fitur unduhan mandiri saat ini dinonaktifkan. Silakan
                          hubungi pihak laboratorium.
                        </AlertDescription>
                      </Alert>
                    )}
                  </div>
                )}

                {/* Disclaimer */}
                <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 text-xs text-slate-500 leading-relaxed flex items-start gap-3">
                  <ShieldCheck
                    size={18}
                    className="text-[#07b8a3] shrink-0 mt-0.5"
                  />
                  <div>
                    <p>
                      Informasi ini ditampilkan melalui QR Code resmi. Jika
                      terdapat perbedaan dengan dokumen cetak, silakan hubungi
                      laboratorium.
                    </p>
                    <p className="font-bold text-slate-700 mt-1.5">
                      LIMS BLKM Banda Aceh
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 border border-red-200 overflow-hidden">
              <div className="bg-red-600 px-6 py-5 flex items-center gap-3 text-white">
                <XCircle size={26} className="shrink-0" />
                <h2 className="font-bold text-base md:text-lg">
                  Verifikasi Gagal
                </h2>
              </div>
              <div className="p-6 md:p-8 space-y-4">
                <p className="text-sm text-slate-600">{error}</p>
                <Button
                  asChild
                  variant="outline"
                  className="w-full rounded-2xl"
                >
                  <Link to="/">Kembali ke Beranda</Link>
                </Button>
              </div>
            </div>
          )}
        </motion.div>
      </div>

      {/* Area Print untuk Cetak LHU */}
      {result && result.status === "selesai" && (
        <div
          id="print-section"
          className="hidden print:block absolute top-0 left-0 w-full min-h-screen bg-white z-9999"
        >
          <LHUPrintTemplate data={result} />
        </div>
      )}
    </>
  );
}
