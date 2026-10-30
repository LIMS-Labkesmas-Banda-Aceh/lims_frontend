import React, { useState } from "react";
import { Link } from "react-router-dom";
import { LogIn, Menu, X, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";

const menu = [
  { name: "Beranda", href: "/#beranda" },
  { name: "Layanan", href: "/#layanan" },
  { name: "Profil", href: "/#profil" },
  { name: "FAQ", href: "/#faq" },
  { name: "Kontak", href: "/#kontak" },
];

export const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);

  const toggleMenu = () => setIsOpen(!isOpen);
  const closeMenu = () => setIsOpen(false);

  return (
    <nav className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-xl border-b border-slate-100">
      <div className="max-w-7xl mx-auto px-4 md:px-6 h-20 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center" onClick={closeMenu}>
          <img
            src="/logo.svg"
            alt="Labkesmas Logo"
            className="h-10 md:h-11 w-auto"
          />
        </Link>

        {/* Desktop Menu */}
        <div className="hidden md:flex items-center gap-8">
          {menu.map((item) => (
            <a
              key={item.name}
              href={item.href}
              className="text-sm font-medium text-slate-600 hover:text-[#07b8a3] transition-colors duration-300"
            >
              {item.name}
            </a>
          ))}

          {/* Navigasi Tambahan ke Halaman Tracking */}
          <Link
            to="/cek-status"
            className="text-sm font-bold text-[#07b8a3] hover:text-[#058172] flex items-center gap-1.5 transition-colors duration-300"
          >
            <Search size={16} strokeWidth={2.5} />
            Cek Status
          </Link>
        </div>

        {/* Desktop Login Button */}
        <div className="hidden md:flex items-center gap-4">
          <Link to="/login">
            <Button className="px-5 py-5 bg-[#07b8a3] hover:bg-[#058172] text-white shadow-lg shadow-[#07b8a3]/20 font-semibold transition-all">
              <LogIn size={18} className="mr-2" />
              Masuk Sistem
            </Button>
          </Link>
        </div>

        {/* Mobile Action Buttons (Search & Hamburger) */}
        <div className="flex items-center gap-2 md:hidden">
          <Link to="/cek-status">
            <Button
              variant="outline"
              size="icon"
              className="h-10 w-10 border-slate-200 text-[#07b8a3] hover:bg-[#07b8a3]/10 rounded-xl"
            >
              <Search size={18} strokeWidth={2.5} />
            </Button>
          </Link>
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleMenu}
            className="h-10 w-10 text-slate-600 hover:bg-slate-100 rounded-xl"
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </Button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="absolute top-20 left-0 w-full bg-white border-b border-slate-100 shadow-2xl md:hidden flex flex-col"
          >
            <div className="flex flex-col px-6 py-4 gap-2">
              {menu.map((item) => (
                <a
                  key={item.name}
                  href={item.href}
                  onClick={closeMenu}
                  className="text-base font-medium text-slate-600 hover:text-[#07b8a3] py-3 border-b border-slate-50 transition-colors"
                >
                  {item.name}
                </a>
              ))}

              <Link
                to="/cek-status"
                onClick={closeMenu}
                className="text-base font-bold text-[#07b8a3] flex items-center gap-2 py-3 border-b border-slate-50"
              >
                <Search size={18} strokeWidth={2.5} />
                Cek Status LHU
              </Link>

              <Link to="/login" onClick={closeMenu} className="mt-4 mb-2">
                <Button className="w-full h-12 bg-[#07b8a3] hover:bg-[#058172] text-white font-bold rounded-xl shadow-lg shadow-[#07b8a3]/20">
                  <LogIn size={20} className="mr-2" />
                  Masuk Sistem
                </Button>
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};
