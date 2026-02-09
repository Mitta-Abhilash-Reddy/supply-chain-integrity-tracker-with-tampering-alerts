import React from "react";
import { shortenAddress } from "../utils/format.js";

export function Timeline({ batch, transfers, environmental, anomalies }) {
  if (!batch) return null;

  const steps = [
    {
      label: "Manufactured",
      timestamp: batch.manufactureTimestamp,
      location: batch.originLocation,
      wallet: batch.currentOwner // at creation
    },
    ...transfers.map((t) => ({
      label: t.handlerRole,
      timestamp: t.timestamp,
      location: t.location,
      wallet: t.to
    }))
  ];

  return (
    <ol className="relative border-s-l border-slate-800 pl-4 space-y-4 text-xs">
      {steps.map((s, idx) => (
        <li key={idx} className="relative">
          <span className="absolute -left-[9px] mt-1 h-3 w-3 rounded-full border border-slate-600 bg-slate-900" />
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="font-medium text-slate-100">{s.label}</p>
              <p className="text-[11px] text-slate-400">{s.location}</p>
            </div>
            <div className="text-right">
              <p className="text-[11px] text-slate-300">{shortenAddress(s.wallet)}</p>
              <p className="text-[10px] text-slate-500">
                {s.timestamp ? new Date(s.timestamp * 1000).toLocaleString() : "-"}
              </p>
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}

