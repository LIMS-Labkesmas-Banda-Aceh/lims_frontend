import { useState, useEffect, useMemo } from "react";
import api from "../../../api/axios.js";
import { toast } from "@/components/ui/toast.jsx";
import {
  Save,
  User,
  FlaskConical,
  FileSpreadsheet,
  Loader2,
  Settings2,
  ClipboardList,
  CalendarDays,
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

// --- Helper Toast Adapter ---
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

// --- Reusable Form Components ---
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

const FormSelect = ({ label, options, value, onChange, placeholder }) => (
  <div className="space-y-1.5 w-full">
    {label && (
      <label className="text-sm font-semibold text-slate-700 block">
        {label}
      </label>
    )}
    <Select value={value} onValueChange={onChange}>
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
            fromYear={1920}
            toYear={new Date().getFullYear() + 5}
          />
        </PopoverContent>
      </Popover>
    </div>
  );
};

// --- MAIN COMPONENT ---
export default function RegistrationForm({ onSuccess }) {
  const [loading, setLoading] = useState(false);
  const [masterPemeriksaan, setMasterPemeriksaan] = useState([]);
  const [selectedItems, setSelectedItems] = useState([]);
  const [totalBiaya, setTotalBiaya] = useState(0);

  const [form, setForm] = useState({
    dokter: "",
    alamat_dokter: "",
    no_rekam_medik: "",
    nama_pasien: "",
    nik: "",
    no_sampel_lab: "",
    tgl_lahir: "",
    umur: "",
    jenis_kelamin: "L",
    alamat: "",
    no_kontak: "",
    asal_sampel: "Mandiri",
    status_pembayaran: "berbayar",
    pengirim_instansi: "",
    tgl_pengambilan: "",
    catatan_tambahan: "",
  });

  const [checkingNik, setCheckingNik] = useState(false);
  const [isSampleIdAvailable, setIsSampleIdAvailable] = useState(true);
  const [checkingSampleId, setCheckingSampleId] = useState(false);
  const [sampleIdMessage, setSampleIdMessage] = useState("");

  const [baseSequence, setBaseSequence] = useState("");
  const [lastSampleString, setLastSampleString] = useState("");

  const [lastRmString, setLastRmString] = useState("-");
  const [checkingRm, setCheckingRm] = useState(false);

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const [masterRes, seqRes, rmRes] = await Promise.all([
          api.get("/master/pemeriksaan"),
          api.get("/registrations/next-sample-seq"),
          api.get("/registrations/next-rm"),
        ]);

        if (masterRes.data.success) setMasterPemeriksaan(masterRes.data.data);
        if (seqRes.data.success) {
          setBaseSequence(seqRes.data.next_seq.toString());
          setLastSampleString(seqRes.data.last_sample_string);
        }
        if (rmRes.data.success) {
          setForm((prev) => ({
            ...prev,
            no_rekam_medik: rmRes.data.data.next_rm,
          }));
          setLastRmString(rmRes.data.data.last_rm);
        }
      } catch (err) {
        console.error("Gagal load initial data", err);
        showToast("error", "Gagal", "Gagal memuat data dari server");
      }
    };
    fetchInitialData();
  }, []);

  useEffect(() => {
    if (form.status_pembayaran === "gratis") {
      setTotalBiaya(0);
    } else {
      const total = selectedItems.reduce(
        (sum, item) => sum + Number(item.harga) * item.qty,
        0,
      );
      setTotalBiaya(total);
    }
  }, [selectedItems, form.status_pembayaran]);

  const requiredInstallations = useMemo(() => {
    const codes = selectedItems
      .map((item) => item.kode_sampel || "UMUM")
      .filter(Boolean);

    const uniqueCodes = [...new Set(codes)];
    return uniqueCodes.sort((a, b) =>
      a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" }),
    );
  }, [selectedItems]);

  useEffect(() => {
    const bulan = new Date().getMonth() + 1;
    const tahun = new Date().getFullYear();

    if (requiredInstallations.length > 0 && baseSequence !== "") {
      const startNum = parseInt(baseSequence, 10) || 1;

      const parts = requiredInstallations.map((kode) => {
        const urut = startNum;
        return `${kode} ${urut} ${bulan} ${tahun}`;
      });

      setForm((prev) => ({ ...prev, no_sampel_lab: parts.join(", ") }));
    } else {
      setForm((prev) => ({ ...prev, no_sampel_lab: "" }));
    }
  }, [baseSequence, requiredInstallations]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  useEffect(() => {
    if (form.tgl_lahir) {
      const today = new Date();
      const birthDate = new Date(form.tgl_lahir);

      let age = today.getFullYear() - birthDate.getFullYear();
      const m = today.getMonth() - birthDate.getMonth();

      if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
        age--;
      }

      setForm((prev) => ({ ...prev, umur: Math.max(age, 0) }));
    }
  }, [form.tgl_lahir]);

  const handleCheckNik = async (nikValue) => {
    if (nikValue?.length !== 16) return;
    setCheckingNik(true);
    try {
      const res = await api.get(`/registrations/check-nik/${nikValue}`);
      if (res.data.success) {
        if (res.data.found) {
          const patient = res.data.data;
          setForm((prev) => {
            let calculatedAge = "";
            if (patient.tgl_lahir) {
              const today = new Date();
              const birthDate = new Date(patient.tgl_lahir);
              let age = today.getFullYear() - birthDate.getFullYear();
              const m = today.getMonth() - birthDate.getMonth();
              if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
                age--;
              }
              calculatedAge = Math.max(age, 0);
            }

            return {
              ...prev,
              nama_pasien: patient.nama_pasien || "",
              tgl_lahir: patient.tgl_lahir
                ? new Date(patient.tgl_lahir).toISOString().split("T")[0]
                : "",
              umur: calculatedAge,
              jenis_kelamin: patient.jenis_kelamin || "L",
              alamat: patient.alamat || "",
              no_kontak: patient.no_kontak || "",
              no_rekam_medik: patient.no_rekam_medik || prev.no_rekam_medik,
            };
          });

          showToast(
            "success",
            "Pasien Ditemukan",
            `Data pasien lama ditemukan: ${patient.nama_pasien}`,
          );
        } else {
          setForm((prev) => ({
            ...prev,
            nama_pasien: "",
            tgl_lahir: "",
            umur: "",
            jenis_kelamin: "L",
            alamat: "",
            no_kontak: "",
          }));
          showToast(
            "info",
            "Informasi Pasien",
            "Pasien belum terdaftar. Silakan isi manual.",
          );
        }
      }
    } catch (error) {
      console.error("Gagal cek NIK", error);
    } finally {
      setCheckingNik(false);
    }
  };

  const handleCheckRm = async (rmValue) => {
    if (!rmValue) return;
    setCheckingRm(true);
    try {
      const res = await api.get(`/registrations/check-rm/${rmValue}`);
      if (res.data.success) {
        if (res.data.found) {
          const patient = res.data.data;
          setForm((prev) => {
            let calculatedAge = "";
            if (patient.tgl_lahir) {
              const today = new Date();
              const birthDate = new Date(patient.tgl_lahir);
              let age = today.getFullYear() - birthDate.getFullYear();
              const m = today.getMonth() - birthDate.getMonth();
              if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate()))
                age--;
              calculatedAge = Math.max(age, 0);
            }

            return {
              ...prev,
              nik: patient.nik || "",
              nama_pasien: patient.nama_pasien || "",
              tgl_lahir: patient.tgl_lahir
                ? new Date(patient.tgl_lahir).toISOString().split("T")[0]
                : "",
              umur: calculatedAge,
              jenis_kelamin: patient.jenis_kelamin || "L",
              alamat: patient.alamat || "",
              no_kontak: patient.no_kontak || "",
            };
          });
          showToast(
            "success",
            "Pasien Ditemukan",
            `Data pasien ditemukan dari No. RM: ${patient.nama_pasien}`,
          );
        }
      }
    } catch (error) {
      console.error("Gagal cek RM", error);
    } finally {
      setCheckingRm(false);
    }
  };

  useEffect(() => {
    const checkSampleId = async () => {
      const sampleId = form.no_sampel_lab?.trim();
      if (!sampleId) {
        setIsSampleIdAvailable(true);
        setSampleIdMessage("");
        return;
      }

      setCheckingSampleId(true);
      try {
        const safeId = encodeURIComponent(sampleId);
        const res = await api.get(`/registrations/check-sample-no/${safeId}`);

        if (res.data.available) {
          setIsSampleIdAvailable(true);
          setSampleIdMessage("Semua nomor sampel tersedia ");
        } else {
          setIsSampleIdAvailable(false);
          setSampleIdMessage(
            "Terdapat nomor sampel yang bentrok/sudah digunakan ",
          );
        }
      } catch (error) {
        console.error("Gagal cek nomor sampel", error);
      } finally {
        setCheckingSampleId(false);
      }
    };

    const timeoutId = setTimeout(() => {
      if (form.no_sampel_lab) {
        checkSampleId();
      }
    }, 800);

    return () => clearTimeout(timeoutId);
  }, [form.no_sampel_lab]);

  // Validasi Awal Sebelum Buka Dialog / Submit
  const validateForm = () => {
    if (form.nik && form.nik.length !== 16) {
      showToast(
        "error",
        "Validasi Gagal",
        "NIK harus berjumlah tepat 16 digit!",
      );
      return false;
    }

    if (!isSampleIdAvailable) {
      showToast(
        "error",
        "Validasi Gagal",
        "Nomor Sampel Lab sudah digunakan! Ganti nomor urut start.",
      );
      return false;
    }

    if (checkingSampleId) {
      showToast(
        "info",
        "Verifikasi Sampel",
        "Sedang memverifikasi nomor sampel...",
      );
      return false;
    }

    if (selectedItems.length === 0) {
      showToast(
        "error",
        "Validasi Gagal",
        "Mohon pilih minimal satu jenis pemeriksaan",
      );
      return false;
    }

    if (!baseSequence || baseSequence === "") {
      showToast(
        "error",
        "Validasi Gagal",
        "Mohon isi Nomor Start Urutan Sampel",
      );
      return false;
    }

    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    const payload = {
      ...form,
      items: selectedItems.map((item) => ({ id: item.id, qty: item.qty })),
    };

    Object.keys(payload).forEach((key) => {
      if (payload[key] === "") payload[key] = null;
    });

    try {
      setLoading(true);
      await api.post("/registrations", payload);
      showToast("success", "Berhasil", "Registrasi berhasil dibuat!");
      if (onSuccess) onSuccess();

      const [seqRes, rmRes] = await Promise.all([
        api.get("/registrations/next-sample-seq"),
        api.get("/registrations/next-rm"),
      ]);

      if (seqRes.data.success) {
        setBaseSequence(seqRes.data.next_seq.toString());
        setLastSampleString(seqRes.data.last_sample_string);
      }
      if (rmRes.data.success) {
        setLastRmString(rmRes.data.data.last_rm);
      }

      setForm({
        ...form,
        dokter: "",
        alamat_dokter: "",
        no_rekam_medik: rmRes.data?.data?.next_rm || "",
        nama_pasien: "",
        nik: "",
        no_sampel_lab: "",
        waktu_daftar: new Date().toLocaleTimeString("it-IT", {
          hour: "2-digit",
          minute: "2-digit",
        }),
      });
      setSelectedItems([]);
    } catch (error) {
      console.error(error);
      showToast(
        "error",
        "Gagal",
        error.response?.data?.message || "Gagal menyimpan data",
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
    }).format(num);

  return (
    <Card className="border-slate-200 shadow-sm animate-fade-in bg-white">
      <CardContent className="p-6 md:p-8">
        {/* HEADER */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight">
            Registrasi Pasien Baru
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Lengkapi formulir dan pilih jenis pemeriksaan sesuai SK Retribusi.
          </p>
        </div>

        {/* ASAL SAMPEL & PEMBAYARAN */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 p-5 bg-slate-50 border border-slate-100 rounded-2xl mb-8">
          <FormSelect
            label="Kategori Asal Sampel"
            value={form.asal_sampel}
            onChange={(value) => {
              setForm((prev) => ({
                ...prev,
                asal_sampel: value,
                status_pembayaran:
                  value === "Mandiri" ? "berbayar" : prev.status_pembayaran,
              }));
            }}
            options={[
              { value: "Mandiri", label: "Mandiri (Pasien Umum)" },
              { value: "Rujukan", label: "Rujukan (Faskes / RS / Instansi)" },
            ]}
          />

          {form.asal_sampel === "Rujukan" && (
            <FormSelect
              label="Status Tagihan Pembayaran"
              value={form.status_pembayaran}
              onChange={(value) =>
                handleChange({
                  target: { name: "status_pembayaran", value },
                })
              }
              options={[
                { value: "berbayar", label: "Berbayar (Dikenakan Tarif)" },
                {
                  value: "gratis",
                  label: "Tidak Berbayar (Gratis / Program Khusus)",
                },
              ]}
            />
          )}
        </div>

        <form onSubmit={(e) => e.preventDefault()} className="space-y-10">
          {/* IDENTITAS PASIEN */}
          <div>
            <h3 className="text-base font-bold text-[#07b8a3] mb-4 flex items-center gap-2">
              <User size={18} /> Identitas Pasien
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              <div className="relative">
                <FormInput
                  label="NIK"
                  name="nik"
                  value={form.nik}
                  type="text"
                  required
                  inputMode="numeric"
                  onBlur={(e) => handleCheckNik(e.target.value)}
                  onChange={(e) => {
                    const rawValue = e.target.value;
                    const cleanValue = rawValue.replace(/\D/g, "");
                    if (cleanValue.length <= 16) {
                      handleChange({
                        target: { name: "nik", value: cleanValue },
                      });
                      if (cleanValue.length === 16) {
                        handleCheckNik(cleanValue);
                      }
                    }
                  }}
                  placeholder="16 digit NIK"
                />
                {checkingNik && (
                  <div className="absolute top-[34px] right-3">
                    <Loader2
                      className="animate-spin text-[#07b8a3]"
                      size={18}
                    />
                  </div>
                )}
              </div>
              <div className="relative">
                <FormInput
                  label="No. Rekam Medik (RM)"
                  name="no_rekam_medik"
                  value={form.no_rekam_medik}
                  onChange={handleChange}
                  onBlur={(e) => handleCheckRm(e.target.value)}
                  placeholder="Contoh: 0001"
                />
                <span className="absolute left-0 -top-5 text-[10px] text-[#07b8a3] font-bold tracking-wide">
                  NO. RM TERAKHIR: {lastRmString}
                </span>
                {checkingRm && (
                  <div className="absolute top-[34px] right-3">
                    <Loader2
                      className="animate-spin text-[#07b8a3]"
                      size={18}
                    />
                  </div>
                )}
              </div>
              <FormInput
                label="Dokter Pengirim"
                name="dokter"
                value={form.dokter}
                onChange={handleChange}
                placeholder="Nama Dokter (opsional)"
              />
              <FormInput
                label="Alamat Dokter/Klinik"
                name="alamat_dokter"
                value={form.alamat_dokter}
                onChange={handleChange}
                placeholder="Asal Klinik/RS (opsional)"
              />
              <FormInput
                label="Nama Lengkap Pasien"
                name="nama_pasien"
                value={form.nama_pasien}
                onChange={handleChange}
                required
                placeholder="Nama sesuai KTP"
              />
              <div className="grid grid-cols-2 gap-3">
                <FormDatePicker
                  label="Tgl Lahir"
                  value={form.tgl_lahir}
                  onChange={(dateStr) =>
                    handleChange({
                      target: { name: "tgl_lahir", value: dateStr },
                    })
                  }
                />
                <FormInput
                  label="Umur (Th)"
                  type="number"
                  name="umur"
                  value={form.umur}
                  onChange={handleChange}
                  placeholder="Otomatis"
                />
              </div>
              <FormSelect
                label="Jenis Kelamin"
                value={form.jenis_kelamin}
                onChange={(value) =>
                  handleChange({ target: { name: "jenis_kelamin", value } })
                }
                options={[
                  { value: "L", label: "Laki-laki" },
                  { value: "P", label: "Perempuan" },
                ]}
              />
              <FormInput
                label="No. Kontak / WhatsApp"
                name="no_kontak"
                value={form.no_kontak}
                onChange={handleChange}
                placeholder="08..."
              />
              <div className="lg:col-span-3">
                <FormTextarea
                  label="Alamat Lengkap"
                  name="alamat"
                  value={form.alamat}
                  onChange={handleChange}
                  placeholder="Nama Jalan, Desa, Kecamatan..."
                />
              </div>
            </div>
          </div>

          <hr className="border-slate-100" />

          {/* DATA PEMERIKSAAN */}
          <div>
            <h3 className="text-base font-bold text-[#07b8a3] mb-4 flex items-center gap-2">
              <FlaskConical size={18} /> Pilih Pemeriksaan & Layanan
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
                <Card className="bg-teal-50 border-teal-100 shadow-sm">
                  <CardContent className="p-5">
                    <div>
                      <p className="text-sm font-semibold text-teal-800 mb-1">
                        Total Estimasi Biaya
                      </p>
                      <p className="text-3xl font-extrabold text-[#07b8a3] tracking-tight">
                        {formatRupiah(totalBiaya)}
                      </p>
                    </div>

                    {selectedItems.length > 0 && (
                      <div className="mt-5 pt-4 border-t border-teal-200/50">
                        <p className="text-[10px] uppercase font-bold text-teal-800 mb-2">
                          Rincian Item Terpilih:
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

                <FormInput
                  label="Pengirim/Instansi"
                  name="pengirim_instansi"
                  value={form.pengirim_instansi}
                  onChange={handleChange}
                  placeholder="Isi jika ada surat pengantar instansi"
                />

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

                    {requiredInstallations.length === 0 ? (
                      <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs text-slate-500 text-center italic">
                        Pilih item pemeriksaan untuk melihat preview nomor
                      </div>
                    ) : (
                      <div className="space-y-2 mt-2">
                        <p className="text-[11px] font-medium text-slate-500">
                          Preview {requiredInstallations.length} Tabung Fisik:
                        </p>

                        <div className="flex flex-wrap gap-2">
                          {requiredInstallations.map((kode) => {
                            const startNum = parseInt(baseSequence, 10) || 1;
                            return (
                              <div
                                key={kode}
                                className="bg-teal-50 border border-teal-200 text-teal-800 px-3 py-1.5 rounded-md text-xs font-bold font-mono shadow-sm"
                              >
                                {kode}{" "}
                                <span className="text-[#07b8a3]">
                                  {startNum}
                                </span>{" "}
                                {new Date().getMonth() + 1}{" "}
                                {new Date().getFullYear()}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {form.no_sampel_lab && (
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

          <div>
            <h3 className="text-base font-bold text-slate-600 mb-4 flex items-center gap-2">
              <ClipboardList size={18} className="text-[#07b8a3]" /> Keterangan
              Tambahan
            </h3>
            <div className="lg:col-span-3">
              <FormTextarea
                label="Catatan Tambahan Medis / Lab"
                name="catatan_tambahan"
                value={form.catatan_tambahan}
                onChange={handleChange}
                placeholder="Tulis instruksi khusus atau kondisi pasien saat pendaftaran..."
              />
            </div>
          </div>

          {/* TOMBOL SUBMIT DENGAN ALERT DIALOG */}
          <div className="flex justify-end items-center gap-4 pt-6 border-t border-slate-100">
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
                      Final
                    </>
                  )}
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent className="max-w-md border-slate-200 shadow-xl rounded-2xl">
                <AlertDialogHeader>
                  <AlertDialogTitle className="text-xl text-slate-800">
                    Konfirmasi Registrasi Pasien
                  </AlertDialogTitle>
                  <AlertDialogDescription className="text-slate-600 text-[15px] leading-relaxed">
                    Apakah Anda yakin data pasien{" "}
                    <strong className="text-slate-900">
                      {form.nama_pasien || "tanpa nama"}
                    </strong>{" "}
                    dan rincian item pemeriksaan yang dipilih sudah benar?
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
