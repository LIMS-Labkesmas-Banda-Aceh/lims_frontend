import React from "react";
import SamplerQueue from "../components/SamplerQueue";

export default function SamplingPage({ onRefreshStats }) {
  return (
    <div className="min-h-screen bg-slate-50">
      <SamplerQueue onRefreshStats={onRefreshStats} />
    </div>
  );
}
