import React from "react";
import { motion } from "framer-motion";
import { HelpCircle } from "lucide-react";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqData = [
  {
    question: "Apa itu LIMS Labkesmas Banda Aceh?",
    answer:
      "LIMS (Laboratory Information Management System) adalah sistem layanan digital terpadu milik BLKM Banda Aceh. Sistem ini dirancang untuk mempermudah pelayanan laboratorium mulai dari proses pendaftaran, pelacakan status sampel, hingga penerbitan hasil pengujian secara elektronik.",
  },
  {
    question: "Bagaimana cara mengecek status sampel saya?",
    answer:
      "Anda dapat dengan mudah memantau progres pengujian dengan mengunjungi menu 'Cek Status' di website ini. Cukup masukkan Nomor Registrasi dan NIK Anda, lalu sistem akan menampilkan status sampel secara real-time.",
  },
  {
    question: "Bagaimana cara mendapatkan dokumen hasil uji (LHU)?",
    answer:
      "Sangat mudah! Setelah pengujian selesai dan divalidasi oleh dokter, Laporan Hasil Uji (LHU) berformat digital (PDF) akan dikirimkan secara otomatis ke nomor WhatsApp yang Anda daftarkan. Anda juga selalu bisa mengunduh ulang dokumen tersebut kapan saja melalui halaman 'Cek Status' di website ini.",
  },
  {
    question: "Berapa lama proses pengujian laboratorium berlangsung?",
    answer:
      "Waktu pengujian sangat bergantung pada jenis layanan dan parameter uji yang Anda pilih (misalnya tes darah, uji air, atau mikrobiologi). Anda dapat melihat progres langkah demi langkah secara transparan melalui fitur pelacakan di website kami.",
  },
  {
    question: "Apakah data dan dokumen LHU saya aman?",
    answer:
      "Tentu saja. Privasi dan rekam medis Anda adalah prioritas kami. Laporan Hasil Uji (LHU) hanya dapat diakses dan diunduh oleh Anda dengan menggunakan kombinasi otorisasi ganda, yaitu Nomor Registrasi dan NIK yang valid.",
  },
  {
    question: "Siapa saja yang dapat menggunakan layanan sistem ini?",
    answer:
      "Sistem operasional utama digunakan oleh para analis, dokter, dan petugas laboratorium BLKM Banda Aceh. Sementara itu, fasilitas antarmuka publik (website ini) disediakan khusus untuk pasien dan masyarakat umum agar lebih mudah mengakses layanan kami tanpa harus datang kembali ke lokasi pengambilan hasil.",
  },
];

export const FaqSection = () => (
  <section id="faq" className="relative py-16 bg-slate-50 overflow-hidden">
    <div className="max-w-4xl mx-auto px-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        viewport={{ once: true }}
        className="text-center max-w-2xl mx-auto mb-14"
      >
        <div className="inline-flex items-center gap-2 px-4 py-2  text-[#16b3ac] text-sm font-semibold tracking-wide mb-2">
          <HelpCircle size={14} />
          INFORMASI UMUM
        </div>

        <h2 className="text-3xl lg:text-4xl font-bold text-slate-900 leading-tight mb-4">
          Pertanyaan yang Sering Diajukan
        </h2>

        <p className="text-slate-500">
          Temukan jawaban cepat seputar layanan, alur pendaftaran, dan
          pengecekan hasil sampel di LIMS Labkesmas Banda Aceh.
        </p>
      </motion.div>

      {/* FAQ */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        viewport={{ once: true }}
      >
        <Accordion type="single" collapsible className="space-y-4">
          {faqData.map((faq, index) => (
            <AccordionItem
              key={index}
              value={`item-${index}`}
              className="
                rounded-2xl
                border
                border-slate-100
                bg-white
                shadow-sm
                px-6
                transition-all
                hover:shadow-md
                data-[state=open]:border-[#16b3ac]/30
              "
            >
              <AccordionTrigger
                className="
                  py-5
                  text-left
                  text-base
                  md:text-lg
                  font-semibold
                  text-slate-800
                  hover:no-underline
                "
              >
                {faq.question}
              </AccordionTrigger>

              <AccordionContent
                className="
                  pb-6
                  text-slate-600
                  leading-relaxed
                  text-sm
                  md:text-base
                "
              >
                {faq.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </motion.div>
    </div>
  </section>
);
