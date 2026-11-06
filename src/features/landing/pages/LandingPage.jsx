import React from "react";
import { Navbar } from "../components/Navbar";
import { HeroSection } from "../components/HeroSection";
import { ServicesSection } from "../components/ServicesSection";
import { ProfileSection } from "../components/ProfileSection";
import { FaqSection } from "../components/FaqSection";
import { Footer } from "../components/Footer";
import AlurLayanan from "../components/AlurLayanan";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white font-sans overflow-x-hidden">
      <Navbar />
      <HeroSection />
      <ServicesSection />
      <AlurLayanan />
      <FaqSection />
      <ProfileSection />
      <Footer />
    </div>
  );
}
