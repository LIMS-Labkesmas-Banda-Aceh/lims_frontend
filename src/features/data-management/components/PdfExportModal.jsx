import React from "react";
import {
  FileText,
  X,
  Search,
  Download,
  Filter,
  Calendar as CalendarIcon,
} from "lucide-react";

// Import komponen Shadcn UI
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";

export default function PdfExportModal({
  showPdfModal,
  setShowPdfModal,
  pdfFilter,
  setPdfFilter,
  months,
  availableYears,
  paramSearch,
  setParamSearch,
  isDropdownOpen,
  setIsDropdownOpen,
  filteredDropdownOptions,
  onGeneratePDF,
}) {
  const handleExport = () => {
    setShowPdfModal(false);
    onGeneratePDF();
  };

  // Mendapatkan label teks bulan berdasarkan angka bulan dari props `months`
  const selectedMonthLabel =
    months.find((m) => m.value === pdfFilter.month)?.label || "";

  return (
    <Dialog open={showPdfModal} onOpenChange={setShowPdfModal}>
      <DialogContent className="sm:max-w-md p-0 overflow-hidden bg-white border-0 shadow-2xl rounded-2xl">
        {/* HEADER */}
        <DialogHeader className="px-6 py-4 border-b border-gray-100 bg-gray-50/50">
          <DialogTitle className="font-bold text-gray-800 flex items-center gap-2 text-lg">
            <FileText size={20} className="text-[#07b8a3]" /> Pengaturan Rekap
            PDF
          </DialogTitle>
        </DialogHeader>

        {/* BODY */}
        <div className="p-6 space-y-6">
          {/* 1. FILTER PARAMETER UJI */}
          <div className="relative z-20">
            <label className="text-xs font-bold text-gray-500 uppercase mb-2 flex items-center gap-1.5">
              <Filter size={14} className="text-[#07b8a3]" /> Filter Parameter
              Uji
            </label>
            <div className="relative">
              <Input
                type="text"
                placeholder="Cari parameter (misal: Narkoba...)"
                value={paramSearch}
                onChange={(e) => {
                  setParamSearch(e.target.value);
                  setIsDropdownOpen(true);
                  if (pdfFilter.parameter)
                    setPdfFilter({ ...pdfFilter, parameter: "" });
                }}
                onFocus={() => setIsDropdownOpen(true)}
                onBlur={() => setIsDropdownOpen(false)}
                className="pl-10 pr-10 h-11 bg-white focus-visible:ring-[#07b8a3]"
              />
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              {/* Tombol Clear (X) */}
              {paramSearch && (
                <button
                  onMouseDown={(e) => {
                    e.preventDefault();
                    setParamSearch("");
                    setPdfFilter({ ...pdfFilter, parameter: "" });
                    setIsDropdownOpen(true);
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-red-500 transition-colors"
                  title="Hapus filter parameter"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            {/* Dropdown Options List */}
            {isDropdownOpen && (
              <ul className="absolute z-30 w-full mt-1.5 bg-white border border-gray-200 rounded-xl shadow-lg max-h-48 overflow-y-auto animate-fade-in divide-y divide-gray-50">
                {filteredDropdownOptions.length > 0 ? (
                  filteredDropdownOptions.map((param, index) => (
                    <li
                      key={index}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        setPdfFilter({ ...pdfFilter, parameter: param });
                        setParamSearch(param);
                        setIsDropdownOpen(false);
                      }}
                      className="px-4 py-3 text-sm font-medium text-gray-700 hover:bg-[#07b8a3]/10 hover:text-[#07b8a3] cursor-pointer transition-colors flex items-center gap-2"
                    >
                      <div className="w-1.5 h-1.5 rounded-full bg-[#07b8a3] shrink-0"></div>
                      <span className="truncate">{param}</span>
                    </li>
                  ))
                ) : (
                  <li className="px-4 py-4 text-sm text-gray-400 italic text-center bg-gray-50/50 rounded-xl">
                    Parameter tidak ditemukan.
                  </li>
                )}
              </ul>
            )}
          </div>

          <div className="h-px w-full bg-gray-100"></div>

          {/* 2. TIPE REKAPITULASI WAKTU (Radio Group) */}
          <div className="relative z-10">
            <label className="block text-xs font-bold text-gray-500 uppercase mb-3">
              Tipe Waktu Laporan
            </label>
            <RadioGroup
              value={pdfFilter.type}
              onValueChange={(val) => setPdfFilter({ ...pdfFilter, type: val })}
              className="flex flex-col gap-2.5"
            >
              {[
                { id: "month", label: "Per Bulan & Tahun" },
                { id: "year", label: "Per Tahun Saja" },
                { id: "all", label: "Semua Waktu (All Time)" },
              ].map((item) => (
                <label
                  key={item.id}
                  className={`flex items-center gap-3 p-3 border rounded-xl cursor-pointer transition-all ${
                    pdfFilter.type === item.id
                      ? "border-[#07b8a3] bg-[#07b8a3]/5 shadow-sm"
                      : "border-gray-200 hover:bg-gray-50"
                  }`}
                >
                  <RadioGroupItem
                    value={item.id}
                    id={item.id}
                    className="text-[#07b8a3] border-gray-300 data-[state=checked]:border-[#07b8a3] data-[state=checked]:text-[#07b8a3]"
                  />
                  <span
                    className={`text-sm font-semibold ${pdfFilter.type === item.id ? "text-[#07b8a3]" : "text-gray-700"}`}
                  >
                    {item.label}
                  </span>
                </label>
              ))}
            </RadioGroup>
          </div>

          {/* 3. DYNAMIC SELECTORS (KALENDER / TAHUN) */}
          {pdfFilter.type !== "all" && (
            <div className="animate-fade-in pt-1">
              {/* Jika memilih "Per Bulan & Tahun", gunakan Popover + Calendar */}
              {pdfFilter.type === "month" && (
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-gray-500 uppercase">
                    Pilih Bulan & Tahun
                  </label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={`w-full justify-start text-left font-normal h-11 border-gray-200 focus-visible:ring-[#07b8a3] ${
                          !pdfFilter.month
                            ? "text-gray-400"
                            : "text-gray-800 font-semibold"
                        }`}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4 text-[#07b8a3]" />
                        {pdfFilter.month && pdfFilter.year ? (
                          `${selectedMonthLabel} ${pdfFilter.year}`
                        ) : (
                          <span>Pilih Tanggal dari Kalender</span>
                        )}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        // Set tampilan awal kalender ke tahun & bulan yang sedang tersimpan
                        selected={new Date(pdfFilter.year, pdfFilter.month - 1)}
                        onSelect={(date) => {
                          if (date) {
                            // Extract bulan dan tahun dari tanggal yang diklik
                            setPdfFilter({
                              ...pdfFilter,
                              month: date.getMonth() + 1,
                              year: date.getFullYear(),
                            });
                          }
                        }}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              )}

              {/* Jika memilih "Per Tahun Saja", tetap gunakan Select agar lebih ringkas */}
              {pdfFilter.type === "year" && (
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-gray-500 uppercase">
                    Pilih Tahun
                  </label>
                  <Select
                    value={pdfFilter.year.toString()}
                    onValueChange={(val) =>
                      setPdfFilter({ ...pdfFilter, year: Number(val) })
                    }
                  >
                    <SelectTrigger className="h-11 bg-white focus:ring-[#07b8a3]">
                      <SelectValue placeholder="Pilih Tahun" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableYears.map((y) => (
                        <SelectItem key={y} value={y.toString()}>
                          {y}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>
          )}
        </div>

        {/* FOOTER */}
        <DialogFooter className="px-6 py-4 bg-gray-50 border-t border-gray-100 sm:justify-end gap-3">
          <Button
            variant="ghost"
            onClick={() => setShowPdfModal(false)}
            className="text-gray-500 hover:text-gray-700 font-bold h-10 px-6"
          >
            Batal
          </Button>
          <Button
            onClick={handleExport}
            className="bg-[#07b8a3] hover:bg-[#058172] text-white font-bold h-10 px-6 shadow-md transition-colors"
          >
            <Download size={16} className="mr-2" /> Export PDF
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
