// src/features/lab/components/VerifyPreviewModal.jsx
import React, { useState } from "react";
import {
  X,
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

  // Filter akurat: Menyaring HANYA baris dummy induk yang bernilai 'lihat parameter'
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

  // Helper parser tanggal tangguh untuk format string MySQL / ISO
  const parseDate = (dateStr) => {
    if (!dateStr) return null;
    const formatted = String(dateStr).trim().replace(" ", "T");
    const d = new Date(formatted);
    return isNaN(d.getTime()) ? null : d;
  };

  // Perhitungan durasi yang akurat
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-2xl w-full max-w-5xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-emerald-50">
          <div>
            <h3 className="font-bold text-lg text-gray-800 flex items-center gap-2">
              <CheckSquare size={20} className="text-emerald-600" /> Verifikasi
              Hasil Lab
            </h3>
            <p className="text-xs text-gray-500">
              Tinjau kesesuaian data input sebelum di-acc validator.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white rounded-full transition text-gray-500"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 bg-white space-y-6 custom-scrollbar">
          <div className="bg-emerald-50/50 p-5 rounded-2xl border border-emerald-100 grid grid-cols-2 md:grid-cols-6 gap-y-4 gap-x-6">
            <div>
              <p className="text-[10px] uppercase font-bold text-gray-400 mb-0.5">
                Nama Pasien
              </p>
              <p className="font-bold text-gray-800 flex items-center gap-1.5">
                {previewData.nama_pasien}
                <span className="text-xs px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold border border-emerald-200">
                  {patientGender === "L" ? "L" : "P"}
                </span>
              </p>
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold text-gray-400 mb-0.5">
                No. Lab
              </p>
              <p className="font-mono text-sm font-bold text-emerald-700">
                {previewData.no_sampel_lab}
              </p>
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold text-gray-400 mb-0.5">
                Jenis Spesimen
              </p>
              <p className="text-sm font-semibold text-gray-700">
                {previewData.jenis_spesimen || "-"}
              </p>
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold text-gray-400 mb-0.5">
                Kondisi Sampel
              </p>
              <p className="text-sm font-semibold text-gray-700">
                {previewData.kondisi_sampel || "-"}
              </p>
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold text-gray-400 mb-0.5">
                Mulai Uji
              </p>
              <p className="text-sm font-semibold text-gray-700">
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
              <p className="text-[10px] uppercase font-bold text-gray-400 mb-0.5">
                Durasi Analisis
              </p>
              <p className="text-sm font-semibold text-emerald-700 bg-emerald-100/50 w-fit px-2 py-0.5 rounded border border-emerald-200">
                {getDuration(
                  previewData.waktu_mulai_periksa,
                  previewData.waktu_selesai_periksa,
                  previewData.updated_at,
                )}
              </p>
            </div>
          </div>

          <div>
            <h4 className="font-bold text-gray-800 mb-3 flex items-center gap-2 text-sm">
              <ClipboardList size={16} className="text-emerald-600" /> Data
              Input Analis
            </h4>
            <div className="border border-gray-200 rounded-xl overflow-hidden shadow-sm">
              <table className="w-full text-sm text-left">
                <thead className="bg-gray-100 text-gray-600 font-bold text-[11px] uppercase tracking-wider">
                  <tr>
                    <th className="px-5 py-3 pl-6">Parameter</th>
                    <th className="px-5 py-3 text-center bg-gray-200/50">
                      Hasil
                    </th>
                    <th className="px-5 py-3">Satuan</th>
                    <th className="px-5 py-3">Nilai Rujukan</th>
                  </tr>
                </thead>
                {groupedTests &&
                  Object.entries(groupedTests).map(
                    ([groupName, groupItems]) => (
                      <tbody
                        key={groupName}
                        className="divide-y divide-gray-100/70 border-b-4 border-gray-100"
                      >
                        <tr className="bg-gray-50/80">
                          <td
                            colSpan="4"
                            className="py-2.5 pl-6 border-l-4 border-emerald-500"
                          >
                            <div className="flex items-center gap-2 font-bold text-emerald-800 uppercase tracking-wider text-[11px]">
                              <Layers size={14} className="text-emerald-600" />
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
                              className={`hover:bg-gray-50 transition-colors ${
                                isAbnormal ? "bg-red-50/30" : ""
                              }`}
                            >
                              <td className="px-5 py-3 pl-8 font-semibold text-gray-700">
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
                                className={`px-5 py-3 text-center transition-colors ${
                                  isAbnormal
                                    ? "bg-red-100/50"
                                    : "bg-emerald-50/30"
                                }`}
                              >
                                {editingTestId === test.id ? (
                                  <div className="flex items-center gap-2 justify-center">
                                    <input
                                      type="text"
                                      value={editValue}
                                      onChange={(e) =>
                                        setEditValue(e.target.value)
                                      }
                                      className="w-full max-w-[120px] px-2 py-1 text-sm border border-emerald-400 rounded focus:ring-2 focus:ring-emerald-200 outline-none text-center bg-white text-gray-900 font-semibold"
                                      autoFocus
                                    />
                                    <button
                                      onClick={() => handleSaveEdit(test.id)}
                                      disabled={isSavingEdit}
                                      className="p-1.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-50"
                                    >
                                      {isSavingEdit ? (
                                        <Loader2
                                          size={14}
                                          className="animate-spin"
                                        />
                                      ) : (
                                        <Save size={14} />
                                      )}
                                    </button>
                                    <button
                                      onClick={() => setEditingTestId(null)}
                                      disabled={isSavingEdit}
                                      className="p-1.5 bg-gray-200 text-gray-600 rounded-lg hover:bg-gray-300 disabled:opacity-50"
                                    >
                                      <XCircle size={14} />
                                    </button>
                                  </div>
                                ) : (
                                  <div className="flex items-center justify-between group/cell relative">
                                    <span
                                      className={`flex-1 flex items-center justify-center gap-1.5 text-base ${
                                        isAbnormal
                                          ? "text-red-600 font-extrabold"
                                          : "text-gray-900 font-bold"
                                      }`}
                                    >
                                      {test.nilai}
                                      {status === "high" && (
                                        <ArrowUp
                                          size={16}
                                          className="text-red-500 stroke-[3px]"
                                        />
                                      )}
                                      {status === "low" && (
                                        <ArrowDown
                                          size={16}
                                          className="text-red-500 stroke-[3px]"
                                        />
                                      )}
                                      {status === "abnormal" && (
                                        <AlertCircle
                                          size={16}
                                          className="text-red-500 stroke-[3px]"
                                        />
                                      )}
                                    </span>
                                    <button
                                      onClick={() => handleStartEdit(test)}
                                      className="p-1 text-gray-400 hover:text-emerald-600 transition-colors shrink-0 ml-2"
                                      title="Edit Nilai"
                                    >
                                      <Edit2 size={14} />
                                    </button>
                                  </div>
                                )}
                              </td>
                              <td className="px-5 py-3 text-gray-500 text-xs font-mono">
                                {test.satuan || "-"}
                              </td>
                              <td className="px-5 py-3 text-gray-600 text-xs font-medium">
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

        <div className="p-5 border-t border-gray-100 bg-gray-50 flex justify-between items-center">
          <div className="text-xs text-gray-500 font-medium flex items-center gap-1.5 bg-white px-3 py-2 rounded-lg border border-gray-200 shadow-sm">
            <AlertCircle size={14} className="text-red-500" /> Hasil abnormal
            disorot <span className="text-red-600 font-bold">merah</span>.
          </div>
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="px-6 py-2.5 rounded-xl border border-gray-300 text-gray-600 font-bold text-sm hover:bg-white transition-all"
            >
              Batal
            </button>
            <button
              onClick={onVerify}
              disabled={processingVerify}
              className="px-6 py-2.5 rounded-xl text-white font-bold text-sm transition-all flex items-center gap-2 disabled:opacity-70 bg-gradient-to-r from-emerald-600 to-green-600 hover:shadow-emerald-200"
            >
              {processingVerify ? (
                <>
                  <Loader2 className="animate-spin" size={16} /> Memproses...
                </>
              ) : (
                <>
                  <CheckSquare size={18} /> Verifikasi Data
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
