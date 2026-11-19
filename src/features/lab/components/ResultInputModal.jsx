import React, { useState, useEffect } from "react";
import { toast } from "@/components/ui/toast";
import {
  X,
  Save,
  TestTube2,
  Loader2,
  AlertCircle,
  Layers,
  Droplets,
} from "lucide-react";
import TestResultRow from "./TestResultRow";
import {
  getModalTestsAndRegistration,
  saveSpesimenAndKondisi,
  saveAllTestResultsSequential,
} from "../service/labService";

// --- Shadcn Components ---
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

// Helper Toast Adapter
const showToast = (type, title, description) => {
  if (typeof toast.add === "function") {
    toast.add({
      type,
      title,
      description,
    });
  } else {
    toast({
      variant: type === "error" ? "destructive" : "default",
      title,
      description,
    });
  }
};

export default function ResultInputModal({
  registrationId,
  noSampel,
  initialSpesimen,
  initialKondisiSampel,
  onClose,
}) {
  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [jenisSpesimen, setJenisSpesimen] = useState(initialSpesimen || "");
  const [kondisiSampel, setKondisiSampel] = useState(
    initialKondisiSampel || "",
  );
  // State untuk menyimpan Jenis Kelamin Pasien ("L" / "P")
  const [jenisKelamin, setJenisKelamin] = useState("");

  // State kontrol terbuka/tutupnya AlertDialog
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  // State pencatat error per-field untuk efek border merah
  const [errors, setErrors] = useState({
    jenisSpesimen: false,
    kondisiSampel: false,
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const { tests: testData, registration } =
          await getModalTestsAndRegistration(registrationId);

        setTests(testData);

        if (registration) {
          if (registration.jenis_spesimen)
            setJenisSpesimen(registration.jenis_spesimen);
          if (registration.kondisi_sampel)
            setKondisiSampel(registration.kondisi_sampel);
          if (registration.jenis_kelamin)
            setJenisKelamin(registration.jenis_kelamin);
        }
      } catch (e) {
        console.error("Error fetching modal data:", e);
        showToast("error", "Gagal", "Gagal memuat detail data pemeriksaan");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [registrationId]);

  const handleInputChange = (testId, value) => {
    const strValue = typeof value === "string" ? value : String(value);
    setTests((prev) =>
      prev.map((t) => (t.id === testId ? { ...t, nilai: strValue } : t)),
    );
  };

  const validateInputs = () => {
    const newErrors = {
      jenisSpesimen: !jenisSpesimen || !jenisSpesimen.trim(),
      kondisiSampel: !kondisiSampel || !kondisiSampel.trim(),
    };

    setErrors(newErrors);

    if (newErrors.jenisSpesimen && newErrors.kondisiSampel) {
      showToast(
        "info",
        "Peringatan",
        "Jenis Spesimen & Kondisi Sampel wajib diisi!",
      );
      return false;
    }

    if (newErrors.jenisSpesimen) {
      showToast("info", "Peringatan", "Jenis Spesimen / Sampel wajib diisi!");
      return false;
    }

    if (newErrors.kondisiSampel) {
      showToast("info", "Peringatan", "Kondisi Sampel wajib diisi!");
      return false;
    }

    return true;
  };

  const handleSaveAll = async () => {
    try {
      setSaving(true);

      // Simpan Spesimen & Kondisi Sampel
      await saveSpesimenAndKondisi(registrationId, {
        jenis_spesimen: jenisSpesimen.trim(),
        kondisi_sampel: kondisiSampel.trim(),
      });

      // Simpan Seluruh Hasil Tes secara berurutan
      await saveAllTestResultsSequential(tests);

      showToast(
        "success",
        "Berhasil",
        "Semua hasil berhasil disimpan & disinkronisasi!",
      );
      onClose(true);
    } catch (e) {
      console.error("Error batch saving:", e);
      showToast(
        "error",
        "Gagal Simpan",
        "Gagal menyimpan beberapa data. Silakan coba lagi.",
      );
    } finally {
      setSaving(false);
    }
  };

  const groupedTests = tests.reduce((acc, test) => {
    const groupName = test.pemeriksaan_name || "Pemeriksaan Lainnya / Tunggal";
    if (!acc[groupName]) acc[groupName] = [];
    acc[groupName].push(test);
    return acc;
  }, {});

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in">
      <div className="bg-white rounded-2xl w-full max-w-5xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* HEADER */}
        <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-cyan-50">
          <h3 className="font-bold text-lg text-cyan-800 flex items-center gap-2">
            <TestTube2 size={20} /> Input Hasil Lab: {noSampel}
          </h3>
          <button
            onClick={() => onClose(false)}
            disabled={saving}
            className="p-1 hover:bg-gray-100 rounded transition-colors"
          >
            <X size={20} className="text-gray-500" />
          </button>
        </div>

        {/* INPUT SPESIMEN & KONDISI SAMPEL */}
        <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50 grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
          <div>
            <label className="block text-[11px] uppercase font-bold text-gray-500 mb-1.5 flex items-center gap-1">
              <Droplets size={12} className="text-cyan-600" /> Jenis Spesimen /
              Sampel <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={jenisSpesimen}
              onChange={(e) => {
                setJenisSpesimen(e.target.value);
                if (errors.jenisSpesimen) {
                  setErrors((prev) => ({ ...prev, jenisSpesimen: false }));
                }
              }}
              placeholder="Contoh: Darah EDTA, Serum, Swab..."
              className={`w-full border rounded-xl px-3 py-2 text-sm outline-none transition-all font-semibold bg-white shadow-sm ${
                errors.jenisSpesimen
                  ? "border-red-500 ring-2 ring-red-200 text-red-900 placeholder-red-300 animate-shake"
                  : "border-gray-300 focus:ring-2 focus:ring-cyan-500 text-gray-700"
              }`}
              disabled={saving}
            />
            {errors.jenisSpesimen && (
              <p className="text-[11px] text-red-500 font-bold mt-1">
                * Wajib diisi
              </p>
            )}
          </div>

          <div>
            <label className="block text-[11px] uppercase font-bold text-gray-500 mb-1.5 flex items-center gap-1">
              <AlertCircle size={12} className="text-cyan-600" /> Kondisi Sampel{" "}
              <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={kondisiSampel}
              onChange={(e) => {
                setKondisiSampel(e.target.value);
                if (errors.kondisiSampel) {
                  setErrors((prev) => ({ ...prev, kondisiSampel: false }));
                }
              }}
              placeholder="Contoh: Baik ..."
              className={`w-full border rounded-xl px-3 py-2 text-sm outline-none transition-all font-semibold bg-white shadow-sm ${
                errors.kondisiSampel
                  ? "border-red-500 ring-2 ring-red-200 text-red-900 placeholder-red-300 animate-shake"
                  : "border-gray-300 focus:ring-2 focus:ring-cyan-500 text-gray-700"
              }`}
              disabled={saving}
            />
            {errors.kondisiSampel && (
              <p className="text-[11px] text-red-500 font-bold mt-1">
                * Wajib diisi
              </p>
            )}
          </div>
        </div>

        {/* TABLE CONTENT */}
        <div className="p-0 overflow-y-auto flex-1 custom-scrollbar">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-12">
              <Loader2 className="animate-spin text-cyan-600 mb-4" size={32} />
              <p className="text-gray-500">Memuat data tes...</p>
            </div>
          ) : tests.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              Tidak ada data tes ditemukan
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-white z-10 shadow-sm">
                <tr className="text-left text-gray-500 border-b-2 border-cyan-100">
                  <th className="pb-3 pt-4 pl-6 font-bold">Parameter Uji</th>
                  <th className="pb-3 pt-4 text-center font-bold">Metode</th>
                  <th className="pb-3 pt-4 font-bold">Nilai Rujukan</th>
                  <th className="pb-3 pt-4 w-64 text-center font-bold">
                    Hasil Uji
                  </th>
                  <th className="pb-3 pt-4 text-center w-24 font-bold">
                    Satuan
                  </th>
                  <th className="pb-3 pt-4 text-center font-bold pr-6">
                    Status
                  </th>
                </tr>
              </thead>

              {Object.entries(groupedTests).map(([groupName, groupItems]) => (
                <tbody
                  key={groupName}
                  className="divide-y divide-gray-100/70 border-b-4 border-gray-100"
                >
                  <tr className="bg-gray-50/80">
                    <td
                      colSpan="6"
                      className="py-2.5 pl-6 border-l-4 border-cyan-500"
                    >
                      <div className="flex items-center gap-2 font-bold text-cyan-800 uppercase tracking-wider text-[11px]">
                        <Layers size={14} className="text-cyan-600" />
                        {groupName}
                      </div>
                    </td>
                  </tr>

                  {groupItems.map((test) => (
                    <TestResultRow
                      key={test.id}
                      test={test}
                      gender={jenisKelamin}
                      saving={saving}
                      onInputChange={handleInputChange}
                    />
                  ))}
                </tbody>
              ))}
            </table>
          )}
        </div>

        {/* FOOTER WITH CONTROLLED ALERT DIALOG */}
        <div className="p-5 border-t border-gray-200 bg-gray-50 flex justify-between items-center">
          <div className="text-xs text-gray-600 font-medium flex items-center gap-1.5 bg-white px-3 py-2 rounded-lg border border-gray-200 shadow-sm">
            <AlertCircle size={14} className="text-red-500" />
            Hasil di luar rujukan akan ditandai otomatis.
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => onClose(false)}
              disabled={saving}
              className="px-5 py-2.5 text-gray-600 bg-white hover:bg-gray-100 border border-gray-200 rounded-xl font-bold transition-colors disabled:opacity-50"
            >
              Batal
            </button>

            {/* Tombol Simpan Utama */}
            <button
              type="button"
              onClick={() => {
                if (validateInputs()) {
                  setIsConfirmOpen(true);
                }
              }}
              disabled={saving || loading || tests.length === 0}
              className="bg-cyan-600 text-white px-6 py-2.5 rounded-xl font-bold hover:bg-cyan-700 shadow-md shadow-cyan-600/20 hover:shadow-cyan-600/30 transition-all flex items-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              {saving ? (
                <>
                  <Loader2 className="animate-spin" size={18} /> Menyimpan...
                </>
              ) : (
                <>
                  <Save size={18} /> Simpan Semua
                </>
              )}
            </button>

            <AlertDialog open={isConfirmOpen} onOpenChange={setIsConfirmOpen}>
              <AlertDialogContent className="max-w-md border-slate-200 shadow-xl rounded-2xl">
                <AlertDialogHeader>
                  <AlertDialogTitle className="text-xl text-slate-800">
                    Konfirmasi Simpan Hasil Lab
                  </AlertDialogTitle>
                  <AlertDialogDescription className="text-slate-600 text-[15px] leading-relaxed">
                    Apakah Anda yakin ingin menyimpan{" "}
                    <strong>{tests.length}</strong> hasil tes untuk Sampel{" "}
                    <strong className="text-cyan-700">{noSampel}</strong>?
                    Pastikan data sudah benar karena akan diverifikasi.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel
                    onClick={() => setIsConfirmOpen(false)}
                    className="font-bold border-slate-200"
                  >
                    Batal
                  </AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => {
                      setIsConfirmOpen(false);
                      handleSaveAll();
                    }}
                    className="bg-cyan-600 hover:bg-cyan-700 text-white font-bold"
                  >
                    Ya, Simpan Semua
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      </div>
    </div>
  );
}
