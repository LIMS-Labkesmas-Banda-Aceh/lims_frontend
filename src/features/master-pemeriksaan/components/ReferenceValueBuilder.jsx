import React from "react";
import { Plus, Trash2, AlertCircle } from "lucide-react";
import {
  expandConfig,
  minifyConfig,
  hasMinMaxError,
} from "../utils/referenceConfig";

// Komponen Shadcn UI
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";

export default function ReferenceValueBuilder({ value, onChange }) {
  const config = expandConfig(value);

  const handleChange = (key, val, nestedKey = null, deepKey = null) => {
    let newConfig = JSON.parse(JSON.stringify(config));
    if (deepKey) newConfig[key][nestedKey][deepKey] = val;
    else if (nestedKey) newConfig[key][nestedKey] = val;
    else newConfig[key] = val;
    onChange(minifyConfig(newConfig));
  };

  const handleCustomRefChange = (index, field, val) => {
    let newConfig = JSON.parse(JSON.stringify(config));
    newConfig.kuantitatif.custom_refs[index][field] = val;
    onChange(minifyConfig(newConfig));
  };

  const addCustomRef = () => {
    let newConfig = JSON.parse(JSON.stringify(config));
    newConfig.kuantitatif.custom_refs.push({ label: "", min: "", max: "" });
    onChange(minifyConfig(newConfig));
  };

  const removeCustomRef = (index) => {
    let newConfig = JSON.parse(JSON.stringify(config));
    newConfig.kuantitatif.custom_refs.splice(index, 1);
    onChange(minifyConfig(newConfig));
  };

  const renderMinMaxInputs = (minVal, maxVal, label, nestedKey, colorClass) => {
    const isError = hasMinMaxError(minVal, maxVal);
    return (
      <div className="flex flex-col gap-1.5 w-full">
        {label && (
          <span
            className={`text-[11px] font-bold ${colorClass} uppercase tracking-wider mb-0.5`}
          >
            {label}
          </span>
        )}
        <div className="flex items-center gap-3 w-full">
          <div className="relative w-1/2">
            <span
              className={`absolute left-3 top-1/2 -translate-y-1/2 text-xs font-semibold ${
                isError ? "text-red-400" : "text-gray-400"
              }`}
            >
              Min
            </span>
            <Input
              type="number"
              step="any"
              placeholder="0"
              value={minVal}
              onChange={(e) =>
                handleChange("kuantitatif", e.target.value, nestedKey, "min")
              }
              className={`pl-10 h-10 ${
                isError
                  ? "border-red-400 bg-red-50 text-red-700 focus-visible:ring-red-400"
                  : "bg-white focus-visible:ring-[#07b8a3]"
              }`}
            />
          </div>
          <span className="text-gray-300 font-bold">-</span>
          <div className="relative w-1/2">
            <span
              className={`absolute left-3 top-1/2 -translate-y-1/2 text-xs font-semibold ${
                isError ? "text-red-400" : "text-gray-400"
              }`}
            >
              Max
            </span>
            <Input
              type="number"
              step="any"
              placeholder="0"
              value={maxVal}
              onChange={(e) =>
                handleChange("kuantitatif", e.target.value, nestedKey, "max")
              }
              className={`pl-10 h-10 ${
                isError
                  ? "border-red-400 bg-red-50 text-red-700 focus-visible:ring-red-400"
                  : "bg-white focus-visible:ring-[#07b8a3]"
              }`}
            />
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="bg-gray-50/80 border border-gray-200 p-5 rounded-xl mt-1 space-y-5">
      {/* Tipe Referensi Tabs */}
      <div className="flex p-1 bg-gray-200/60 rounded-xl overflow-hidden">
        {["kuantitatif", "kualitatif", "teks"].map((type) => (
          <button
            key={type}
            type="button"
            onClick={() => handleChange("jenis", type)}
            className={`flex-1 py-2 text-xs sm:text-sm font-bold rounded-lg transition-all capitalize ${
              config.jenis === type
                ? "bg-white shadow-sm text-[#07b8a3]"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            {type === "kuantitatif"
              ? "Angka (Kuantitatif)"
              : type === "kualitatif"
                ? "Pilihan (Kualitatif)"
                : "Formula / Teks Bebas"}
          </button>
        ))}
      </div>

      {/* KUANTITATIF (ANGKA) */}
      {config.jenis === "kuantitatif" && (
        <div className="space-y-4 animate-fade-in bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between pb-4 border-b border-gray-50">
            <label
              htmlFor="multi-category-switch"
              className="text-sm text-gray-700 font-bold cursor-pointer"
            >
              Gunakan Multi-Kategori Rujukan?
            </label>
            <Switch
              id="multi-category-switch"
              checked={config.is_multi}
              onCheckedChange={(checked) => handleChange("is_multi", checked)}
              className="data-[state=checked]:bg-[#07b8a3]"
            />
          </div>

          {!config.is_multi ? (
            renderMinMaxInputs(
              config.kuantitatif.umum.min,
              config.kuantitatif.umum.max,
              "Semua Gender/Usia",
              "umum",
              "text-gray-500",
            )
          ) : (
            <div className="space-y-4 pt-1">
              {config.kuantitatif.custom_refs.map((ref, idx) => {
                const isError = hasMinMaxError(ref.min, ref.max);
                return (
                  <div
                    key={idx}
                    className={`flex flex-col sm:flex-row gap-4 items-end p-4 rounded-xl border ${
                      isError
                        ? "bg-red-50/30 border-red-200"
                        : "bg-gray-50/50 border-gray-200"
                    }`}
                  >
                    <div className="w-full sm:w-[35%] space-y-1.5">
                      <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider block">
                        Kategori Label
                      </label>
                      <Input
                        type="text"
                        value={ref.label}
                        placeholder="Cth: Dewasa, Anak..."
                        onChange={(e) =>
                          handleCustomRefChange(idx, "label", e.target.value)
                        }
                        className="h-10 bg-white focus-visible:ring-[#07b8a3]"
                      />
                    </div>

                    <div className="w-full sm:w-[65%] flex items-center gap-3">
                      <div className="relative w-1/2">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-gray-400">
                          Min
                        </span>
                        <Input
                          type="number"
                          step="any"
                          value={ref.min}
                          onChange={(e) =>
                            handleCustomRefChange(idx, "min", e.target.value)
                          }
                          className={`pl-10 h-10 bg-white ${
                            isError
                              ? "border-red-400 focus-visible:ring-red-400"
                              : "focus-visible:ring-[#07b8a3]"
                          }`}
                        />
                      </div>
                      <span className="text-gray-300 font-bold">-</span>
                      <div className="relative w-1/2">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-gray-400">
                          Max
                        </span>
                        <Input
                          type="number"
                          step="any"
                          value={ref.max}
                          onChange={(e) =>
                            handleCustomRefChange(idx, "max", e.target.value)
                          }
                          className={`pl-10 h-10 bg-white ${
                            isError
                              ? "border-red-400 focus-visible:ring-red-400"
                              : "focus-visible:ring-[#07b8a3]"
                          }`}
                        />
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeCustomRef(idx)}
                        className="h-10 w-10 text-red-500 hover:bg-red-50 hover:text-red-600 shrink-0 ml-1"
                        title="Hapus"
                      >
                        <Trash2 size={16} />
                      </Button>
                    </div>
                  </div>
                );
              })}

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addCustomRef}
                className="mt-2 text-xs font-bold text-[#07b8a3] bg-[#07b8a3]/5 hover:bg-[#07b8a3]/10 border-[#07b8a3]/20 hover:text-[#058172]"
              >
                <Plus size={14} className="mr-1.5" /> Tambah Kategori
              </Button>
            </div>
          )}
        </div>
      )}

      {/* KUALITATIF (PILIHAN) */}
      {config.jenis === "kualitatif" && (
        <div className="space-y-5 animate-fade-in bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-700 block">
              Opsi Pilihan Dropdown{" "}
              <span className="text-gray-400 font-normal">
                (Pisahkan dengan koma)
              </span>
            </label>
            <Input
              type="text"
              placeholder="Contoh: Negatif, Positif, Invalid"
              value={config.kualitatif.opsi}
              onChange={(e) =>
                handleChange("kualitatif", e.target.value, "opsi")
              }
              className="h-10 bg-gray-50 focus-visible:ring-[#07b8a3]"
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-700 flex items-center gap-1.5">
              Hasil Normal <AlertCircle size={14} className="text-amber-500" />
            </label>
            <Input
              type="text"
              placeholder="Contoh: Negatif"
              value={config.kualitatif.normal}
              onChange={(e) =>
                handleChange("kualitatif", e.target.value, "normal")
              }
              className="h-10 bg-gray-50 focus-visible:ring-[#07b8a3]"
            />
          </div>
        </div>
      )}

      {/* TEKS BEBAS (MANUAL) */}
      {config.jenis === "teks" && (
        <div className="animate-fade-in bg-white p-5 rounded-xl border border-gray-100 shadow-sm space-y-2">
          <label className="text-xs font-bold text-gray-700 block">
            Rujukan Manual / Formula Khusus
          </label>
          <Input
            type="text"
            placeholder="Contoh: < 200 mg/dL, Tidak Terdeteksi"
            value={config.teks_bebas}
            onChange={(e) => handleChange("teks_bebas", e.target.value)}
            className="h-10 bg-gray-50 focus-visible:ring-[#07b8a3]"
          />
        </div>
      )}
    </div>
  );
}
