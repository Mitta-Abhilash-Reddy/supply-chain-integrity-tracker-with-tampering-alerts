import React from "react";

export function AnomalyBadge({ status }) {
  if (status === "SUSPICIOUS") {
    return (
      <span className="inline-flex items-center rounded-full border border-amber-500/50 bg-amber-500/10 px-2 py-[2px] text-[10px] font-medium text-amber-300">
        ⚠️ Anomaly detected
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full border border-emerald-500/40 bg-emerald-500/10 px-2 py-[2px] text-[10px] font-medium text-emerald-300">
      ✅ Verified
    </span>
  );
}

