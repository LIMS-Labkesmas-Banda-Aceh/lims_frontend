import React from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, ShieldCheck, Microscope, Award } from "lucide-react";
import docter3d from "../../../assets/3d_doctor.png";
import { Button } from "@/components/ui/button";

export const ProfileSection = () => (
  <section
    id="profil"
    className="relative py-16 md:py-24 bg-slate-50 overflow-hidden"
  >
    {/* Decorative Background */}
    <div className="absolute -top-40 -right-40 w-72 h-72 md:w-96 md:h-96 rounded-full bg-[#07b8a3]/10 blur-3xl pointer-events-none" />

    <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center relative">
      {/* Content Section (Bawah di Mobile, Kiri di Desktop) */}
      <motion.div
        initial={{ opacity: 0, x: -30 }}
        whileInView={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6 }}
        viewport={{ once: true }}
        className="text-center lg:text-left order-2 lg:order-1"
      >
        <p className="text-[#07b8a3] font-bold tracking-wider uppercase text-xs md:text-sm mb-3">
          TENTANG KAMI
        </p>

        <h2 className="text-3xl md:text-4xl lg:text-5xl font-extrabold text-slate-900 leading-tight mb-6">
          Profil Balai Laboratorium
          <br className="hidden lg:block" />
          Kesehatan Masyarakat
          <span className="text-[#07b8a3]"> Banda Aceh</span>
        </h2>

        <div className="space-y-4 text-slate-600 leading-relaxed text-sm md:text-base">
          <p>
            Berdasarkan Peraturan Menteri Kesehatan Nomor 25 Tahun 2023, Balai
            Penelitian dan Pengembangan Kesehatan Aceh bertransformasi menjadi
            <span className="font-bold text-slate-800">
              {" "}
              Balai Laboratorium Kesehatan Masyarakat Banda Aceh.
            </span>
          </p>

          <p>
            Dengan dukungan tenaga ahli dan fasilitas laboratorium modern, kami
            berkomitmen menyediakan layanan pemeriksaan kesehatan masyarakat
            yang berkualitas dan sesuai standar mutu.
          </p>
        </div>

        {/* Highlights / Features - Responsif dari 1 kolom di HP jadi 3 kolom */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8 md:mt-10">
          <Feature icon={ShieldCheck} text="Terakreditasi" />
          <Feature icon={Microscope} text="Laboratorium Modern" />
          <Feature icon={Award} text="Standar Mutu" />
        </div>

        <Button
          asChild
          className="mt-10 h-14 px-8 bg-[#07b8a3] hover:bg-[#058172] text-white font-bold shadow-lg shadow-[#07b8a3]/20 transition-all hover:-translate-y-1"
        >
          <a
            href="https://www.labkesmas-aceh.go.id/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2"
          >
            Selengkapnya
            <ArrowUpRight size={20} />
          </a>
        </Button>
      </motion.div>

      {/* Image Section (Atas di Mobile, Kanan di Desktop) */}
      <motion.div
        initial={{ opacity: 0, scale: 0.85 }}
        whileInView={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.7 }}
        viewport={{ once: true }}
        className="flex justify-center relative order-1 lg:order-2"
      >
        {/* Glow di belakang gambar */}
        <div className="absolute w-64 h-64 md:w-80 md:h-80 bg-[#07b8a3]/20 rounded-full blur-3xl" />

        <img
          src={docter3d}
          alt="Labkesmas Illustration"
          className="relative z-10 w-full max-w-[280px] md:max-w-[360px] lg:max-w-[420px] drop-shadow-2xl"
        />
      </motion.div>
    </div>
  </section>
);

const Feature = ({ icon: Icon, text }) => (
  <div className="bg-white border border-slate-100 rounded-2xl p-4 flex flex-row sm:flex-col items-center sm:items-start text-left gap-3 shadow-sm hover:shadow-md transition-shadow">
    <div className="p-2.5 bg-[#07b8a3]/10 rounded-xl shrink-0">
      <Icon size={24} className="text-[#07b8a3]" />
    </div>
    <span className="text-sm font-bold text-slate-800 leading-tight">
      {text}
    </span>
  </div>
);
