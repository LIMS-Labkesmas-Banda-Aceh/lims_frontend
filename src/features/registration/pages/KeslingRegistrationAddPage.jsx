import React from "react";
import { useNavigate } from "react-router-dom";
import KeslingRegistrationForm from "../components/KeslingRegistrationForm";

export default function KeslingRegistrationAddPage() {
  const navigate = useNavigate();

  return (
    <div className="max-w-5xl mx-auto py-6">
      <KeslingRegistrationForm onSuccess={() => navigate("/registrations")} />
    </div>
  );
}
