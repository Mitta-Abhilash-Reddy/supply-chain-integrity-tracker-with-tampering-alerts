import React, { useEffect, useState } from "react";
import { api } from "../api/apiClient.js";

export function RetailerDashboard() {
  const [batches, setBatches] = useState([]);

  const fetchBatches = async () => {
    const res = await api.get("/supply/me/batches");
    setBatches(res.data.batches || []);
  };

  useEffect(() => {
    fetchBatches().catch(() => {});
  }, []);

  return (
    <div className="mt-8 rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
      <h2 className="text-sm font-semibold text-slate-50">Retail inventory</h2>
      <p className="mt-1 text-[11px] text-slate-400">
        Final destination view. Marking as sold can be added as a small extension.
      </p>
      <div className="mt-4 grid gap-3 md:grid-cols-2 text-xs">
        {batches.map((b) => (
          <article
            key={b._id}
            className="rounded-xl border border-slate-800 bg-slate-950/40 p-3"
          >
            <p className="font-medium text-slate-100">{b.productName}</p>
            <p className="text-[11px] text-slate-400">{b.batchId}</p>
            <p className="mt-1 text-[11px] text-slate-500">
              Origin: {b.originLocation}
            </p>
          </article>
        ))}
        {batches.length === 0 && (
          <p className="text-[11px] text-slate-500">
            No batches currently assigned to this retailer.
          </p>
        )}
      </div>
    </div>
  );
}

