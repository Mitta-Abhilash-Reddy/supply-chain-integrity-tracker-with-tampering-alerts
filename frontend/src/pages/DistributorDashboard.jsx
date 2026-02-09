import React, { useEffect, useState } from "react";
import { api } from "../api/apiClient.js";

export function DistributorDashboard() {
  const [batches, setBatches] = useState([]);
  const [selectedBatchId, setSelectedBatchId] = useState("");
  const [form, setForm] = useState({ to: "", location: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchBatches = async () => {
    const res = await api.get("/supply/me/batches");
    setBatches(res.data.batches || []);
  };

  useEffect(() => {
    fetchBatches().catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedBatchId) return;
    setError("");
    setLoading(true);
    try {
      await api.post("/supply/transfer", {
        batchId: selectedBatchId,
        to: form.to,
        location: form.location,
        timestamp: Math.floor(Date.now() / 1000),
        handlerRole: "DISTRIBUTOR"
      });
      setForm({ to: "", location: "" });
      setSelectedBatchId("");
      await fetchBatches();
    } catch (err) {
      setError(err.response?.data?.error || "Transfer failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mt-8 grid gap-8 md:grid-cols-[2fr,3fr]">
      <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
        <h2 className="text-sm font-semibold text-slate-50">Transfer ownership</h2>
        <p className="mt-1 text-[11px] text-slate-400">
          Select an incoming batch and send it to the next hop.
        </p>
        {error && <p className="mt-2 text-xs text-red-400">{error}</p>}
        <form className="mt-4 space-y-3 text-xs" onSubmit={handleSubmit}>
          <label className="block space-y-1 text-xs text-slate-300">
            <span>Batch</span>
            <select
              value={selectedBatchId}
              onChange={(e) => setSelectedBatchId(e.target.value)}
              className="field-input"
              required
            >
              <option value="">Select batch</option>
              {batches.map((b) => (
                <option key={b._id} value={b.batchId}>
                  {b.productName} ({b.batchId})
                </option>
              ))}
            </select>
          </label>
          <label className="block space-y-1 text-xs text-slate-300">
            <span>Recipient wallet</span>
            <input
              value={form.to}
              onChange={(e) => setForm((f) => ({ ...f, to: e.target.value }))}
              className="field-input"
              placeholder="0x..."
              required
            />
          </label>
          <label className="block space-y-1 text-xs text-slate-300">
            <span>Location</span>
            <input
              value={form.location}
              onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
              className="field-input"
              required
            />
          </label>
          <button
            type="submit"
            disabled={loading}
            className="mt-2 w-full rounded-md bg-brand-500 py-2 text-xs font-medium text-slate-950 hover:bg-brand-500/90 disabled:opacity-60"
          >
            {loading ? "Submitting..." : "Transfer"}
          </button>
        </form>
      </section>

      <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
        <h2 className="text-sm font-semibold text-slate-50">Incoming batches</h2>
        <div className="mt-3 space-y-3 max-h-[430px] overflow-auto pr-1 text-xs">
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
              No batches currently assigned to you.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}

