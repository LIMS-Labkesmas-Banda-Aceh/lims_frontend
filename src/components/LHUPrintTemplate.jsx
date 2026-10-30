import React, { useState, useEffect } from "react";
import kopMailImg from "../assets/kop_mail.png";
import QRCode from "react-qr-code";
import api from "../api/axios";
import { formatDate } from "../utils/dateHelper";
import { getDisplayRefRange, smartAnalyzeResult } from "../utils/testAnalyzer";

// Helper untuk membersihkan tanda kutip berlebih dari string
const cleanText = (val) => {
  if (val === null || val === undefined) return "-";
  let str = String(val).trim();
  str = str.replace(/^["']|["']$/g, "");
  return str === "" ? "-" : str;
};

// Helper format Tanggal Lahir & Umur (menggunakan kolom umur dari schema registrations)
function formatTglLahirDanUmur(tglLahirStr, umurVal) {
  if (!tglLahirStr && !umurVal) return "-";

  let formattedDate = "-";
  if (tglLahirStr) {
    const birthDate = new Date(tglLahirStr);
    if (!isNaN(birthDate.getTime())) {
      const day = String(birthDate.getDate()).padStart(2, "0");
      const month = String(birthDate.getMonth() + 1).padStart(2, "0");
      const year = birthDate.getFullYear();
      formattedDate = `${day} - ${month} - ${year}`;
    }
  }

  let umurText = "";
  if (umurVal !== undefined && umurVal !== null && umurVal !== "") {
    if (tglLahirStr) {
      const birthDate = new Date(tglLahirStr);
      const today = new Date();
      let months = today.getMonth() - birthDate.getMonth();
      let days = today.getDate() - birthDate.getDate();

      if (days < 0) {
        months -= 1;
        const prevMonth = new Date(today.getFullYear(), today.getMonth(), 0);
        days += prevMonth.getDate();
      }
      if (months < 0) {
        months += 12;
      }

      umurText = `${umurVal} Tahun ${months} Bulan ${days} Hari`;
    } else {
      umurText = `${umurVal} Tahun`;
    }
  } else if (tglLahirStr) {
    const birthDate = new Date(tglLahirStr);
    const today = new Date();
    let years = today.getFullYear() - birthDate.getFullYear();
    let months = today.getMonth() - birthDate.getMonth();
    let days = today.getDate() - birthDate.getDate();

    if (days < 0) {
      months -= 1;
      const prevMonth = new Date(today.getFullYear(), today.getMonth(), 0);
      days += prevMonth.getDate();
    }
    if (months < 0) {
      years -= 1;
      months += 12;
    }
    umurText = `${years} Tahun ${months} Bulan ${days} Hari`;
  }

  return `${formattedDate} / ${umurText}`;
}

// --- UI/UX RENDERER KHUSUS LHU ---
const renderLhuReference = (test, gender) => {
  if (
    test.deskripsi_rujukan &&
    test.deskripsi_rujukan.trim() !== "" &&
    !test.deskripsi_rujukan.trim().startsWith("{") &&
    !test.deskripsi_rujukan.toLowerCase().includes("lihat parameter")
  ) {
    const text = test.deskripsi_rujukan.trim();

    if (text.includes("|")) {
      return (
        <div className="text-left inline-block text-[11px] leading-relaxed">
          {text.split("|").map((item, idx) => (
            <div key={idx}>{cleanText(item)}</div>
          ))}
        </div>
      );
    }

    const formattedText = text
      .replace(
        /(\s*)(Normal\s*:|Risiko\s*:|Tinggi\s*:|Borderline\s*:|Rendah\s*:)/gi,
        "\n$2",
      )
      .trim();

    return (
      <div className="text-left inline-block text-[11px] leading-relaxed whitespace-pre-line">
        {cleanText(formattedText)}
      </div>
    );
  }

  return getDisplayRefRange(test, gender);
};
// ---------------------------------

export default function LHUPrintTemplate({ data }) {
  const [appSettings, setAppSettings] = useState({
    signatureMode: "qr",
    kodeLaboratorium: "",
    useKopSurat: true,
  });

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await api.get("/settings");
        if (res.data.success) {
          setAppSettings({
            signatureMode: res.data.data.signature_mode || "qr",
            kodeLaboratorium: res.data.data.kode_laboratorium || "-",
            useKopSurat: res.data.data.use_kop_surat !== "false",
          });
        }
      } catch (error) {
        console.error("Gagal mengambil pengaturan LHU", error);
      }
    };
    fetchSettings();
  }, []);

  if (!data) return null;

  const extractTestCategory = () => {
    if (data.tests && data.tests.length > 0) {
      const firstParentName = data.tests[0].pemeriksaan_name;
      if (firstParentName && firstParentName.trim() !== "") {
        return firstParentName.toUpperCase();
      }
    }

    if (!data.jenis_pemeriksaan) return "PEMERIKSAAN LABORATORIUM";
    return data.jenis_pemeriksaan
      .replace(/\(\d+\)/g, "")
      .replace(/,/g, " & ")
      .trim()
      .toUpperCase();
  };

  const masterCategoryName = cleanText(extractTestCategory());
  const validatorName = cleanText(
    data.validator || "dr. Uzi Mardha Phoenna, Sp.PK",
  );

  // Murni mengambil Kode Laboratorium dari UI Setting (appSettings)
  const displayKodeLab = cleanText(appSettings.kodeLaboratorium || "-");

  const qrValidationData = JSON.stringify({
    rs: "BLKM Banda Aceh",
    reg: data.no_reg,
    lab_id: data.no_sampel_lab,
    pasien: cleanText(data.nama_pasien),
    status: "VALIDATED",
    verifikator: cleanText(data.verifikator || "-"),
    validator: validatorName,
    date: data.validated_at || new Date().toISOString(),
  });

  const formatTimeStr = (dateString) => {
    if (!dateString) return "-";
    const dateObj = new Date(dateString);
    if (!isNaN(dateObj.getTime())) {
      return dateObj.toLocaleTimeString("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
      });
    }
    return "-";
  };

  return (
    <div className="lhu-print font-sans text-black max-w-[21cm] mx-auto print:w-full print:max-w-none relative p-2 print:p-0">
      {/* CSS KHUSUS MEDIA PRINT: AGAR THEAD DIULANG OTOMATIS DI SETIAP HALAMAN SAAT CETAK */}
      <style>{`
        @media print {
          thead.print-header { display: table-header-group !important; }
          tbody.print-body { display: table-row-group !important; }
          .break-inside-avoid { page-break-inside: avoid !important; }
        }
      `}</style>

      <table className="w-full border-collapse">
        {/* HEADER KOP + BIODATA PASIEN (BUNGKUS THEAD UNTUK REPEATING HEADER MULTI-PAGE) */}
        <thead className="print-header hidden print:table-header-group">
          <tr>
            <td className="pb-2">
              {/* HEADER KOP SURAT */}
              {appSettings.useKopSurat && (
                <div className="flex justify-between items-center mb-2">
                  <img
                    src={kopMailImg}
                    alt="Kop Surat"
                    className="w-full max-h-28 object-contain"
                    onError={(e) => {
                      e.target.style.display = "none";
                    }}
                  />
                </div>
              )}

              {!appSettings.useKopSurat && <div className="pt-6"></div>}

              <h3 className="text-center font-bold text-base mb-2 mt-2">
                LAPORAN HASIL PEMERIKSAAN LABORATORIUM
              </h3>

              {/* INFO PASIEN TABLE */}
              <div className="grid grid-cols-2 gap-6 text-xs mb-3">
                {/* TABEL KIRI */}
                <table className="w-full">
                  <tbody>
                    <tr>
                      <td className="w-28 align-top pb-1">Dokter</td>
                      <td className="w-2 align-top pb-1 px-1">:</td>
                      <td className="align-top pb-1">
                        {cleanText(data.dokter)}
                      </td>
                    </tr>
                    <tr>
                      <td className="w-28 align-top pb-1">Alamat Dokter</td>
                      <td className="w-2 align-top pb-1 px-1">:</td>
                      <td className="align-top pb-1">
                        {cleanText(data.alamat_dokter)}
                      </td>
                    </tr>
                    {/* Nama Pasien tanpa font-bold */}
                    <tr>
                      <td className="align-top pb-1">Nama Pasien</td>
                      <td className="align-top pb-1 px-1">:</td>
                      <td className="align-top pb-1">
                        {cleanText(data.nama_pasien)}
                      </td>
                    </tr>
                    {/* Format Gabungan Tgl.Lahir / Umur */}
                    <tr>
                      <td className="align-top pb-1 whitespace-nowrap">
                        Tgl.Lahir / Umur
                      </td>
                      <td className="align-top pb-1 px-1">:</td>
                      <td className="align-top pb-1">
                        {formatTglLahirDanUmur(data.tgl_lahir, data.umur)}
                      </td>
                    </tr>
                    <tr>
                      <td className="align-top pb-1">Jenis Kelamin</td>
                      <td className="align-top pb-1 px-1">:</td>
                      <td className="align-top pb-1">
                        {data.jenis_kelamin === "L"
                          ? "Laki-laki"
                          : data.jenis_kelamin === "P"
                            ? "Perempuan"
                            : data.jenis_kelamin || "-"}
                      </td>
                    </tr>
                    <tr>
                      <td className="align-top pb-1">NIK</td>
                      <td className="align-top pb-1 px-1">:</td>
                      <td className="align-top pb-1">{cleanText(data.nik)}</td>
                    </tr>
                    <tr>
                      <td className="align-top pb-1">No. HP/Telepon</td>
                      <td className="align-top pb-1 px-1">:</td>
                      <td className="align-top pb-1">
                        {cleanText(data.no_kontak || data.no_telepon)}
                      </td>
                    </tr>
                    <tr>
                      <td className="align-top">Alamat Pasien</td>
                      <td className="align-top px-1">:</td>
                      <td className="align-top">{cleanText(data.alamat)}</td>
                    </tr>
                  </tbody>
                </table>

                {/* TABEL KANAN */}
                <table className="w-full">
                  <tbody>
                    <tr>
                      <td className="w-36 align-top pb-1">No. Registrasi</td>
                      <td className="w-2 align-top pb-1 px-1">:</td>
                      <td className="align-top pb-1">
                        {cleanText(data.no_reg)}
                      </td>
                    </tr>
                    <tr>
                      <td className="align-top pb-1">No. Rekam Medik</td>
                      <td className="align-top pb-1 px-1">:</td>
                      <td className="align-top pb-1">
                        {cleanText(data.no_rekam_medik)}
                      </td>
                    </tr>
                    {/* Kode Laboratorium murni UI Setting & tanpa font-bold */}
                    <tr>
                      <td className="align-top pb-1 whitespace-nowrap">
                        Kode Laboratorium
                      </td>
                      <td className="align-top pb-1 px-1">:</td>
                      <td className="align-top pb-1">{displayKodeLab}</td>
                    </tr>
                    <tr>
                      <td className="align-top pb-1 whitespace-nowrap">
                        Jenis Spesimen/Sampel
                      </td>
                      <td className="align-top pb-1 px-1">:</td>
                      <td className="align-top pb-1">
                        {cleanText(data.jenis_spesimen)}
                      </td>
                    </tr>
                    <tr>
                      <td className="align-top pb-1 whitespace-nowrap">
                        Kondisi Sampel
                      </td>
                      <td className="align-top pb-1 px-1">:</td>
                      <td className="align-top pb-1">
                        {cleanText(data.kondisi_sampel)}
                      </td>
                    </tr>
                    <tr>
                      <td className="align-top pb-1 whitespace-nowrap">
                        Kode Spesimen/Sampel
                      </td>
                      <td className="align-top pb-1 px-1">:</td>
                      <td className="align-top pb-1">
                        {cleanText(data.no_sampel_lab)}
                      </td>
                    </tr>
                    <tr>
                      <td className="align-top pb-1">Tgl/Jam Daftar</td>
                      <td className="align-top pb-1 px-1">:</td>
                      <td className="align-top pb-1">
                        {formatDate(data.tgl_daftar)} -{" "}
                        {formatTimeStr(data.waktu_daftar)} WIB
                      </td>
                    </tr>
                    <tr>
                      <td className="align-top pb-1">Jam Terima/Sampling</td>
                      <td className="align-top pb-1 px-1">:</td>
                      <td className="align-top pb-1">
                        {data.waktu_pengambilan
                          ? formatTimeStr(data.waktu_pengambilan) + " WIB"
                          : "-"}
                      </td>
                    </tr>
                    <tr>
                      <td className="align-top">Jam Terbit Hasil</td>
                      <td className="align-top px-1">:</td>
                      <td className="align-top">
                        {data.validated_at
                          ? formatTimeStr(data.validated_at) + " WIB"
                          : "Belum terbit"}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </td>
          </tr>
        </thead>

        {/* BODY HASIL PEMERIKSAAN & FOOTER TTD */}
        <tbody className="print-body">
          <tr>
            <td>
              {/* HASIL TABLE */}
              <table className="w-full border-collapse border border-black text-xs mb-4">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="border border-black p-1.5 text-left">
                      JENIS PEMERIKSAAN
                    </th>
                    <th className="border border-black p-1.5 text-center w-20">
                      HASIL
                    </th>
                    <th className="border border-black p-1.5 text-center w-48">
                      NILAI RUJUKAN
                    </th>
                    <th className="border border-black p-1.5 text-center w-20">
                      SATUAN
                    </th>
                    <th className="border border-black p-1.5 text-center w-28">
                      METODE
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="bg-gray-50/50 print:bg-gray-50">
                    <td className="border border-black px-2 py-1 font-bold uppercase text-left tracking-wide">
                      {masterCategoryName}
                    </td>
                    <td className="border border-black px-2 py-1"></td>
                    <td className="border border-black px-2 py-1"></td>
                    <td className="border border-black px-2 py-1"></td>
                    <td className="border border-black px-2 py-1"></td>
                  </tr>
                  {data.tests &&
                    data.tests.map((test, idx) => {
                      const patientGender = data.jenis_kelamin || "L";
                      const status = smartAnalyzeResult(
                        test.nilai,
                        test,
                        patientGender,
                      );
                      const isAbnormal = status !== "normal" && test.nilai;

                      return (
                        <tr
                          key={idx}
                          className="break-inside-avoid page-break-inside-avoid"
                        >
                          <td className="border border-black p-1.5">
                            {cleanText(test.parameter_name)}
                          </td>
                          <td className="border border-black p-1.5 text-center font-bold">
                            {cleanText(test.nilai)}
                            {isAbnormal && (
                              <span
                                className="text-red-600 ml-1 font-extrabold"
                                title="Hasil Abnormal"
                              >
                                *
                              </span>
                            )}
                          </td>
                          <td className="border border-black p-1.5 text-center align-middle">
                            {renderLhuReference(test, patientGender)}
                          </td>
                          <td className="border border-black p-1.5 text-center">
                            {cleanText(test.satuan)}
                          </td>
                          <td className="border border-black p-1.5 text-center text-[10px] uppercase">
                            {cleanText(test.metode)}
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>

              {/* FOOTER TTD & QR CODE */}
              <div className="flex w-full justify-between break-inside-avoid page-break-inside-avoid mt-4">
                {/* KIRI: INFO VALIDATOR */}
                <div className="text-xs mb-4">
                  <table>
                    <tbody>
                      <tr>
                        <td className="pr-4 whitespace-nowrap">Pemeriksa</td>
                        <td>: {cleanText(data.pemeriksa)}</td>
                      </tr>
                      <tr>
                        <td className="pr-4 whitespace-nowrap">Verifikator</td>
                        <td>: {cleanText(data.verifikator)}</td>
                      </tr>
                      <tr>
                        <td className="pr-4 whitespace-nowrap">Validator</td>
                        <td>
                          : {cleanText(data.validator || "Belum divalidasi")}
                        </td>
                      </tr>
                      <tr>
                        <td className="pr-4 whitespace-nowrap">
                          Tanggal Validasi
                        </td>
                        <td>
                          :{" "}
                          {data.validated_at
                            ? formatDate(data.validated_at)
                            : "-"}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* KANAN: KOTAK TTD */}
                <div className="flex flex-col items-center justify-center text-center w-60 text-xs">
                  <p>
                    Aceh Besar,{" "}
                    {data.validated_at
                      ? formatDate(data.validated_at)
                      : new Date().toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        })}
                    <br />
                    Dokter Penanggung Jawab
                  </p>

                  <div className="py-1">
                    {appSettings.signatureMode === "qr" ? (
                      <QRCode
                        value={qrValidationData}
                        size={80}
                        level="M"
                        style={{
                          height: "auto",
                          maxWidth: "100%",
                          width: "100%",
                        }}
                      />
                    ) : (
                      <div className="h-16 w-full"></div>
                    )}
                  </div>

                  {appSettings.signatureMode === "qr" && (
                    <span className="text-[8px] text-gray-400 mb-0.5 block">
                      Dokumen ini ditandatangani secara elektronik
                    </span>
                  )}
                  <p className="font-bold text-xs underline">{validatorName}</p>
                </div>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
