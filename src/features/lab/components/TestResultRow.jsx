import React from "react";
import { AlertCircle, ArrowUp, ArrowDown } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  parseRefConfig,
  getDisplayRefRange,
  smartAnalyzeResult,
  getValidReference,
} from "../../../utils/testAnalyzer";

export default function TestResultRow({
  test,
  gender: propGender,
  saving,
  onInputChange,
}) {
  const validRef = getValidReference(test);
  const config = parseRefConfig(validRef);
  const gender = propGender || test.jenis_kelamin || "L";

  const displayRef = getDisplayRefRange(test, gender);
  const status = smartAnalyzeResult(test.nilai, test, gender);
  const isAbnormal = status !== "normal" && test.nilai;

  const inputClass = `h-8 w-full text-xs font-semibold ${
    isAbnormal
      ? "border-red-400 bg-red-50 text-red-700 focus-visible:ring-red-400"
      : "border-slate-200 bg-slate-50 hover:bg-white focus-visible:ring-[#07b8a3]"
  }`;

  return (
    <tr
      className={`hover:bg-slate-50 transition-colors ${
        isAbnormal ? "bg-red-50/30" : ""
      }`}
    >
      {/* Parameter */}
      <td className="py-2.5 pl-7 font-semibold text-slate-800">
        {test.parameter_name}
      </td>

      {/* Metode */}
      <td className="py-2.5 text-slate-500 text-[10px] text-center uppercase tracking-wider">
        {test.metode || "-"}
      </td>

      {/* Nilai Rujukan */}
      <td className="py-2.5 text-slate-600 text-[11px] font-medium">
        {displayRef}
      </td>

      {/* Input Hasil Uji */}
      <td className="py-2.5 px-3">
        {config.jenis === "kualitatif" ? (
          <select
            className={`flex h-8 w-full rounded-md border px-2.5 text-xs font-semibold outline-none transition-colors cursor-pointer ${
              isAbnormal
                ? "border-red-400 bg-red-50 text-red-700 focus:ring-2 focus:ring-red-400"
                : "border-slate-200 bg-slate-50 hover:bg-white text-slate-700 focus:ring-2 focus:ring-[#07b8a3]"
            }`}
            value={test.nilai || ""}
            onChange={(e) => onInputChange(test.id, e.target.value)}
            disabled={saving}
          >
            <option value="" disabled>
              -- Pilih Hasil --
            </option>
            {config.kualitatif.opsi.split(",").map((opt) => (
              <option key={opt.trim()} value={opt.trim()}>
                {opt.trim()}
              </option>
            ))}
          </select>
        ) : (
          <div className="relative">
            <Input
              type="text"
              className={`${inputClass} pr-8`}
              value={test.nilai || ""}
              onChange={(e) => onInputChange(test.id, e.target.value)}
              placeholder="Input hasil..."
              disabled={saving}
            />
            {status === "high" && (
              <ArrowUp
                size={14}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-red-600"
              />
            )}
            {status === "low" && (
              <ArrowDown
                size={14}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-red-600"
              />
            )}
            {status === "abnormal" && config.jenis !== "kuantitatif" && (
              <AlertCircle
                size={14}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-red-600"
              />
            )}
          </div>
        )}
      </td>

      {/* Satuan */}
      <td className="py-2.5 text-slate-500 text-center text-[11px] font-mono">
        {test.satuan || "-"}
      </td>

      {/* Status */}
      <td className="py-2.5 text-center pr-5">
        <span
          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${
            test.status === "completed"
              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
              : "bg-slate-100 text-slate-500 border-slate-200"
          }`}
        >
          {test.status === "completed" ? "Selesai" : "Draft"}
        </span>
      </td>
    </tr>
  );
}
