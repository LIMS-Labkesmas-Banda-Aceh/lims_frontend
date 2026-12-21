import React, { useState, useEffect } from "react";
import { toast } from "@/components/ui/toast";
import {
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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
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
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const showToast = (type, title, description) => {
  if (typeof toast.add === "function") {
    toast.add({ type, title, description });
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
  const [jenisKelamin, setJenisKelamin] = useState("");
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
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

      await saveSpesimenAndKondisi(registrationId, {
        jenis_spesimen: jenisSpesimen.trim(),
        kondisi_sampel: kondisiSampel.trim(),
      });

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
    <>
      <Dialog
        open={true}
        onOpenChange={(open) => {
          if (!open && !saving) onClose(false);
        }}
      >
        <DialogContent className="sm:max-w-5xl p-0 overflow-hidden bg-slate-50 border border-slate-200 shadow-xl rounded-2xl max-h-[90vh] flex flex-col gap-0">
          {/* HEADER */}
          <DialogHeader className="px-5 py-4 border-b border-slate-200 bg-white sticky top-0 z-10">
            <DialogTitle className="text-base font-extrabold text-slate-800 flex items-center gap-2.5">
              <div className="p-1.5 rounded-lg bg-[#07b8a3]/10 text-[#07b8a3]">
                <TestTube2 size={17} />
              </div>
              <div>
                <span>Input Hasil Lab: {noSampel}</span>
                <p className="text-[11px] font-medium text-slate-500 mt-0.5">
                  Lengkapi kondisi spesimen dan masukkan hasil tiap parameter
                  uji.
                </p>
              </div>
            </DialogTitle>
          </DialogHeader>

          {/* INPUT SPESIMEN & KONDISI SAMPEL */}
          <div className="px-5 py-4 border-b border-slate-200 bg-white grid grid-cols-1 md:grid-cols-2 gap-3.5 items-start">
            <div className="space-y-1.5">
              <Label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <Droplets size={13} className="text-[#07b8a3]" /> Jenis Spesimen
                / Sampel <span className="text-red-500">*</span>
              </Label>
              <Input
                type="text"
                value={jenisSpesimen}
                onChange={(e) => {
                  setJenisSpesimen(e.target.value);
                  if (errors.jenisSpesimen) {
                    setErrors((prev) => ({ ...prev, jenisSpesimen: false }));
                  }
                }}
                placeholder="Contoh: Darah EDTA, Serum, Swab..."
                className={`h-9 text-xs font-semibold ${
                  errors.jenisSpesimen
                    ? "border-red-500 bg-red-50 text-red-900 placeholder:text-red-300 focus-visible:ring-red-400"
                    : "bg-slate-50 hover:bg-white focus-visible:ring-[#07b8a3]"
                }`}
                disabled={saving}
              />
              {errors.jenisSpesimen && (
                <p className="text-[10.5px] text-red-500 font-bold">
                  * Wajib diisi
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <AlertCircle size={13} className="text-[#07b8a3]" /> Kondisi
                Sampel <span className="text-red-500">*</span>
              </Label>
              <Input
                type="text"
                value={kondisiSampel}
                onChange={(e) => {
                  setKondisiSampel(e.target.value);
                  if (errors.kondisiSampel) {
                    setErrors((prev) => ({ ...prev, kondisiSampel: false }));
                  }
                }}
                placeholder="Contoh: Baik, Tidak Lisis..."
                className={`h-9 text-xs font-semibold ${
                  errors.kondisiSampel
                    ? "border-red-500 bg-red-50 text-red-900 placeholder:text-red-300 focus-visible:ring-red-400"
                    : "bg-slate-50 hover:bg-white focus-visible:ring-[#07b8a3]"
                }`}
                disabled={saving}
              />
              {errors.kondisiSampel && (
                <p className="text-[10.5px] text-red-500 font-bold">
                  * Wajib diisi
                </p>
              )}
            </div>
          </div>

          {/* TABLE CONTENT */}
          <div className="overflow-y-auto flex-1 custom-scrollbar bg-white">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-12 gap-2">
                <Loader2 className="animate-spin text-[#07b8a3]" size={28} />
                <p className="text-xs font-medium text-slate-500">
                  Memuat data tes...
                </p>
              </div>
            ) : tests.length === 0 ? (
              <div className="text-center py-12 text-xs text-slate-400">
                Tidak ada data tes ditemukan.
              </div>
            ) : (
              <table className="w-full text-xs">
                <thead className="sticky top-0 bg-slate-100 z-10 border-b border-slate-200">
                  <tr className="text-left text-slate-600 text-[10.5px] font-bold uppercase tracking-wider">
                    <th className="py-2.5 pl-5">Parameter Uji</th>
                    <th className="py-2.5 text-center">Metode</th>
                    <th className="py-2.5">Nilai Rujukan</th>
                    <th className="py-2.5 w-60 text-center">Hasil Uji</th>
                    <th className="py-2.5 text-center w-24">Satuan</th>
                    <th className="py-2.5 text-center pr-5">Status</th>
                  </tr>
                </thead>

                {Object.entries(groupedTests).map(([groupName, groupItems]) => (
                  <tbody
                    key={groupName}
                    className="divide-y divide-slate-100 border-b border-slate-200"
                  >
                    <tr className="bg-slate-50">
                      <td
                        colSpan={6}
                        className="py-2 pl-5 border-l-4 border-[#07b8a3]"
                      >
                        <div className="flex items-center gap-1.5 font-bold text-slate-700 uppercase tracking-wider text-[10.5px]">
                          <Layers size={13} className="text-[#07b8a3]" />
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

          {/* FOOTER */}
          <DialogFooter className="m-0 px-6 py-4 border-t border-slate-200 bg-slate-50 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 shrink-0">
            <div className="text-[11px] text-slate-600 font-medium flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-lg border border-slate-200">
              <AlertCircle size={13} className="text-red-500 shrink-0" />
              Hasil di luar rujukan akan ditandai otomatis.
            </div>

            <div className="flex gap-2.5 justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={() => onClose(false)}
                disabled={saving}
                className="h-9 px-4 text-xs font-bold text-slate-600"
              >
                Batal
              </Button>
              <Button
                type="button"
                onClick={() => {
                  if (validateInputs()) {
                    setIsConfirmOpen(true);
                  }
                }}
                disabled={saving || loading || tests.length === 0}
                className="h-9 px-5 text-xs font-bold bg-[#07b8a3] hover:bg-[#058172] text-white"
              >
                {saving ? (
                  <>
                    <Loader2 className="animate-spin mr-1.5" size={14} />{" "}
                    Menyimpan...
                  </>
                ) : (
                  <>
                    <Save size={14} className="mr-1.5" /> Simpan Semua
                  </>
                )}
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={isConfirmOpen} onOpenChange={setIsConfirmOpen}>
        <AlertDialogContent className="max-w-md border-slate-200 shadow-xl rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-base font-extrabold text-slate-800">
              Konfirmasi Simpan Hasil Lab
            </AlertDialogTitle>
            <AlertDialogDescription className="text-slate-600 text-xs leading-relaxed">
              Apakah Anda yakin ingin menyimpan <strong>{tests.length}</strong>{" "}
              hasil tes untuk Sampel{" "}
              <strong className="text-[#058172]">{noSampel}</strong>? Pastikan
              data sudah benar karena akan diverifikasi.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              onClick={() => setIsConfirmOpen(false)}
              className="h-9 text-xs font-bold border-slate-200"
            >
              Batal
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                setIsConfirmOpen(false);
                handleSaveAll();
              }}
              className="h-9 text-xs bg-[#07b8a3] hover:bg-[#058172] text-white font-bold"
            >
              Ya, Simpan Semua
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
