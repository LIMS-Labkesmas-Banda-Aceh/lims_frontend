import React, { useState } from "react";
import { Search, Plus, Minus } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function ExaminationSelector({
  selectedItems,
  onChange,
  masterData,
}) {
  const [searchTerm, setSearchTerm] = useState("");

  const groupedData = masterData.reduce((acc, item) => {
    const groupName = item.nama_instalasi
      ? item.nama_instalasi.toUpperCase()
      : "LAINNYA / UMUM";

    if (!acc[groupName]) acc[groupName] = [];
    acc[groupName].push(item);
    return acc;
  }, {});

  const sortedGroups = Object.entries(groupedData).sort((a, b) => {
    const groupA = a[0];
    const groupB = b[0];

    if (groupA === "LAINNYA / UMUM") return 1;
    if (groupB === "LAINNYA / UMUM") return -1;

    const kodeA = a[1][0]?.kode_sampel || "";
    const kodeB = b[1][0]?.kode_sampel || "";

    return kodeA.localeCompare(kodeB, undefined, {
      numeric: true,
      sensitivity: "base",
    });
  });

  const getItemQty = (id) => {
    const found = selectedItems.find((i) => i.id === id);
    return found ? found.qty : 0;
  };

  const handleAdd = (item) => {
    const existing = selectedItems.find((i) => i.id === item.id);
    if (existing) {
      onChange(
        selectedItems.map((i) =>
          i.id === item.id ? { ...i, qty: i.qty + 1 } : i,
        ),
      );
    } else {
      onChange([...selectedItems, { ...item, qty: 1 }]);
    }
  };

  const handleRemove = (item) => {
    const existing = selectedItems.find((i) => i.id === item.id);
    if (existing) {
      if (existing.qty > 1) {
        onChange(
          selectedItems.map((i) =>
            i.id === item.id ? { ...i, qty: i.qty - 1 } : i,
          ),
        );
      } else {
        onChange(selectedItems.filter((i) => i.id !== item.id));
      }
    }
  };

  const formatRupiah = (num) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(num);
  };

  return (
    <Card className="shadow-sm border-slate-200 h-full">
      <CardContent className="p-4 flex flex-col h-full">
        <div className="mb-4">
          <label className="text-sm font-semibold text-slate-700 mb-2 block">
            Pilih Item Pemeriksaan (SK Retribusi)
          </label>
          <div className="relative">
            <Search
              size={16}
              className="absolute left-3 top-3 text-slate-400"
            />
            <Input
              type="text"
              placeholder="Cari pemeriksaan..."
              className="pl-10 focus-visible:ring-2 focus-visible:ring-[#07b8a3] focus-visible:ring-offset-1"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar min-h-[300px] max-h-[500px]">
          {sortedGroups.map(([groupName, items]) => {
            const filteredItems = items.filter((item) =>
              item.nama_pemeriksaan
                .toLowerCase()
                .includes(searchTerm.toLowerCase()),
            );
            if (filteredItems.length === 0) return null;
            return (
              <div key={groupName}>
                <h4 className="text-xs font-bold text-[#07b8a3] uppercase tracking-wider mb-2 sticky top-0 bg-white py-1.5 z-10">
                  {groupName}
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {filteredItems.map((item) => {
                    const qty = getItemQty(item.id);
                    const isSelected = qty > 0;
                    return (
                      <div
                        key={item.id}
                        className={`p-3 rounded-xl border transition-all flex justify-between items-center ${
                          isSelected
                            ? "bg-teal-50/80 border-[#07b8a3] shadow-sm"
                            : "bg-white border-slate-200 hover:border-[#07b8a3]/40"
                        }`}
                      >
                        <div className="flex-1 min-w-0 pr-3">
                          <p
                            className="text-sm font-bold text-slate-800 truncate leading-tight mb-1"
                            title={item.nama_pemeriksaan}
                          >
                            {item.nama_pemeriksaan}
                          </p>
                          <p className="text-[11px] text-slate-500 font-medium">
                            {formatRupiah(item.harga)}
                            {item.kode_sampel && (
                              <span className="ml-1.5 px-1.5 py-0.5 rounded text-[#07b8a3] bg-teal-50 border border-teal-100">
                                {item.kode_sampel}
                              </span>
                            )}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5 bg-white rounded-lg border border-slate-200 p-1 shrink-0">
                          <Button
                            variant="ghost"
                            size="icon"
                            type="button"
                            className="h-7 w-7 rounded text-slate-600 hover:bg-slate-100 disabled:opacity-30"
                            onClick={() => handleRemove(item)}
                            disabled={!isSelected}
                          >
                            <Minus size={14} />
                          </Button>
                          <span
                            className={`text-xs font-bold w-5 text-center ${
                              isSelected ? "text-[#07b8a3]" : "text-slate-300"
                            }`}
                          >
                            {qty}
                          </span>
                          <Button
                            variant="ghost"
                            size="icon"
                            type="button"
                            className="h-7 w-7 rounded text-[#07b8a3] hover:bg-teal-100"
                            onClick={() => handleAdd(item)}
                          >
                            <Plus size={14} />
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
