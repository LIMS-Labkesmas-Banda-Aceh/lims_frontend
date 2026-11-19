import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import gedung from "../../../assets/gedung.png";

export const HeroSection = () => (
  <section
    id="beranda"
    className="relative min-h-dvh flex items-center overflow-hidden pt-20 md:pt-12"
  >
    {/* Background */}
    <div className="absolute inset-0">
      <img
        src={gedung}
        alt="Laboratorium Labkesmas"
        className="h-full w-full object-cover object-center md:object-right"
      />
      <div className="absolute inset-0 bg-linear-to-b from-white/95 via-white/80 to-white/40 md:hidden" />

      <div className="absolute inset-0 bg-linear-to-r from-white via-white/90 to-white/30 hidden md:block" />
    </div>

    <div className="relative z-10 max-w-7xl mx-auto px-6 w-full">
      <motion.div
        initial={{ opacity: 0, y: 25 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
        className="max-w-3xl"
      >
        <p className="text-[#16b3ac] font-semibold tracking-wide uppercase text-xs md:text-sm mb-3 md:mb-2">
          RESMI & TERINTEGRASI
        </p>

        <h1 className="text-4xl md:text-4xl lg:text-5xl font-bold leading-tight text-slate-900">
          Selamat Datang di
          <br />
          LIMS Labkesmas
          <br />
          <span className="text-[#16b3ac]">Banda Aceh</span>
        </h1>

        <p className="mt-4 md:mt-6 text-base md:text-lg text-slate-600 max-w-xl leading-relaxed">
          Mengelola proses laboratorium secara digital mulai dari penerimaan
          sampel, pemeriksaan, hingga penerbitan hasil laboratorium yang cepat
          dan akurat.
        </p>

        <div className="flex gap-4 mt-8 md:mt-8">
          <Link to="/login">
            <Button className="px-6 py-5 md:px-8 md:py-6 shadow-lg font-semibold text-sm md:text-base">
              Mulai Sekarang
            </Button>
          </Link>
        </div>

        {/* TRUST SECTION */}
        <div className="mt-12 md:mt-10 grid grid-cols-2 gap-4 md:flex md:flex-wrap md:gap-x-10 md:gap-y-5 items-center">
          <Info title="Terakreditasi" desc="Mutu Laboratorium" />
          <Info title="Standar ISO" desc="Prosedur Terjamin" />
          <Info title="Realtime" desc="Monitoring Data" />
          <Info title="10.000+" desc="Total Sampel" />
        </div>
      </motion.div>
    </div>
  </section>
);

const Info = ({ title, desc }) => (
  <div className="flex gap-2.5 md:gap-3 items-start">
    <CheckCircle className="w-5 h-5 md:w-[22px] md:h-[22px] text-[#16b3ac] mt-0.5 shrink-0" />
    <div>
      <p className="font-semibold text-slate-900 text-sm md:text-base leading-tight md:leading-normal">
        {title}
      </p>
      <p className="text-xs md:text-sm text-slate-500 mt-0.5 md:mt-0">{desc}</p>
    </div>
  </div>
);
