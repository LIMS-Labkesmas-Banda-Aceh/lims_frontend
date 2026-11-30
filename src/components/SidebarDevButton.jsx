import React from "react";
import { toast } from "@/components/ui/toast";
import { Badge } from "@/components/ui/badge";

const showToast = (type, title, description) => {
  if (typeof toast.add === "function") {
    toast.add({
      type,
      title,
      description,
    });
  } else {
    toast({
      variant: type === "error" ? "destructive" : "default",
      title,
      description,
    });
  }
};

const SidebarDevButton = ({ label }) => {
  const handleClick = () => {
    showToast(
      "info",
      "Dalam Pengembangan",
      `Fitur ${label} sedang dalam masa pengembangan.`,
    );
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className="w-full text-left px-3 py-2 rounded-lg text-xs font-semibold transition-all text-slate-500 hover:text-slate-800 hover:bg-slate-50 flex items-center justify-between group cursor-pointer"
    >
      <span>{label}</span>
      <Badge
        variant="outline"
        className="text-[10px] px-1.5 py-0 h-5 font-bold bg-amber-50 text-amber-600 border-amber-200 group-hover:bg-amber-100 transition-colors"
      >
        Dev
      </Badge>
    </button>
  );
};

export default SidebarDevButton;
