import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api } from "../api/apiClient.js";
import { Timeline } from "../components/Timeline.jsx";
import { AnomalyBadge } from "../components/AnomalyBadge.jsx";

export function VerifyPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialBatchId = searchParams.get("batchId") || "";

  const [batchId, setBatchId] = useState(initialBatchId);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (initialBatchId) {
      handleVerify(initialBatchId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleVerify = async (id) => {
    const target = id || batchId;
    if (!target) return;
    setError("");
    setLoading(true);
    try {
      const res = await api.get(`/consumer/verify/${encodeURIComponent(target)}`);
      setData(res.data);
      setSearchParams({ batchId: target });
    } catch (err) {
      setData(null);
      setError(err.response?.data?.error || "Verification failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mt-10 grid gap-8 md:grid-cols-[2fr,3fr]">
      <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 space-y-4">
        <div>
          <h1 className="text-sm font-semibold text-slate-50">Verify product</h1>
          <p className="mt-1 text-[11px] text-slate-400">
            Enter the batch ID from the QR or packaging. We&apos;ll reconstruct the
            chain of custody from the blockchain index.
          </p>
        </div>
        <div className="space-y-2 text-xs">
          <label className="block text-slate-300">
            Batch ID
            <input
              value={batchId}
              onChange={(e) => setBatchId(e.target.value)}
              className="mt-1 field-input"
              placeholder="e.g. LOT-2026-001"
            />
          </label>
          <button
            onClick={() => handleVerify()}
            disabled={loading || !batchId}
            className="mt-2 w-full rounded-md bg-brand-500 py-2 text-xs font-medium text-slate-950 hover:bg-brand-500/90 disabled:opacity-60"
          >
            {loading ? "Verifying..." : "Verify"}
          </button>
        </div>
        {error && <p className="text-xs text-red-400">{error}</p>}
        {data && (
          <div className="pt-2 text-xs">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="font-medium text-slate-100">
                  {data.batch.productName}
                </p>
                <p className="text-[11px] text-slate-400">
                  {data.batch.batchId}
                </p>
              </div>
              <AnomalyBadge status={data.integrity === "VALID" ? "NONE" : "SUSPICIOUS"} />
            </div>
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
        <h2 className="text-sm font-semibold text-slate-50">Timeline</h2>
        {!data && (
          <p className="mt-2 text-[11px] text-slate-500">
            Verified timelines will appear here once you search for a batch.
          </p>
        )}
        {data && (
          <div className="mt-4 space-y-4">
            <Timeline
              batch={data.batch}
              transfers={data.transfers}
              environmental={data.environmental}
              anomalies={data.anomalies}
            />
            {data.anomalies.length > 0 && (
              <div className="mt-4 rounded-xl border border-amber-500/40 bg-amber-500/5 p-3 text-[11px] text-amber-200">
                <p className="font-medium mb-1">Detected anomalies</p>
                <ul className="space-y-1">
                  {data.anomalies.map((a) => (
                    <li key={a._id}>
                      <span className="font-mono text-[10px]">{a.code}</span> —{" "}
                      {a.description}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}

