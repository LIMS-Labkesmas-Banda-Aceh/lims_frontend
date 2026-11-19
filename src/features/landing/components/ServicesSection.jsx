import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  Activity,
  Leaf,
  Microscope,
  FlaskConical,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";

// Impor komponen Dialog dari Shadcn UI
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

// --- DATA LAYANAN LENGKAP ---
const servicesData = [
  {
    id: "patologi",
    icon: Activity,
    title: "Patologi Klinik",
    shortDesc:
      "Pemeriksaan darah, kimia klinik, dan imunologi untuk membantu diagnosis penyakit.",
    fullDesc:
      "Layanan Patologi Klinik kami menyediakan berbagai pemeriksaan sampel biologis (seperti darah dan urine) untuk membantu diagnosis penyakit secara akurat. Pengujian dilakukan oleh tenaga analis profesional dengan peralatan otomatisasi terkini.",
    details: [
      "Hematologi Lengkap & Rutin",
      "Kimia Klinik (Gula darah, Kolesterol, Fungsi Hati/Ginjal)",
      "Imunologi & Serologi",
      "Urinalisa & Pemeriksaan Faeces",
    ],
  },
  {
    id: "kesling",
    icon: Leaf,
    title: "Kesehatan Lingkungan",
    shortDesc:
      "Pengujian kualitas air, udara, dan fisika lingkungan guna memastikan standar baku mutu.",
    fullDesc:
      "Instalasi Kesehatan Lingkungan (Kesling) berfokus pada pengujian parameter lingkungan untuk memastikan keamanan dan kesesuaian dengan baku mutu kesehatan yang ditetapkan pemerintah.",
    details: [
      "Uji Kualitas Air Bersih & Air Minum",
      "Uji Udara Ambien & Kualitas Udara Ruangan",
      "Pengukuran Fisika Lingkungan (Kebisingan, Pencahayaan)",
      "Analisis Kualitas Air Limbah Cair",
    ],
  },
  {
    id: "mikrobiologi",
    icon: Microscope,
    title: "Mikrobiologi",
    shortDesc:
      "Analisis bakteriologi dan deteksi mikroorganisme serta patogen berbahaya.",
    fullDesc:
      "Layanan Mikrobiologi kami melayani kultur dan identifikasi bakteri, serta deteksi virus dan patogen menggunakan metode konvensional hingga biomolekuler untuk keperluan medis dan sanitasi.",
    details: [
      "Bakteriologi Air dan Makanan",
      "Identifikasi Bakteri & Uji Sensitivitas",
      "Pemeriksaan Biomolekuler (PCR)",
      "Pewarnaan Gram & Mikroskopis",
    ],
  },
  {
    id: "kimia",
    icon: FlaskConical,
    title: "Kimia & Toksikologi",
    shortDesc:
      "Pengujian keamanan makanan, minuman, dan deteksi zat kimia berbahaya.",
    fullDesc:
      "Melayani analisis kandungan bahan kimia berbahaya, logam berat, serta bahan tambahan pangan. Layanan ini sangat penting untuk pengawasan keamanan produk konsumsi dan paparan toksikologi.",
    details: [
      "Uji Bahan Tambahan Pangan (BTP)",
      "Analisis Logam Berat (Pb, Hg, Cd, dll)",
      "Toksikologi Lingkungan & Klinis",
      "Uji Residu & Kandungan Bahan Berbahaya",
    ],
  },
];

export const ServicesSection = () => {
  // State untuk mengontrol modal mana yang terbuka
  const [selectedService, setSelectedService] = useState(null);

  return (
    <section id="layanan" className="py-16 bg-gray-50/50">
      <div className="max-w-7xl mx-auto px-6">
        {/* Header Section */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl font-bold text-gray-900 mb-4"
          >
            Layanan Laboratorium Kami
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-gray-500"
          >
            BLKM Banda Aceh menyediakan berbagai layanan pengujian laboratorium
            terstandarisasi untuk kebutuhan klinis maupun lingkungan Anda.
          </motion.p>
        </div>

        {/* Grid Kartu Layanan */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {servicesData.map((service, index) => (
            <motion.div
              key={service.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-lg transition-all duration-300 group flex flex-col h-full"
            >
              <div className="w-12 h-12 rounded-xl bg-teal-50 flex items-center justify-center text-teal-600 mb-5 group-hover:scale-110 group-hover:bg-teal-500 group-hover:text-white transition-all duration-300">
                <service.icon size={24} strokeWidth={2} />
              </div>

              <h3 className="text-lg font-bold text-gray-900 mb-2">
                {service.title}
              </h3>

              <p className="text-sm text-gray-500 leading-relaxed flex-grow">
                {service.shortDesc}
              </p>

              {/* Tombol Selanjutnya / Baca Selengkapnya */}
              <button
                onClick={() => setSelectedService(service)}
                className="mt-6 flex items-center gap-2 text-sm font-bold text-teal-600 group-hover:text-teal-700 transition-colors w-fit"
              >
                Selanjutnya
                <ArrowRight
                  size={16}
                  className="group-hover:translate-x-1 transition-transform"
                />
              </button>
            </motion.div>
          ))}
        </div>
      </div>

      {/* --- MODAL / POPUP DETAIL LAYANAN --- */}
      <Dialog
        open={!!selectedService}
        onOpenChange={(isOpen) => {
          if (!isOpen) setSelectedService(null);
        }}
      >
        <DialogContent className="sm:max-w-md p-0 overflow-hidden border-slate-200 shadow-2xl rounded-2xl">
          {selectedService && (
            <>
              {/* Header Modal Berwarna */}
              <div className="bg-teal-600 p-6 flex items-center gap-4 text-white">
                <div className="bg-white/20 p-3 rounded-xl backdrop-blur-sm">
                  <selectedService.icon size={28} className="text-white" />
                </div>
                <DialogTitle className="text-xl font-bold text-white tracking-wide">
                  {selectedService.title}
                </DialogTitle>
              </div>

              {/* Konten Modal */}
              <div className="p-6">
                <DialogDescription className="text-slate-600 text-[15px] leading-relaxed mb-6">
                  {selectedService.fullDesc}
                </DialogDescription>

                <div className="space-y-3">
                  <h4 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-2">
                    Layanan Uji Meliputi:
                  </h4>
                  {selectedService.details.map((item, idx) => (
                    <div key={idx} className="flex items-start gap-3">
                      <CheckCircle2
                        size={18}
                        className="text-teal-500 shrink-0 mt-0.5"
                      />
                      <span className="text-sm text-slate-600 font-medium">
                        {item}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
};
