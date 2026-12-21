import React, { useState } from "react";
import {
  CheckSquare,
  ClipboardList,
  Layers,
  ArrowUp,
  ArrowDown,
  AlertCircle,
  Edit2,
  Save,
  XCircle,
  Loader2,
} from "lucide-react";
import { toast } from "react-toastify";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  parseRefConfig,
  getDisplayRefRange,
  smartAnalyzeResult,
} from "../../../utils/testAnalyzer";
import { updateSingleTestResult } from "../service/labService";

export default function VerifyPreviewModal({
  previewData,
  setPreviewData,
  onClose,
  onVerify,
  processingVerify,
}) {
  const [editingTestId, setEditingTestId] = useState(null);
  const [editValue, setEditValue] = useState("");
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  const handleStartEdit = (test) => {
    setEditingTestId(test.id);
    setEditValue(test.nilai);
  };

  const handleSaveEdit = async (testId) => {
    if (!editValue || editValue.trim() === "") {
      toast.warning("Nilai tidak boleh kosong");
      return;
    }
    setIsSavingEdit(true);
    try {
      const res = await updateSingleTestResult(testId, editValue);
      if (res.data?.success) {
        toast.success("Hasil berhasil diperbarui");
        setPreviewData((prev) => ({
          ...prev,
          tests: prev.tests.map((t) =>
            t.id === testId ? { ...t, nilai: editValue } : t,
          ),
        }));
        setEditingTestId(null);
      }
    } catch (err) {
      toast.error("Gagal mengupdate hasil");
    } finally {
      setIsSavingEdit(false);
    }
  };

  const groupedTests = previewData?.tests
    ?.filter((test) => {
      const paramName = String(test.parameter_name || "")
        .toLowerCase()
        .trim();
      const examName = String(test.pemeriksaan_name || "")
        .toLowerCase()
        .trim();
      const valStr = String(test.nilai || "")
        .toLowerCase()
        .trim();
      return !(
        paramName === examName &&
        (valStr === "lihat parameter" || valStr === "")
      );
    })
    ?.reduce((acc, test) => {
      const groupName =
        test.pemeriksaan_name || "Pemeriksaan Lainnya / Tunggal";
      if (!acc[groupName]) acc[groupName] = [];
      acc[groupName].push(test);
      return acc;
    }, {});

  const parseDate = (dateStr) => {
    if (!dateStr) return null;
    const formatted = String(dateStr).trim().replace(" ", "T");
    const d = new Date(formatted);
    return isNaN(d.getTime()) ? null : d;
  };

  const getDuration = (start, end, updatedAt) => {
    const startDate = parseDate(start);
    if (!startDate) return "-";

    const endDate = parseDate(end) || parseDate(updatedAt) || new Date();
    const diffMs = endDate.getTime() - startDate.getTime();

    if (diffMs < 60000) return "< 1 menit";

    const totalMins = Math.floor(diffMs / 60000);
    const hours = Math.floor(totalMins / 60);
    const mins = totalMins % 60;

    if (hours > 0) return `${hours}j ${mins}m`;
    return `${mins} menit`;
  };

  const patientGender = previewData?.jenis_kelamin || "L";

  return (
    <Dialog
      open={true}
      onOpenChange={(open) => {
        if (!open && !processingVerify) onClose();
      }}
    >
      <DialogContent className="sm:max-w-5xl p-0 overflow-hidden bg-slate-50 border border-slate-200 shadow-xl rounded-2xl max-h-[90vh] flex flex-col gap-0">
        {/* HEADER */}
        <DialogHeader className="px-5 py-4 border-b border-slate-200 bg-white sticky top-0 z-10">
          <DialogTitle className="text-base font-extrabold text-slate-800 flex items-center gap-2.5">
            <div className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600">
              <CheckSquare size={17} />
            </div>
            <div>
              <span>Verifikasi Hasil Lab</span>
              <p className="text-[11px] font-medium text-slate-500 mt-0.5">
                Tinjau kesesuaian data input sebelum di-acc validator.
              </p>
            </div>
          </DialogTitle>
        </DialogHeader>

        {/* BODY */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 custom-scrollbar">
          {/* INFO RINGKAS PASIEN */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm grid grid-cols-2 md:grid-cols-6 gap-4">
            <div>
              <p className="text-[10px] uppercase font-bold text-slate-400 mb-0.5">
                Nama Pasien
              </p>
              <p className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <span className="truncate">{previewData.nama_pasien}</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 font-bold border border-slate-200 shrink-0">
                  {patientGender === "L" ? "L" : "P"}
                </span>
              </p>
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold text-slate-400 mb-0.5">
                No. Lab
              </p>
              <p className="font-mono text-xs font-bold text-[#058172]">
                {previewData.no_sampel_lab}
              </p>
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold text-slate-400 mb-0.5">
                Jenis Spesimen
              </p>
              <p className="text-xs font-semibold text-slate-700">
                {previewData.jenis_spesimen || "-"}
              </p>
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold text-slate-400 mb-0.5">
                Kondisi Sampel
              </p>
              <p className="text-xs font-semibold text-slate-700">
                {previewData.kondisi_sampel || "-"}
              </p>
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold text-slate-400 mb-0.5">
                Mulai Uji
              </p>
              <p className="text-xs font-semibold text-slate-700">
                {previewData.waktu_mulai_periksa
                  ? new Date(
                      String(previewData.waktu_mulai_periksa).replace(" ", "T"),
                    ).toLocaleString("id-ID", {
                      hour: "2-digit",
                      minute: "2-digit",
                    }) + " WIB"
                  : "-"}
              </p>
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold text-slate-400 mb-0.5">
                Durasi Analisis
              </p>
              <p className="text-xs font-bold text-emerald-700 bg-emerald-50 w-fit px-2 py-0.5 rounded border border-emerald-200">
                {getDuration(
                  previewData.waktu_mulai_periksa,
                  previewData.waktu_selesai_periksa,
                  previewData.updated_at,
                )}
              </p>
            </div>
          </div>

          {/* TABEL HASIL */}
          <div className="space-y-2">
            <h4 className="font-bold text-slate-700 flex items-center gap-1.5 text-xs uppercase tracking-wider">
              <ClipboardList size={14} className="text-emerald-600" /> Data
              Input Analis
            </h4>
            <div className="border border-slate-200 rounded-xl overflow-hidden bg-white shadow-sm">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-100 text-slate-600 font-bold text-[10.5px] uppercase tracking-wider border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-2.5 pl-5">Parameter</th>
                    <th className="px-4 py-2.5 text-center bg-slate-200/60 w-52">
                      Hasil
                    </th>
                    <th className="px-4 py-2.5 w-28">Satuan</th>
                    <th className="px-4 py-2.5">Nilai Rujukan</th>
                  </tr>
                </thead>
                {groupedTests &&
                  Object.entries(groupedTests).map(
                    ([groupName, groupItems]) => (
                      <tbody
                        key={groupName}
                        className="divide-y divide-slate-100 border-b border-slate-200 last:border-b-0"
                      >
                        <tr className="bg-slate-50">
                          <td
                            colSpan={4}
                            className="py-2 pl-5 border-l-4 border-emerald-600"
                          >
                            <div className="flex items-center gap-1.5 font-bold text-slate-700 uppercase tracking-wider text-[10.5px]">
                              <Layers size={13} className="text-emerald-600" />
                              {groupName}
                            </div>
                          </td>
                        </tr>
                        {groupItems.map((test) => {
                          const config = parseRefConfig(test);
                          const displayRef = getDisplayRefRange(
                            test,
                            patientGender,
                          );
                          const status = smartAnalyzeResult(
                            test.nilai,
                            test,
                            patientGender,
                          );
                          const isAbnormal = status !== "normal";

                          return (
                            <tr
                              key={test.id}
                              className={`hover:bg-slate-50 transition-colors ${
                                isAbnormal ? "bg-red-50/30" : ""
                              }`}
                            >
                              <td className="px-4 py-2.5 pl-7 font-semibold text-slate-800">
                                {test.parameter_name}
                                {config.is_multi && (
                                  <span className="block text-[10px] text-emerald-600 mt-0.5 font-medium">
                                    *Rujukan disesuaikan (
                                    {patientGender === "L"
                                      ? "Pria/Laki-laki"
                                      : "Wanita/Perempuan"}
                                    )
                                  </span>
                                )}
                              </td>
                              <td
                                className={`px-4 py-2.5 text-center ${
                                  isAbnormal ? "bg-red-50/80" : "bg-slate-50/60"
                                }`}
                              >
                                {editingTestId === test.id ? (
                                  <div className="flex items-center gap-1.5 justify-center">
                                    <Input
                                      type="text"
                                      value={editValue}
                                      onChange={(e) =>
                                        setEditValue(e.target.value)
                                      }
                                      className="h-7 w-28 text-xs text-center bg-white font-semibold focus-visible:ring-emerald-500"
                                      autoFocus
                                    />
                                    <Button
                                      type="button"
                                      size="icon"
                                      onClick={() => handleSaveEdit(test.id)}
                                      disabled={isSavingEdit}
                                      className="h-7 w-7 bg-emerald-600 hover:bg-emerald-700 text-white"
                                    >
                                      {isSavingEdit ? (
                                        <Loader2
                                          size={12}
                                          className="animate-spin"
                                        />
                                      ) : (
                                        <Save size={12} />
                                      )}
                                    </Button>
                                    <Button
                                      type="button"
                                      variant="outline"
                                      size="icon"
                                      onClick={() => setEditingTestId(null)}
                                      disabled={isSavingEdit}
                                      className="h-7 w-7 text-slate-500"
                                    >
                                      <XCircle size={12} />
                                    </Button>
                                  </div>
                                ) : (
                                  <div className="flex items-center justify-between gap-2">
                                    <span
                                      className={`flex-1 flex items-center justify-center gap-1 text-xs ${
                                        isAbnormal
                                          ? "text-red-600 font-extrabold"
                                          : "text-slate-900 font-bold"
                                      }`}
                                    >
                                      {test.nilai}
                                      {status === "high" && (
                                        <ArrowUp
                                          size={14}
                                          className="text-red-500"
                                        />
                                      )}
                                      {status === "low" && (
                                        <ArrowDown
                                          size={14}
                                          className="text-red-500"
                                        />
                                      )}
                                      {status === "abnormal" && (
                                        <AlertCircle
                                          size={14}
                                          className="text-red-500"
                                        />
                                      )}
                                    </span>
                                    <Button
                                      type="button"
                                      variant="ghost"
                                      size="icon"
                                      onClick={() => handleStartEdit(test)}
                                      className="h-7 w-7 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 shrink-0"
                                      title="Edit Nilai"
                                    >
                                      <Edit2 size={13} />
                                    </Button>
                                  </div>
                                )}
                              </td>
                              <td className="px-4 py-2.5 text-slate-500 text-[11px] font-mono">
                                {test.satuan || "-"}
                              </td>
                              <td className="px-4 py-2.5 text-slate-600 text-[11px] font-medium">
                                {displayRef}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    ),
                  )}
              </table>
            </div>
          </div>
        </div>

        {/* FOOTER */}
        {/* FOOTER */}
        <DialogFooter className="m-0 px-6 py-4 border-t border-slate-200 bg-white flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 shrink-0">
          <div className="text-[11px] text-slate-600 font-medium flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
            <AlertCircle size={13} className="text-red-500 shrink-0" /> Hasil
            abnormal disorot{" "}
            <span className="text-red-600 font-bold">merah</span>.
          </div>

          <div className="flex gap-2.5 justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={processingVerify}
              className="h-9 px-4 text-xs font-bold text-slate-600"
            >
              Batal
            </Button>
            <Button
              type="button"
              onClick={onVerify}
              disabled={processingVerify}
              className="h-9 px-5 text-xs font-bold bg-[#07b8a3] hover:bg-[#058172] text-white"
            >
              {processingVerify ? (
                <>
                  <Loader2 className="animate-spin mr-1.5" size={14} />{" "}
                  Memproses...
                </>
              ) : (
                <>
                  <CheckSquare size={14} className="mr-1.5" /> Verifikasi Data
                </>
              )}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
