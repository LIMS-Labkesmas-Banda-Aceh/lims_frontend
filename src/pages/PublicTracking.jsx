import React, { useState, useCallback } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  FileText,
  CheckCircle,
  Clock,
  FlaskConical,
  Download,
  Syringe,
  Hash,
  IdCard,
  User,
  AlertCircle,
  Loader2,
  ArrowLeft,
} from "lucide-react";
import { Link } from "react-router-dom";
import LHUPrintTemplate from "../components/LHUPrintTemplate";

// Komponen Shadcn UI
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
// Import fungsi toast dengan metode .add() langsung dari toast.jsx
import { toast } from "@/components/ui/toast";

// --- ANIMATION VARIANTS ---
const containerVar = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: "easeOut", staggerChildren: 0.15 },
  },
};

const itemVar = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0 },
};

// --- SUB-COMPONENT: TRACKING STEPS ---
const TrackingSteps = ({ activeIndex, asalSampel }) => {
  const isRujukan = asalSampel === "Rujukan";

  const stepsConfig = [
    {
      id: 0,
      title: "Terdaftar",
      desc: "Administrasi Terverifikasi",
      icon: FileText,
    },
    {
      id: 1,
      title: isRujukan ? "Penyerahan" : "Sampling",
      desc: isRujukan ? "Sampel Diserahkan" : "Pengambilan Sampel",
      icon: isRujukan ? CheckCircle : Syringe,
    },
    { id: 2, title: "Antrian Lab", desc: "Sampel Diterima Lab", icon: Clock },
    {
      id: 3,
      title: "Analisis",
      desc: "Sedang Diuji Analis",
      icon: FlaskConical,
    },
    {
      id: 4,
      title: "Selesai",
      desc: "Validasi Dokter Selesai",
      icon: CheckCircle,
    },
  ];

  return (
    <div className="p-6 md:p-10 space-y-2">
      <div className="relative">
        {stepsConfig.map((step, index) => {
          const isCompleted = index < activeIndex;
          const isCurrent = index === activeIndex;
          const isLast = index === stepsConfig.length - 1;

          return (
            <motion.div
              key={step.id}
              variants={itemVar}
              className="relative pb-10 md:pb-12 last:pb-0 flex items-start gap-6 md:gap-8"
            >
              {!isLast && (
                <div className="absolute top-10 md:top-12 left-[1.15rem] md:left-6 w-[2px] h-[calc(100%-1rem)] bg-slate-100 -translate-x-1/2">
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: isCompleted ? "100%" : "0%" }}
                    className="bg-[#07b8a3] w-full rounded-full"
                    transition={{ duration: 0.8 }}
                  />
                </div>
              )}

              <div className="relative z-10 shrink-0">
                <motion.div
                  initial={false}
                  animate={{
                    scale: isCurrent ? 1.1 : 1,
                    backgroundColor:
                      isCompleted || (isLast && isCurrent)
                        ? "#07b8a3"
                        : isCurrent
                          ? "#07b8a3"
                          : "#f8fafc",
                    color: isCurrent || isCompleted ? "#ffffff" : "#cbd5e1",
                    borderColor:
                      isCurrent || isCompleted ? "#07b8a3" : "#e2e8f0",
                  }}
                  className="w-10 h-10 md:w-12 md:h-12 rounded-full flex items-center justify-center border-2 transition-all duration-500 shadow-sm bg-white"
                >
                  <step.icon
                    size={20}
                    strokeWidth={isCurrent || isCompleted ? 2.5 : 2}
                    className="md:w-[22px] md:h-[22px]"
                  />
                </motion.div>

                {isCurrent && !isLast && (
                  <span className="absolute inset-0 rounded-full bg-[#07b8a3] animate-ping opacity-20 -z-10" />
                )}
              </div>

              <div className="flex flex-col pt-1 md:pt-2">
                <h4
                  className={`text-sm md:text-base font-bold tracking-tight transition-colors duration-500 ${isCurrent ? "text-[#07b8a3]" : isCompleted ? "text-slate-800" : "text-slate-400"}`}
                >
                  {step.title}
                </h4>
                <p className="text-xs md:text-sm text-slate-500 font-medium mt-1">
                  {step.desc}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default function PublicTracking() {
  const [form, setForm] = useState({ no_reg: "", nik: "" });
  const [loading, setLoading] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [result, setResult] = useState(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [allowDownload, setAllowDownload] = useState(true);

  const getActiveIndex = useCallback((status) => {
    if (!status) return 0;
    const s = status.toLowerCase();
    const map = {
      terdaftar: 0,
      proses_sampling: 1,
      diterima_lab: 2,
      proses_lab: 3,
      selesai_uji: 3,
      selesai: 4,
    };
    return map[s] ?? 0;
  }, []);

  const handleSearch = async (e) => {
    e.preventDefault();
    setResult(null);
    setLoading(true);
    setHasSearched(true);

    try {
      const API_URL = import.meta.env.VITE_API_BASE_URL || "";
      const res = await axios.post(`${API_URL}/public/track`, form);

      if (res.data?.success && res.data?.data) {
        setResult(res.data.data);
        setAllowDownload(res.data.settings?.allow_public_download ?? true);
        toast.add({
          type: "success",
          title: "Berhasil",
          description: "Data ditemukan!",
        });
      }
    } catch (error) {
      // Menangkap pesan error spesifik dari backend (publicController.js)
      const errorMessage =
        error.response?.data?.message || "Terjadi kesalahan server";

      toast.add({
        type: "error",
        title: "Pencarian Gagal",
        description: errorMessage,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadLHU = async () => {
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
        link.download = `LHU_CUSTOM_${result?.no_reg}.pdf`;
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
      }, 800);
    }
  };

  return (
    <>
      <div className="min-h-screen bg-[#f8fafc] flex flex-col items-center py-10 md:py-16 px-4 relative overflow-hidden print:hidden">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[#07b8a3]/5 rounded-full blur-[120px] -z-10 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-blue-500/5 rounded-full blur-[100px] -z-10 pointer-events-none" />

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
          className="w-full max-w-lg bg-white rounded-3xl shadow-xl shadow-slate-200/50 p-6 md:p-10 border border-slate-100 z-10 mt-6 md:mt-0"
        >
          <div className="text-center mb-10">
            <motion.img
              whileHover={{ scale: 1.05 }}
              src="/logo.svg"
              className="h-12 md:h-14 mx-auto mb-6"
              alt="Logo Labkesmas"
            />
            <h2 className="text-2xl md:text-3xl font-bold text-slate-800 tracking-tight">
              Lacak <span className="text-[#07b8a3]">Status LHU</span>
            </h2>
            <p className="text-slate-500 text-xs md:text-sm mt-3">
              Masukkan Nomor Registrasi dan NIK Anda untuk memantau proses
              laboratorium secara real-time.
            </p>
          </div>

          <form onSubmit={handleSearch} className="space-y-6 md:space-y-8">
            <div className="space-y-3">
              <label className="text-sm font-semibold text-slate-700 ml-1">
                Nomor Registrasi
              </label>
              <div className="relative group">
                <Hash
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#07b8a3] transition-colors"
                  size={20}
                />
                <Input
                  type="text"
                  required
                  placeholder="Contoh: REG-2026..."
                  className="pl-11 h-12 md:h-14 bg-slate-50 hover:bg-white focus:bg-white border-slate-200 rounded-2xl focus-visible:ring-[#07b8a3] focus-visible:border-[#07b8a3] text-sm md:text-base transition-colors"
                  value={form.no_reg}
                  onChange={(e) =>
                    setForm({ ...form, no_reg: e.target.value.toUpperCase() })
                  }
                />
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-sm font-semibold text-slate-700 ml-1">
                Nomor Induk Kependudukan (NIK)
              </label>
              <div className="relative group">
                <IdCard
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#07b8a3] transition-colors"
                  size={20}
                />
                <Input
                  type="text"
                  required
                  maxLength={16}
                  placeholder="Masukkan 16 Digit NIK"
                  className="pl-11 h-12 md:h-14 bg-slate-50 hover:bg-white focus:bg-white border-slate-200 rounded-2xl focus-visible:ring-[#07b8a3] focus-visible:border-[#07b8a3] text-sm md:text-base tracking-widest transition-colors"
                  value={form.nik}
                  onChange={(e) =>
                    setForm({ ...form, nik: e.target.value.replace(/\D/g, "") })
                  }
                />
              </div>
            </div>

            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="pt-2"
            >
              <Button
                type="submit"
                disabled={loading}
                className="w-full h-12 md:h-14 bg-[#07b8a3] hover:bg-[#058172] text-white rounded-2xl font-bold text-base md:text-lg shadow-lg shadow-[#07b8a3]/20 transition-all flex items-center justify-center gap-2"
              >
                {loading ? (
                  <Loader2 className="animate-spin" size={22} />
                ) : (
                  <>
                    <Search size={20} /> Cek Status
                  </>
                )}
              </Button>
            </motion.div>
          </form>
        </motion.div>

        {/* RESULT / ALERT SECTION */}
        <div className="w-full max-w-lg mt-8 z-10 flex flex-col gap-4">
          <AnimatePresence mode="wait">
            {result ? (
              <motion.div
                key="result"
                initial="hidden"
                animate="visible"
                exit={{ opacity: 0, scale: 0.95 }}
                variants={containerVar}
                className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden"
              >
                <div className="p-6 md:p-8 bg-slate-50 border-b border-slate-100 flex items-center gap-4 md:gap-6">
                  <div className="w-12 h-12 md:w-16 md:h-16 rounded-full bg-[#07b8a3]/10 flex items-center justify-center text-[#07b8a3] shrink-0">
                    <User size={28} className="md:w-8 md:h-8" />
                  </div>
                  <div className="flex-1 overflow-hidden">
                    <p className="text-[10px] md:text-xs font-bold text-[#07b8a3] uppercase tracking-wider mb-0.5">
                      Informasi Pasien
                    </p>
                    <h3 className="text-xl md:text-2xl font-bold text-slate-800 leading-tight truncate">
                      {result.nama_pasien}
                    </h3>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <Badge
                        variant="secondary"
                        className="bg-white border border-slate-200 text-slate-600 text-[10px] md:text-xs px-2 py-0.5 uppercase tracking-wide"
                      >
                        {result.no_reg}
                      </Badge>
                      <Badge
                        variant="secondary"
                        className="bg-white border border-slate-200 text-slate-500 font-medium text-[10px] md:text-xs px-2 py-0.5"
                      >
                        {result.asal_sampel}
                      </Badge>
                    </div>
                  </div>
                </div>

                <div className="px-6 md:px-10 pt-6 pb-2">
                  <p className="text-xs md:text-sm font-semibold text-slate-700 mb-3">
                    Parameter Uji:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {result.pemeriksaan?.map((item, i) => (
                      <motion.div variants={itemVar} key={i}>
                        <Badge
                          variant="outline"
                          className="px-3 py-1 bg-[#07b8a3]/5 border-[#07b8a3]/30 text-[#07b8a3] font-semibold text-[10px] md:text-xs rounded-lg"
                        >
                          {typeof item === "string"
                            ? item
                            : item?.nama_pemeriksaan}
                        </Badge>
                      </motion.div>
                    ))}
                  </div>
                </div>

                <TrackingSteps
                  activeIndex={getActiveIndex(result.status)}
                  asalSampel={result.asal_sampel}
                />

                <AnimatePresence>
                  {result.status === "selesai" && (
                    <motion.div
                      key="download-btn"
                      initial={{ y: 20, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      className="p-6 md:p-8 bg-slate-50 border-t border-slate-100"
                    >
                      {allowDownload ? (
                        <Button
                          onClick={handleDownloadLHU}
                          disabled={isDownloading}
                          className="w-full h-12 md:h-14 bg-[#07b8a3] hover:bg-[#058172] text-white rounded-2xl font-bold text-sm md:text-base shadow-lg shadow-[#07b8a3]/20 transition-all hover:-translate-y-1"
                        >
                          {isDownloading ? (
                            <>
                              <Loader2 className="animate-spin mr-2 h-5 w-5" />
                              Mempersiapkan Dokumen...
                            </>
                          ) : (
                            <>
                              <Download size={20} className="mr-3" /> Unduh
                              Dokumen Hasil (LHU)
                            </>
                          )}
                        </Button>
                      ) : (
                        <Alert className="bg-amber-50 border-amber-200 text-amber-900">
                          <AlertCircle className="h-4 w-4 text-amber-600" />
                          <AlertTitle>Unduhan Dinonaktifkan</AlertTitle>
                          <AlertDescription>
                            Mohon maaf, fitur unduhan mandiri saat ini sedang
                            dinonaktifkan. Silakan hubungi pihak laboratorium.
                          </AlertDescription>
                        </Alert>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ) : hasSearched && !loading ? (
              <motion.div
                key="error"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="w-full"
              >
                <Alert variant="destructive" className="bg-white">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Pencarian Gagal</AlertTitle>
                  <AlertDescription>
                    {/* Pesan ini menangkap statik jika blok CATCH gagal melempar toast, tapi utamanya toast.add() di atas sudah mewakili */}
                    Data tidak ditemukan. Pastikan No. Registrasi dan NIK benar.
                  </AlertDescription>
                </Alert>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </div>

      {result && result.status === "selesai" && (
        <div
          id="print-section"
          className="hidden print:block absolute top-0 left-0 w-full min-h-screen bg-white z-[9999]"
        >
          <LHUPrintTemplate data={result} />
        </div>
      )}
    </>
  );
}
