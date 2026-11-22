import { useState, useEffect, useMemo } from "react";
import api from "../../../api/axios.js";
import { toast } from "@/components/ui/toast.jsx";
import {
  Save,
  Building2,
  FlaskConical,
  Loader2,
  Settings2,
  ClipboardList,
  CalendarDays,
  Droplets,
  Layers,
  MapPin,
} from "lucide-react";

// --- Shadcn Components ---
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import ExaminationSelector from "@/features/master-pemeriksaan/components/ExaminationSelector.jsx";

const KABUPATEN_ACEH = [
  "Kota Banda Aceh",
  "Kab. Aceh Besar",
  "Kota Sabang",
  "Kab. Pidie",
  "Kab. Pidie Jaya",
  "Kab. Bireuen",
  "Kota Lhokseumawe",
  "Kab. Aceh Utara",
  "Kab. Aceh Timur",
  "Kota Langsa",
  "Kab. Aceh Tamiang",
  "Kab. Bener Meriah",
  "Kab. Aceh Tengah",
  "Kab. Gayo Lues",
  "Kab. Aceh Tenggara",
  "Kab. Aceh Jaya",
  "Kab. Aceh Barat",
  "Kab. Nagan Raya",
  "Kab. Aceh Barat Daya",
  "Kab. Aceh Selatan",
  "Kota Subulussalam",
  "Kab. Aceh Singkil",
  "Kab. Simeulue",
];

// --- Helper Toast Adapter ---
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

// --- Reusable Form Components  ---
const FormInput = ({ label, icon: Icon, type = "text", ...props }) => (
  <div className="space-y-1.5">
    <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
      {Icon && <Icon size={14} className="text-[#07b8a3]" />}
      {label}
    </label>
    <Input
      type={type}
      className="w-full focus-visible:ring-2 focus-visible:ring-[#07b8a3] focus-visible:ring-offset-1"
      {...props}
    />
  </div>
);

const FormSelect = ({
  label,
  options,
  value,
  onChange,
  placeholder,
  disabled = false,
}) => (
  <div className="space-y-1.5 w-full">
    {label && (
      <label className="text-sm font-semibold text-slate-700 block">
        {label}
      </label>
    )}
    <Select value={value} onValueChange={onChange} disabled={disabled}>
      <SelectTrigger className="w-full focus:ring-[#07b8a3] h-10">
        <SelectValue placeholder={placeholder || "Pilih..."} />
      </SelectTrigger>
      <SelectContent>
        {options.map((opt) => (
          <SelectItem key={opt.value} value={opt.value}>
            {opt.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  </div>
);

const FormTextarea = ({ label, ...props }) => (
  <div className="space-y-1.5">
    <label className="text-sm font-semibold text-slate-700">{label}</label>
    <Textarea
      className="min-h-[100px] focus-visible:ring-2 focus-visible:ring-[#07b8a3] focus-visible:ring-offset-1"
      {...props}
    />
  </div>
);

const FormDatePicker = ({ label, value, onChange }) => {
  const dateValue = value ? new Date(value) : undefined;

  return (
    <div className="space-y-1.5 flex flex-col">
      <label className="text-sm font-semibold text-slate-700">{label}</label>
      <Popover>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="outline"
            className={`w-full justify-start text-left font-normal h-10 border-slate-200 focus-visible:ring-2 focus-visible:ring-[#07b8a3] ${
              !value ? "text-slate-500" : "text-slate-800 font-medium"
            }`}
          >
            <CalendarDays className="mr-2 h-4 w-4 text-[#07b8a3]" />
            {value
              ? new Date(value).toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })
              : "Pilih Tanggal"}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            selected={dateValue}
            onSelect={(day) => {
              if (day) {
                const offset = day.getTimezoneOffset();
                const adjusted = new Date(day.getTime() - offset * 60 * 1000);
                onChange(adjusted.toISOString().split("T")[0]);
              } else {
                onChange("");
              }
            }}
            initialFocus
            captionLayout="dropdown"
            fromYear={2020}
            toYear={new Date().getFullYear() + 5}
          />
        </PopoverContent>
      </Popover>
    </div>
  );
};

// --- MAIN COMPONENT ---
export default function KeslingRegistrationForm({ onSuccess }) {
  const [loading, setLoading] = useState(false);
  const [masterPemeriksaan, setMasterPemeriksaan] = useState([]);
  const [selectedItems, setSelectedItems] = useState([]);
  const [kodeSampelIns, setKodeSampelIns] = useState("KL");

  const [baseSequence, setBaseSequence] = useState("");
  const [lastSampleString, setLastSampleString] = useState("");
  const [isSampleIdAvailable, setIsSampleIdAvailable] = useState(true);
  const [checkingSampleId, setCheckingSampleId] = useState(false);
  const [sampleIdMessage, setSampleIdMessage] = useState("");

  const [form, setForm] = useState({
    kategori_kesling: "NON_PPC",
    status_pembayaran: "Berbayar",
    jumlah_sampel: "1",
    nama_pasien: "", // Nama Pelanggan / Perusahaan / Lokasi Survei
    pengirim_instansi: "",
    no_kontak: "",
    kabupaten_kota: "Kota Banda Aceh",
    alamat: "",
    titik_sampling: "",
    tgl_pengambilan: new Date().toISOString().split("T")[0],
    petugas_sampling: "",
    catatan_tambahan: "",
  });

  // Load Master Data & Sequence Nomor Sampel Global
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const [masterRes, seqRes, insRes] = await Promise.all([
          api.get("/master/pemeriksaan"),
          api.get("/registrations/next-sample-seq"),
          api.get("/master/instalasi"),
        ]);

        if (masterRes.data.success) {
          const keslingItems = masterRes.data.data.filter(
            (item) =>
              item.kode_sampel?.toUpperCase() === "KL" ||
              item.nama_instalasi?.toLowerCase().includes("lingkungan"),
          );
          setMasterPemeriksaan(
            keslingItems.length > 0 ? keslingItems : masterRes.data.data,
          );
        }

        if (seqRes.data.success) {
          setBaseSequence(seqRes.data.next_seq.toString());
          setLastSampleString(seqRes.data.last_sample_string);
        }

        if (insRes.data.success) {
          const foundKesling = insRes.data.data.find(
            (i) =>
              i.nama_instalasi?.toLowerCase().includes("lingkungan") ||
              i.kode_sampel?.toUpperCase() === "KL",
          );
          if (foundKesling?.kode_sampel) {
            setKodeSampelIns(foundKesling.kode_sampel.toUpperCase());
          }
        }
      } catch (err) {
        console.error("Gagal load initial data Kesling", err);
        showToast("error", "Gagal", "Gagal memuat data dari server");
      }
    };
    fetchInitialData();
  }, []);

  const qtyBotol = Math.max(1, parseInt(form.jumlah_sampel, 10) || 1);
  const isVektorBpp = form.kategori_kesling === "VEKTOR_BPP";
  const isPetugasWajib =
    form.kategori_kesling === "PPC" || form.kategori_kesling === "VEKTOR_BPP";

  // Generate daftar seluruh nomor sampel untuk preview & validasi bentrok
  const generatedSamplesPreview = useMemo(() => {
    if (!baseSequence) return [];
    const startNum = parseInt(baseSequence, 10) || 1;
    const bulan = new Date().getMonth() + 1;
    const tahun = new Date().getFullYear();

    const list = [];
    for (let i = 0; i < qtyBotol; i++) {
      list.push(`${kodeSampelIns} ${startNum + i} ${bulan} ${tahun}`);
    }
    return list;
  }, [baseSequence, qtyBotol, kodeSampelIns]);

  // Cek ketersediaan seluruh nomor sampel di DB
  useEffect(() => {
    const checkAllSampleIds = async () => {
      if (generatedSamplesPreview.length === 0) {
        setIsSampleIdAvailable(true);
        setSampleIdMessage("");
        return;
      }

      setCheckingSampleId(true);
      try {
        const joinedStr = generatedSamplesPreview.join(", ");
        const safeId = encodeURIComponent(joinedStr);
        const res = await api.get(`/registrations/check-sample-no/${safeId}`);

        if (res.data.available) {
          setIsSampleIdAvailable(true);
          setSampleIdMessage(
            qtyBotol > 1
              ? `Semua ${qtyBotol} nomor sampel tersedia`
              : "Nomor sampel tersedia",
          );
        } else {
          setIsSampleIdAvailable(false);
          setSampleIdMessage(
            "Terdapat nomor sampel yang bentrok / sudah digunakan",
          );
        }
      } catch (error) {
        console.error("Gagal cek nomor sampel", error);
      } finally {
        setCheckingSampleId(false);
      }
    };

    const timeoutId = setTimeout(() => {
      checkAllSampleIds();
    }, 700);

    return () => clearTimeout(timeoutId);
  }, [generatedSamplesPreview, qtyBotol]);

  // Kalkulasi Biaya
  const biayaPerSampel = useMemo(() => {
    return selectedItems.reduce(
      (sum, item) => sum + Number(item.harga) * item.qty,
      0,
    );
  }, [selectedItems]);

  const isGratis = form.status_pembayaran?.toLowerCase() === "gratis";

  const totalBiayaKeseluruhan = isGratis ? 0 : biayaPerSampel * qtyBotol;

  const handleKategoriChange = (value) => {
    setForm((prev) => ({
      ...prev,
      kategori_kesling: value,
      // Vektor BPP otomatis diset Gratis (program/surveilans)
      status_pembayaran:
        value === "VEKTOR_BPP" ? "Gratis" : prev.status_pembayaran,
    }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const validateForm = () => {
    if (!form.nama_pasien.trim()) {
      showToast(
        "error",
        "Validasi Gagal",
        isVektorBpp
          ? "Nama Lokasi / Sasaran Survei Vektor wajib diisi!"
          : "Nama Pelanggan / Perusahaan / Depot wajib diisi!",
      );
      return false;
    }

    if (isPetugasWajib && !form.petugas_sampling.trim()) {
      showToast(
        "error",
        "Validasi Gagal",
        isVektorBpp
          ? "Nama Petugas Survei / Penangkap Vektor wajib diisi!"
          : "Nama Petugas Pengambil Sampel wajib diisi untuk kategori PPC!",
      );
      return false;
    }

    if (!isSampleIdAvailable) {
      showToast(
        "error",
        "Validasi Gagal",
        "Nomor Sampel Lab bentrok! Silakan ubah Start Nomor Urut.",
      );
      return false;
    }

    if (checkingSampleId) {
      showToast(
        "info",
        "Verifikasi Sampel",
        "Sedang memverifikasi ketersediaan nomor sampel...",
      );
      return false;
    }

    if (selectedItems.length === 0) {
      showToast(
        "error",
        "Validasi Gagal",
        "Mohon pilih minimal satu parameter pengujian Kesling!",
      );
      return false;
    }

    if (!baseSequence) {
      showToast(
        "error",
        "Validasi Gagal",
        "Mohon isi Start Nomor Urut Sampel!",
      );
      return false;
    }

    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    const payload = {
      ...form,
      jumlah_sampel: qtyBotol,
      start_seq: parseInt(baseSequence, 10),
      kode_sampel_instalasi: kodeSampelIns,
      items: selectedItems.map((item) => ({ id: item.id, qty: item.qty })),
    };

    Object.keys(payload).forEach((key) => {
      if (payload[key] === "") payload[key] = null;
    });

    try {
      setLoading(true);
      const res = await api.post("/registrations/kesling", payload);
      showToast(
        "success",
        "Berhasil",
        res.data?.message ||
          `Registrasi ${qtyBotol} sampel Kesling berhasil dibuat!`,
      );
      if (onSuccess) onSuccess();
    } catch (error) {
      console.error("Gagal simpan Kesling:", error);
      showToast(
        "error",
        "Gagal Menyimpan",
        error.response?.data?.message || "Terjadi kesalahan pada server.",
      );
    } finally {
      setLoading(false);
    }
  };

  const renderHighlightedSequence = (str) => {
    if (
      !str ||
      str === "Belum ada data registrasi" ||
      str === "Error memuat data terakhir"
    ) {
      return str;
    }

    const samples = str.split(",").map((s) => s.trim());
    return samples.map((sample, sIndex) => {
      const parts = sample.split(" ");
      if (parts.length >= 3) {
        const seqIndex = parts.length - 3;
        return (
          <span key={sIndex}>
            {sIndex > 0 && ", "}
            {parts.map((part, pIndex) => (
              <span key={pIndex}>
                {pIndex === seqIndex ? (
                  <span className="text-black font-black mx-0.5">{part}</span>
                ) : (
                  <span className="text-slate-600">{part}</span>
                )}
                {pIndex < parts.length - 1 && " "}
              </span>
            ))}
          </span>
        );
      }
      return (
        <span key={sIndex}>
          {sIndex > 0 && ", "}
          {sample}
        </span>
      );
    });
  };

  const formatRupiah = (num) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(num || 0);

  return (
    <Card className="border-slate-200 shadow-sm animate-fade-in bg-white">
      <CardContent className="p-6 md:p-8">
        {/* HEADER */}
        <div className="mb-6 flex items-start gap-3">
          <div className="p-3 bg-teal-50 text-[#07b8a3] rounded-xl border border-teal-100 shrink-0">
            <Droplets size={26} />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-800 tracking-tight">
              Kesehatan Lingkungan
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Pendaftaran sampel Air, Makanan &amp; Vektor (Kategori NON-PPC,
              PPC, dan Vektor BPP) dengan dukungan multi-sampel otomatis.
            </p>
          </div>
        </div>

        {/* KATEGORI LAYANAN, PEMBAYARAN & JUMLAH SAMPEL */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 p-5 bg-slate-50 border border-slate-100 rounded-2xl mb-8">
          <FormSelect
            label="Kategori Pemeriksaan Kesling"
            value={form.kategori_kesling}
            onChange={handleKategoriChange}
            options={[
              { value: "NON_PPC", label: "NON-PPC (Sampel Diantar Mandiri)" },
              { value: "PPC", label: "PPC (Pengambilan Petugas Contoh)" },
              { value: "VEKTOR_BPP", label: "Vektor BPP (Survei / Lapangan)" },
            ]}
          />

          <FormSelect
            label="Status Tagihan Pembayaran"
            value={form.status_pembayaran}
            disabled={isVektorBpp}
            onChange={(value) =>
              setForm((prev) => ({ ...prev, status_pembayaran: value }))
            }
            options={[
              {
                value: "Berbayar",
                label: "Berbayar (Dikenakan Tarif PNBP)",
              },
              {
                value: "Gratis",
                label: "Tidak Berbayar (Gratis / Program Khusus)",
              },
            ]}
          />

          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
              <Layers size={14} className="text-[#07b8a3]" />
              {isVektorBpp ? "Jumlah Sampel Vektor" : "Jumlah Botol / Sampel"}
            </label>
            <div className="flex items-center gap-2.5">
              <Input
                type="text"
                inputMode="numeric"
                value={form.jumlah_sampel}
                onChange={(e) => {
                  const val = e.target.value.replace(/\D/g, "");
                  setForm((prev) => ({ ...prev, jumlah_sampel: val }));
                }}
                onBlur={() => {
                  if (
                    !form.jumlah_sampel ||
                    parseInt(form.jumlah_sampel, 10) < 1
                  ) {
                    setForm((prev) => ({ ...prev, jumlah_sampel: "1" }));
                  }
                }}
                className="w-24 text-center font-bold focus-visible:ring-[#07b8a3]"
              />
              <span className="text-xs text-slate-500 leading-snug">
                Otomatis menerbitkan <strong>{qtyBotol}</strong> LHU terpisah
                &amp; 1 notifikasi WA.
              </span>
            </div>
          </div>
        </div>

        <form onSubmit={(e) => e.preventDefault()} className="space-y-10">
          {/* IDENTITAS PELANGGAN & DETAIL SAMPEL */}
          <div>
            <h3 className="text-base font-bold text-[#07b8a3] mb-4 flex items-center gap-2">
              <Building2 size={18} />{" "}
              {isVektorBpp
                ? "Identitas Lokasi Survei & Detail Sampel Vektor"
                : "Identitas Pelanggan & Detail Sampel"}
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              <FormInput
                label={
                  isVektorBpp
                    ? "Nama Lokasi / Sasaran Survei *"
                    : "Nama Pelanggan / Perusahaan / Depot *"
                }
                name="nama_pasien"
                value={form.nama_pasien}
                onChange={handleChange}
                required
                placeholder={
                  isVektorBpp
                    ? "Contoh: Desa Cot Gapu / Wilayah Kerja Puskesmas X"
                    : "Contoh: Depot Air Tirta / PT. Aceh Jaya"
                }
              />

              <FormInput
                label="Instansi / Dinas Pengirim"
                name="pengirim_instansi"
                value={form.pengirim_instansi}
                onChange={handleChange}
                placeholder="Contoh: Dinkes / Puskesmas (opsional)"
              />

              <FormInput
                label="No. Kontak / WhatsApp"
                name="no_kontak"
                value={form.no_kontak}
                onChange={handleChange}
                placeholder="08..."
              />

              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                  <MapPin size={14} className="text-[#07b8a3]" />
                  Asal Kabupaten / Kota / Wilayah Sampel
                </label>
                <Input
                  type="text"
                  name="kabupaten_kota"
                  list="kabupaten-aceh-list"
                  value={form.kabupaten_kota}
                  onChange={handleChange}
                  placeholder="Pilih atau ketik nama wilayah..."
                  className="w-full focus-visible:ring-2 focus-visible:ring-[#07b8a3] focus-visible:ring-offset-1"
                />
                <datalist id="kabupaten-aceh-list">
                  {KABUPATEN_ACEH.map((kab) => (
                    <option key={kab} value={kab} />
                  ))}
                </datalist>
              </div>

              <FormDatePicker
                label={
                  isVektorBpp
                    ? "Tanggal Penangkapan / Pengambilan"
                    : "Tanggal Pengambilan Sampel"
                }
                value={form.tgl_pengambilan}
                onChange={(dateStr) =>
                  setForm((prev) => ({ ...prev, tgl_pengambilan: dateStr }))
                }
              />

              <FormInput
                label={
                  isVektorBpp
                    ? "Titik Penangkapan / Koordinat / Habitat"
                    : "Titik Sampling / Lokasi Pengambilan"
                }
                name="titik_sampling"
                value={form.titik_sampling}
                onChange={handleChange}
                placeholder={
                  isVektorBpp
                    ? "Contoh: Genangan Air / Rumah Warga / Kandang"
                    : "Contoh: Kran Outlet Depot / Sumur Bor"
                }
              />

              <div className="lg:col-span-3">
                <FormInput
                  label={
                    isVektorBpp
                      ? "Petugas Survei / Penangkap Vektor *"
                      : form.kategori_kesling === "PPC"
                        ? "Petugas Pengambil Sampel (PPC) *"
                        : "Petugas / Pengantar Sampel"
                  }
                  name="petugas_sampling"
                  value={form.petugas_sampling}
                  onChange={handleChange}
                  required={isPetugasWajib}
                  placeholder={
                    isVektorBpp
                      ? "Wajib isi nama petugas tim vektor"
                      : form.kategori_kesling === "PPC"
                        ? "Wajib isi nama petugas PPC"
                        : "Nama pengantar sampel (opsional)"
                  }
                />
              </div>

              <div className="lg:col-span-3">
                <FormTextarea
                  label="Alamat Lengkap Pelanggan / Lokasi Sampling"
                  name="alamat"
                  value={form.alamat}
                  onChange={handleChange}
                  placeholder="Nama Jalan, Gampong, Kecamatan..."
                />
              </div>
            </div>
          </div>

          <hr className="border-slate-100" />

          {/* DATA PEMERIKSAAN KESLING */}
          <div>
            <h3 className="text-base font-bold text-[#07b8a3] mb-4 flex items-center gap-2">
              <FlaskConical size={18} /> Pilih Parameter Pengujian Kesling
            </h3>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <ExaminationSelector
                  masterData={masterPemeriksaan}
                  selectedItems={selectedItems}
                  onChange={setSelectedItems}
                />
              </div>

              <div className="space-y-4 flex flex-col">
                {/* RINGKASAN BIAYA */}
                <Card className="bg-teal-50 border-teal-100 shadow-sm">
                  <CardContent className="p-5">
                    <div>
                      <p className="text-sm font-semibold text-teal-800 mb-1">
                        Total Estimasi Biaya ({qtyBotol} Sampel)
                      </p>
                      <p className="text-3xl font-extrabold text-[#07b8a3] tracking-tight">
                        {formatRupiah(totalBiayaKeseluruhan)}
                      </p>
                      {qtyBotol > 1 && !isGratis && (
                        <p className="text-xs text-teal-700 mt-1">
                          ({formatRupiah(biayaPerSampel)} / sampel × {qtyBotol}{" "}
                          sampel)
                        </p>
                      )}
                    </div>

                    {selectedItems.length > 0 && (
                      <div className="mt-5 pt-4 border-t border-teal-200/50">
                        <p className="text-[10px] uppercase font-bold text-teal-800 mb-2">
                          Parameter per Sampel:
                        </p>
                        <ul className="space-y-1.5 max-h-40 overflow-y-auto custom-scrollbar pr-2">
                          {selectedItems.map((item) => (
                            <li
                              key={item.id}
                              className="text-xs text-teal-900 flex justify-between border-b border-teal-100/50 pb-1.5 last:border-0 items-center"
                            >
                              <span
                                className="truncate w-[55%] font-medium"
                                title={item.nama_pemeriksaan}
                              >
                                {item.nama_pemeriksaan}
                              </span>
                              <div className="flex gap-2 items-center">
                                <span className="font-bold text-[10px] bg-white px-1.5 py-0.5 rounded border border-teal-200 text-teal-700">
                                  x{item.qty}
                                </span>
                                <span className="font-mono font-semibold text-teal-700">
                                  {
                                    formatRupiah(item.harga * item.qty).split(
                                      ",",
                                    )[0]
                                  }
                                </span>
                              </div>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* PANEL GENERATE NOMOR SAMPEL TERPUSAT */}
                <Card className="shadow-sm border-slate-200 mt-2">
                  <CardContent className="p-5 space-y-4">
                    <label className="text-sm font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-2">
                      <Settings2 size={16} className="text-[#07b8a3]" />
                      Konfigurasi Nomor Sampel
                    </label>

                    <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 shadow-sm">
                      <p className="text-[10px] text-amber-700 font-bold uppercase mb-1 tracking-wide">
                        Riwayat Nomor Terakhir:
                      </p>
                      <p className="text-xs font-mono font-medium wrap-break-word leading-tight flex flex-wrap text-slate-700">
                        {renderHighlightedSequence(lastSampleString)}
                      </p>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-semibold text-slate-600">
                        Start Nomor Urut Baru
                      </label>
                      <Input
                        type="text"
                        inputMode="numeric"
                        className="font-bold focus-visible:ring-[#07b8a3] h-10"
                        value={baseSequence}
                        onChange={(e) =>
                          setBaseSequence(e.target.value.replace(/\D/g, ""))
                        }
                        placeholder="Ubah angka urutan jika perlu..."
                      />
                    </div>

                    {generatedSamplesPreview.length > 0 && (
                      <div className="space-y-2 mt-2">
                        <p className="text-[11px] font-medium text-slate-500">
                          Preview {qtyBotol} Nomor Sampel Fisik:
                        </p>

                        <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto custom-scrollbar">
                          {generatedSamplesPreview.map((sampleCode) => (
                            <div
                              key={sampleCode}
                              className="bg-teal-50 border border-teal-200 text-teal-800 px-2.5 py-1 rounded-md text-xs font-bold font-mono shadow-sm"
                            >
                              {sampleCode}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {generatedSamplesPreview.length > 0 && (
                      <div className="flex flex-col pt-2 border-t border-slate-100">
                        <span
                          className={`text-xs font-medium flex items-center gap-1.5 ${
                            isSampleIdAvailable
                              ? "text-emerald-600"
                              : "text-red-600"
                          }`}
                        >
                          {checkingSampleId ? (
                            <>
                              <Loader2 size={12} className="animate-spin" />
                              Memeriksa ketersediaan DB...
                            </>
                          ) : (
                            sampleIdMessage
                          )}
                        </span>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>

          <hr className="border-slate-100" />

          {/* KETERANGAN TAMBAHAN */}
          <div>
            <h3 className="text-base font-bold text-slate-600 mb-4 flex items-center gap-2">
              <ClipboardList size={18} className="text-[#07b8a3]" /> Keterangan
              Tambahan
            </h3>
            <FormTextarea
              label="Catatan Tambahan Sampel / Laboratorium"
              name="catatan_tambahan"
              value={form.catatan_tambahan}
              onChange={handleChange}
              placeholder="Tulis catatan khusus untuk petugas kasir atau analis lab..."
            />
          </div>

          {/* TOMBOL SUBMIT DENGAN ALERT DIALOG */}
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 pt-6 border-t border-slate-100">
            <div className="text-xs text-slate-500">
              Alur:{" "}
              {isGratis ? (
                <span className="font-bold text-purple-700">
                  Gratis → Masuk Data Pelanggan → Klik &quot;Teruskan ke
                  Lab&quot;
                </span>
              ) : (
                <span className="font-bold text-emerald-700">
                  Berbayar → Konfirmasi Kasir → Otomatis Masuk Antrean Lab
                </span>
              )}
            </div>

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  type="button"
                  disabled={loading}
                  onClick={(e) => {
                    if (!validateForm()) {
                      e.preventDefault();
                    }
                  }}
                  className="bg-[#07b8a3] hover:bg-[#058172] text-white px-8 h-12 rounded-xl font-bold text-sm shadow-md transition-all w-full md:w-auto"
                >
                  {loading ? (
                    <>
                      <Loader2 size={18} className="animate-spin mr-2" />{" "}
                      Menyimpan Data...
                    </>
                  ) : (
                    <>
                      <Save size={18} className="mr-2" /> Simpan Registrasi
                      Kesling ({qtyBotol} Sampel)
                    </>
                  )}
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent className="max-w-md border-slate-200 shadow-xl rounded-2xl">
                <AlertDialogHeader>
                  <AlertDialogTitle className="text-xl text-slate-800">
                    Konfirmasi Registrasi Kesling
                  </AlertDialogTitle>
                  <AlertDialogDescription className="text-slate-600 text-[15px] leading-relaxed">
                    Sistem akan membuat{" "}
                    <strong className="text-slate-900">
                      {qtyBotol} nomor registrasi &amp; sampel terpisah
                    </strong>{" "}
                    atas nama{" "}
                    <strong className="text-slate-900">
                      {form.nama_pasien || "pelanggan"}
                    </strong>{" "}
                    ({form.kategori_kesling}). Lanjutkan?
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel className="font-bold border-slate-200">
                    Batal
                  </AlertDialogCancel>
                  <AlertDialogAction
                    onClick={handleSubmit}
                    className="bg-[#07b8a3] hover:bg-[#058172] text-white font-bold"
                  >
                    Ya, Simpan Registrasi
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
