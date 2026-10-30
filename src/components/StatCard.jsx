import React from "react";
import { Card, CardContent } from "@/components/ui/card"; 

const StatCard = ({ title, value, icon: Icon, color, subtext, className = "" }) => (
  <Card className={`border-gray-100 shadow-sm hover:shadow-md transition-shadow ${className}`}>
    <CardContent className="p-6 flex items-start justify-between">
      <div>
        <p className="text-sm font-medium text-muted-foreground mb-1">{title}</p>
        <h3 className="text-2xl font-bold text-foreground">{value}</h3>
        {subtext && <p className="text-xs text-muted-foreground mt-2">{subtext}</p>}
      </div>
      <div className={`p-3 rounded-xl ${color}`}>
        <Icon size={24} className="text-white" />
      </div>
    </CardContent>
  </Card>
);

export default StatCard;