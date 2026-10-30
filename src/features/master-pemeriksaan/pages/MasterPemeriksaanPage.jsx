import React, { useState, useEffect, useMemo } from "react";
import api from "../../../api/axios.js";
import { toast } from "react-toastify";
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  Database,
  Loader2,
  Filter,
  ArrowUpDown,
  FileText,
  Package,
  Settings,
} from "lucide-react";

import { expandConfig } from "../utils/referenceConfig.js";
import InstalasiModal from "../components/InstalasiModal";
import PemeriksaanModal from "../components/PemeriksaanModal";

// Komponen Shadcn UI
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function MasterPemeriksaan() {
  const [data, setData] = useState([]);
  const [instalasiList, setInstalasiList] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filter & Pagination
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedInstalasiFilter, setSelectedInstalasiFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [sortConfig, setSortConfig] = useState({
    key: "nama_pemeriksaan",
    direction: "asc",
  });

  // Modal Pemeriksaan State
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);

  // Modal Instalasi State
  const [showInstalasiModal, setShowInstalasiModal] = useState(false);
  const [isEditingInstalasi, setIsEditingInstalasi] = useState(false);
  const [instalasiSubmitLoading, setInstalasiSubmitLoading] = useState(false);
  const [instalasiForm, setInstalasiForm] = useState({
    id: null,
    kode_instalasi: "",
    nama_instalasi: "",
    kode_sampel: "",
  });

  const [formData, setFormData] = useState({
    id: null,
    tipe: "tunggal",
    instalasi_id: "",
    kategori: "",
    nama_pemeriksaan: "",
    harga: "",
    satuan: "",
    nilai_rujukan: "",
    deskripsi_rujukan: "",
    metode: "",
  });

  const [parameters, setParameters] = useState([]);

  useEffect(() => {
    fetchData();
    fetchInstalasi();
  }, []);

  const fetchInstalasi = async () => {
    try {
      const res = await api.get("/master/instalasi");
      if (res.data.success) setInstalasiList(res.data.data);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await api.get("/master/pemeriksaan");
      if (res.data.success) setData(res.data.data);
    } catch (error) {
      toast.error("Gagal mengambil data pemeriksaan");
    } finally {
      setLoading(false);
    }
  };

  const activeInstalasiFilters = useMemo(() => {
    const activeIds = [
      ...new Set(data.map((item) => item.instalasi_id).filter(Boolean)),
    ];
    let filters = activeIds
      .map((id) => instalasiList.find((i) => i.id === id))
      .filter(Boolean);
    filters.sort((a, b) => {
      if (!a.kode_sampel) return 1;
      if (!b.kode_sampel) return -1;
      return a.kode_sampel.localeCompare(b.kode_sampel, undefined, {
        numeric: true,
        sensitivity: "base",
      });
    });
    return filters;
  }, [data, instalasiList]);

  const categoriesList = useMemo(
    () => [...new Set(data.map((item) => item.kategori).filter(Boolean))],
    [data],
  );

  const processedData = useMemo(() => {
    let filtered = data;
    if (selectedInstalasiFilter !== "")
      filtered = filtered.filter(
        (item) => item.instalasi_id === selectedInstalasiFilter,
      );
    if (searchTerm) {
      const lowerTerm = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (item) =>
          item.nama_pemeriksaan.toLowerCase().includes(lowerTerm) ||
          item.kategori.toLowerCase().includes(lowerTerm) ||
          (item.nama_instalasi &&
            item.nama_instalasi.toLowerCase().includes(lowerTerm)) ||
          (item.metode && item.metode.toLowerCase().includes(lowerTerm)),
      );
    }
    if (sortConfig.key) {
      filtered.sort((a, b) => {
        const valA = a[sortConfig.key] || "";
        const valB = b[sortConfig.key] || "";
        if (valA < valB) return sortConfig.direction === "asc" ? -1 : 1;
        if (valA > valB) return sortConfig.direction === "asc" ? 1 : -1;
        return 0;
      });
    }
    return filtered;
  }, [data, selectedInstalasiFilter, searchTerm, sortConfig]);

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = processedData.slice(indexOfFirstItem, indexOfLastItem);

  const formatRupiahDisplay = (num) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(num);

  const addParameter = () =>
    setParameters([
      ...parameters,
      {
        parameter_name: "",
        satuan: "",
        nilai_rujukan: "",
        deskripsi_rujukan: "",
        metode: "",
      },
    ]);

  const updateParameter = (index, field, value) => {
    const newParams = [...parameters];
    newParams[index][field] = value;
    setParameters(newParams);
  };

  const removeParameter = (index) =>
    setParameters(parameters.filter((_, i) => i !== index));

  const handleSort = (key) =>
    setSortConfig({
      key,
      direction:
        sortConfig.key === key && sortConfig.direction === "asc"
          ? "desc"
          : "asc",
    });

  const handleAddNew = () => {
    setIsEditing(false);
    const prefilledInstalasiId =
      selectedInstalasiFilter === "Semua"
        ? ""
        : instalasiList.find((i) => i.id === selectedInstalasiFilter)?.id || "";
    setFormData({
      id: null,
      tipe: "tunggal",
      instalasi_id: prefilledInstalasiId,
      kategori: "",
      nama_pemeriksaan: "",
      harga: "",
      satuan: "",
      nilai_rujukan: "",
      deskripsi_rujukan: "",
      metode: "",
    });
    setParameters([]);
    setShowModal(true);
  };

  const handleEdit = async (item) => {
    try {
      const res = await api.get(`/master/pemeriksaan/${item.id}/detail`);
      if (res.data.success) {
        const fullData = res.data.data;
        setIsEditing(true);
        setFormData({
          id: fullData.id,
          tipe: fullData.tipe || "tunggal",
          instalasi_id: fullData.instalasi_id || "",
          kategori: fullData.kategori,
          nama_pemeriksaan: fullData.nama_pemeriksaan,
          harga: fullData.harga,
          satuan: fullData.satuan || "",
          nilai_rujukan: fullData.nilai_rujukan || "",
          deskripsi_rujukan: fullData.deskripsi_rujukan || "",
          metode: fullData.metode || "",
        });
        if (fullData.tipe === "paket" && fullData.parameters)
          setParameters(fullData.parameters);
        else setParameters([]);
        setShowModal(true);
      }
    } catch (error) {
      toast.error("Gagal mengambil detail parameter pemeriksaan");
    }
  };

  const handleDelete = async (id, nama) => {
    if (!confirm(`Yakin ingin menghapus "${nama}"?`)) return;
    try {
      await api.delete(`/master/pemeriksaan/${id}`);
      toast.success("Data berhasil dihapus");
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || "Gagal menghapus data");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitLoading(true);
    const payload = {
      ...formData,
      parameters: formData.tipe === "paket" ? parameters : [],
    };

    try {
      if (isEditing) {
        await api.put(
          `/master/pemeriksaan/${formData.id}/with-parameters`,
          payload,
        );
        toast.success("Data berhasil diperbarui");
      } else {
        await api.post("/master/pemeriksaan/with-parameters", payload);
        toast.success("Data berhasil ditambahkan");
      }
      setShowModal(false);
      fetchData();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Terjadi kesalahan saat menyimpan",
      );
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleInstalasiSubmit = async (e) => {
    e.preventDefault();
    setInstalasiSubmitLoading(true);
    try {
      if (isEditingInstalasi) {
        await api.put(`/master/instalasi/${instalasiForm.id}`, instalasiForm);
        toast.success("Instalasi berhasil diperbarui");
      } else {
        await api.post("/master/instalasi", instalasiForm);
        toast.success("Instalasi baru berhasil ditambahkan");
      }
      setInstalasiForm({
        id: null,
        kode_instalasi: "",
        nama_instalasi: "",
        kode_sampel: "",
      });
      setIsEditingInstalasi(false);
      fetchInstalasi();
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || "Gagal menyimpan instalasi");
    } finally {
      setInstalasiSubmitLoading(false);
    }
  };

  const renderNilaiRujukan = (item) => {
    if (item.tipe === "paket")
      return (
        <span className="text-xs italic text-gray-400 flex items-center gap-1">
          <Package size={12} /> Multi nilai
        </span>
      );

    if (item.deskripsi_rujukan)
      return (
        <span className="text-[13px] text-gray-700 font-medium">
          {item.deskripsi_rujukan}
        </span>
      );

    if (!item.nilai_rujukan)
      return <span className="text-gray-400 text-sm">-</span>;

    try {
      const config = expandConfig(item.nilai_rujukan);
      if (config.jenis === "teks")
        return (
          <span className="text-[13px] text-gray-700">{config.teks_bebas}</span>
        );
      if (config.jenis === "kualitatif")
        return (
          <span className="text-[13px] text-emerald-700">
            Normal: {config.kualitatif.normal}
          </span>
        );
      return (
        <Badge
          variant="outline"
          className="text-[12px] text-gray-700 bg-gray-50/50 border-gray-200 font-mono font-medium rounded"
        >
          {config.kuantitatif.umum.min || "-"} -{" "}
          {config.kuantitatif.umum.max || "-"}
        </Badge>
      );
    } catch {
      return (
        <span className="text-[13px] text-gray-700">{item.nilai_rujukan}</span>
      );
    }
  };

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      {/* HEADER PAGE */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <Database className="text-[#07b8a3]" /> Master Data Laboratorium
          </h2>
          <p className="text-gray-500 text-sm mt-1">
            Kelola data jenis pemeriksaan dan instalasi/departemen laboratorium.
          </p>
        </div>
        <div className="flex items-center gap-3 w-full md:w-auto">
          <Button
            variant="outline"
            onClick={() => {
              setInstalasiForm({
                id: null,
                kode_instalasi: "",
                nama_instalasi: "",
                kode_sampel: "",
              });
              setIsEditingInstalasi(false);
              setShowInstalasiModal(true);
            }}
            className="flex-1 md:flex-none border-gray-300 text-gray-700 font-semibold h-11 px-5 shadow-sm"
          >
            <Settings size={18} className="mr-2" /> Kelola Instalasi
          </Button>
          <Button
            onClick={handleAddNew}
            className="flex-1 md:flex-none bg-[#07b8a3] hover:bg-[#058172] text-white font-semibold h-11 px-5 shadow-md transition-colors"
          >
            <Plus size={18} className="mr-2" /> Tambah Pemeriksaan
          </Button>
        </div>
      </div>

      {/* FILTER AND SEARCH BAR */}
      <div className="bg-white p-1 rounded-2xl shadow-sm border border-gray-100">
        <div className="p-4 pb-0">
          <div className="relative mb-4">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <Input
              type="text"
              placeholder="Cari nama pemeriksaan, kategori, instalasi, atau metode..."
              className="pl-10 h-12 bg-gray-50 focus-visible:ring-[#07b8a3] rounded-xl text-sm"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>
        </div>
        <div className="flex items-center gap-2 overflow-x-auto px-4 pb-4 custom-scrollbar">
          <Filter size={16} className="text-gray-400 shrink-0 mr-2" />
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setSelectedInstalasiFilter("");
              setCurrentPage(1);
            }}
            className={`whitespace-nowrap h-9 rounded-lg font-medium border ${
              selectedInstalasiFilter === ""
                ? "bg-[#07b8a3]/10 border-[#07b8a3]/30 text-[#07b8a3] hover:bg-[#07b8a3]/20"
                : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50"
            }`}
          >
            SEMUA
          </Button>
          {activeInstalasiFilters.map((inst) => (
            <Button
              key={inst.id}
              variant="outline"
              size="sm"
              onClick={() => {
                setSelectedInstalasiFilter(inst.id);
                setCurrentPage(1);
              }}
              className={`whitespace-nowrap h-9 rounded-lg font-medium border flex items-center gap-2 ${
                selectedInstalasiFilter === inst.id
                  ? "bg-[#07b8a3]/10 border-[#07b8a3]/30 text-[#07b8a3] hover:bg-[#07b8a3]/20"
                  : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50"
              }`}
            >
              <span
                className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                  selectedInstalasiFilter === inst.id
                    ? "bg-[#07b8a3] text-white"
                    : "bg-gray-100 text-gray-500"
                }`}
              >
                {inst.kode_sampel}
              </span>
              {inst.nama_instalasi.toUpperCase()}
            </Button>
          ))}
        </div>
      </div>

      {/* DATA TABLE - Diperbarui agar lebih responsif untuk scroll */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {/* Tambahan custom-scrollbar dan padding bawah agar scrollbar mudah diraih */}
        <div className="overflow-x-auto custom-scrollbar pb-2">
          {/* min-w-[1100px] memaksa tabel melebarkan kolom agar tidak berdesakan di layar kecil */}
          <Table className="min-w-[1100px] w-full">
            <TableHeader className="bg-gray-50/80">
              <TableRow>
                <TableHead
                  className="px-4 py-4 cursor-pointer hover:bg-gray-100 text-gray-600 font-semibold h-auto whitespace-nowrap w-[200px]"
                  onClick={() => handleSort("nama_pemeriksaan")}
                >
                  <div className="flex items-center gap-2">
                    Nama Pemeriksaan{" "}
                    <ArrowUpDown size={14} className="text-gray-400" />
                  </div>
                </TableHead>
                <TableHead className="px-4 py-4 text-gray-600 font-semibold h-auto whitespace-nowrap">
                  Tipe
                </TableHead>
                <TableHead className="px-4 py-4 text-gray-600 font-semibold h-auto whitespace-nowrap">
                  Instalasi
                </TableHead>
                <TableHead className="px-4 py-4 text-gray-600 font-semibold h-auto whitespace-nowrap">
                  Kategori
                </TableHead>
                <TableHead className="px-4 py-4 text-gray-600 font-semibold h-auto whitespace-nowrap">
                  Satuan
                </TableHead>
                <TableHead className="px-4 py-4 text-gray-600 font-semibold h-auto min-w-[180px]">
                  Nilai Rujukan / Deskripsi
                </TableHead>
                <TableHead className="px-4 py-4 text-gray-600 font-semibold h-auto whitespace-nowrap">
                  Metode
                </TableHead>
                <TableHead className="px-4 py-4 text-gray-600 font-semibold h-auto text-right whitespace-nowrap">
                  Harga
                </TableHead>
                <TableHead className="px-4 py-4 text-gray-600 font-semibold h-auto text-center sticky right-0 bg-gray-50/80 z-10 w-[100px] shadow-[-4px_0_10px_-4px_rgba(0,0,0,0.05)]">
                  Aksi
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell
                    colSpan={9}
                    className="text-center py-16 text-gray-400 h-32"
                  >
                    <Loader2
                      className="animate-spin mb-3 mx-auto text-[#07b8a3]"
                      size={24}
                    />
                    <span className="font-medium">Memuat data...</span>
                  </TableCell>
                </TableRow>
              ) : currentItems.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={9}
                    className="text-center py-16 text-gray-400 font-medium h-32"
                  >
                    Tidak ada data ditemukan.
                  </TableCell>
                </TableRow>
              ) : (
                currentItems.map((item) => (
                  <TableRow
                    key={item.id}
                    className="hover:bg-[#07b8a3]/5 transition-colors"
                  >
                    <TableCell className="px-4 py-3 align-top font-bold text-gray-800">
                      {item.nama_pemeriksaan}
                    </TableCell>
                    <TableCell className="px-4 py-3 align-top">
                      {item.tipe === "paket" ? (
                        <Badge
                          variant="outline"
                          className="bg-purple-50 text-purple-700 border-purple-200 gap-1 rounded-md px-2 py-0.5 font-medium whitespace-nowrap"
                        >
                          <Package size={12} /> Paket
                        </Badge>
                      ) : (
                        <Badge
                          variant="outline"
                          className="bg-blue-50 text-blue-700 border-blue-200 gap-1 rounded-md px-2 py-0.5 font-medium whitespace-nowrap"
                        >
                          <FileText size={12} /> Tunggal
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="px-4 py-3 align-top">
                      {item.nama_instalasi ? (
                        <Badge
                          variant="outline"
                          className="bg-emerald-50 text-emerald-700 border-emerald-200 rounded font-medium whitespace-nowrap"
                        >
                          {item.kode_sampel}
                        </Badge>
                      ) : (
                        "-"
                      )}
                    </TableCell>
                    <TableCell className="px-4 py-3 align-top">
                      <Badge
                        variant="secondary"
                        className="bg-gray-100 text-gray-600 rounded text-[11px] font-medium hover:bg-gray-200 whitespace-nowrap"
                      >
                        {item.kategori}
                      </Badge>
                    </TableCell>
                    <TableCell className="px-4 py-3 align-top text-gray-600">
                      {item.tipe === "paket"
                        ? `${item.total_parameters || 0} param`
                        : item.satuan || "-"}
                    </TableCell>
                    <TableCell className="px-4 py-3 align-top">
                      {renderNilaiRujukan(item)}
                    </TableCell>
                    <TableCell className="px-4 py-3 align-top text-gray-600">
                      {item.metode || "-"}
                    </TableCell>
                    <TableCell className="px-4 py-3 align-top font-mono font-bold text-[#058172] text-right whitespace-nowrap">
                      {formatRupiahDisplay(item.harga)}
                    </TableCell>
                    <TableCell className="px-4 py-3 align-top sticky right-0 bg-white group-hover:bg-[#f2fcfa] transition-colors shadow-[-4px_0_10px_-4px_rgba(0,0,0,0.05)]">
                      <div className="flex justify-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleEdit(item)}
                          className="h-8 w-8 text-yellow-600 hover:text-yellow-700 hover:bg-yellow-50 rounded-lg"
                        >
                          <Edit2 size={16} />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() =>
                            handleDelete(item.id, item.nama_pemeriksaan)
                          }
                          className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg"
                        >
                          <Trash2 size={16} />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      <InstalasiModal
        isOpen={showInstalasiModal}
        onClose={() => setShowInstalasiModal(false)}
        instalasiList={instalasiList}
        instalasiForm={instalasiForm}
        setInstalasiForm={setInstalasiForm}
        isEditingInstalasi={isEditingInstalasi}
        setIsEditingInstalasi={setIsEditingInstalasi}
        onSubmit={handleInstalasiSubmit}
        loading={instalasiSubmitLoading}
        onEdit={(inst) => {
          setIsEditingInstalasi(true);
          setInstalasiForm({
            id: inst.id,
            kode_instalasi: inst.kode_instalasi,
            nama_instalasi: inst.nama_instalasi,
            kode_sampel: inst.kode_sampel,
          });
        }}
        onDelete={async (id, nama) => {
          if (!confirm(`Hapus instalasi "${nama}"?`)) return;
          try {
            await api.delete(`/master/instalasi/${id}`);
            toast.success("Instalasi berhasil dihapus");
            fetchInstalasi();
            fetchData();
          } catch (error) {
            toast.error(
              error.response?.data?.message || "Gagal menghapus instalasi",
            );
          }
        }}
      />

      <PemeriksaanModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        isEditing={isEditing}
        formData={formData}
        setFormData={setFormData}
        instalasiList={instalasiList}
        categoriesList={categoriesList}
        parameters={parameters}
        addParameter={addParameter}
        updateParameter={updateParameter}
        removeParameter={removeParameter}
        onSubmit={handleSubmit}
        submitLoading={submitLoading}
      />
    </div>
  );
}
