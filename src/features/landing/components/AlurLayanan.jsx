import React from "react";
import { motion } from "framer-motion";
import {
  ClipboardCheck,
  Syringe,
  Microscope,
  UserCheck,
  FileDown,
} from "lucide-react";

const alurSteps = [
  {
    id: 1,
    title: "Pendaftaran",
    description: "Lakukan registrasi di pelayanan dan selesaikan administrasi.",
    icon: ClipboardCheck,
  },
  {
    id: 2,
    title: "Pengambilan Sampel",
    description:
      "Petugas ahli kami akan mengambil sampel fisik Anda di Ruang Sampling.",
    icon: Syringe,
  },
  {
    id: 3,
    title: "Uji Laboratorium",
    description:
      "Sampel dianalisis oleh tim ahli di laboratorium menggunakan peralatan standar modern.",
    icon: Microscope,
  },
  {
    id: 4,
    title: "Validasi Dokter",
    description:
      "Hasil uji diverifikasi oleh analis dan divalidasi oleh Dokter Penanggung Jawab.",
    icon: UserCheck,
  },
  {
    id: 5,
    title: "Hasil Selesai ",
    description:
      "Laporan Hasil Uji (LHU) akan dikirimkan secara otomatis ke nomor WhatsApp, dan dapat diunduh secara online.",
    icon: FileDown,
  },
];

export default function AlurLayanan() {
  return (
    <section id="alur-layanan" className="py-16 bg-white relative">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-3xl font-bold text-gray-900 mb-4"
          >
            Alur Pelayanan
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-gray-500"
          >
            Proses pelayanan kami dirancang untuk memberikan kemudahan,
            kecepatan, dan hasil pengujian yang akurat sesuai standar kesehatan.
          </motion.p>
        </div>

        {/* Timeline Container */}
        <div className="relative">
          {/* Garis Penghubung */}
          <div className="hidden lg:block absolute top-[36px] left-[10%] right-[10%] h-0.5 bg-gray-100 -z-10">
            <motion.div
              initial={{ width: 0 }}
              whileInView={{ width: "100%" }}
              viewport={{ once: true }}
              transition={{ duration: 1.5, ease: "easeInOut", delay: 0.2 }}
              className="h-full bg-teal-500"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
            {alurSteps.map((step, index) => (
              <motion.div
                key={step.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="relative flex flex-col items-center text-center group"
              >
                {/* Nomor Urut Mobile (Garis Vertikal) */}
                {index !== alurSteps.length - 1 && (
                  <div className="lg:hidden absolute top-20 bottom-[-32px] left-1/2 w-0.5 -translate-x-1/2 bg-gray-100 -z-10" />
                )}

                {/* Ikon Lingkaran */}
                <div className="w-16 h-16 md:w-20 md:h-20 rounded-2xl flex items-center justify-center bg-white border border-gray-100 shadow-sm transition-all duration-300 group-hover:shadow-md group-hover:border-teal-100 group-hover:-translate-y-1 mb-5 relative z-10">
                  {/* Angka Penanda */}
                  <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold text-white shadow-sm bg-teal-500">
                    {step.id}
                  </div>

                  <div className="p-3 rounded-xl bg-gray-50/50 group-hover:bg-teal-50/50 transition-colors">
                    <step.icon
                      strokeWidth={2}
                      className="w-7 h-7 md:w-8 md:h-8 text-gray-400 group-hover:text-teal-600 transition-colors"
                    />
                  </div>
                </div>

                {/* Teks Konten */}
                <h3 className="text-base md:text-lg font-bold text-gray-900 mb-2 transition-colors">
                  {step.title}
                </h3>
                <p className="text-sm text-gray-500 leading-relaxed max-w-[220px]">
                  {step.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
