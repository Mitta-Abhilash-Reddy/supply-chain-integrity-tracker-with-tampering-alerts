import React, { useEffect, useState } from "react";
import { api } from "../api/apiClient.js";
import { QRCodeCard } from "../components/QRCodeCard.jsx";
import { AnomalyBadge } from "../components/AnomalyBadge.jsx";

export function ManufacturerDashboard() {
  const [form, setForm] = useState({
    batchId: "",
    productName: "",
    manufacturer: "",
    originLocation: ""
  });
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchBatches = async () => {
    const res = await api.get("/supply/me/batches");
    setBatches(res.data.batches || []);
  };

  useEffect(() => {
    fetchBatches().catch(() => {});
  }, []);

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const manufactureTimestamp = Math.floor(Date.now() / 1000);
      await api.post("/supply/batch", {
        ...form,
        manufactureTimestamp
      });
      setForm({ batchId: "", productName: "", manufacturer: "", originLocation: "" });
      await fetchBatches();
    } catch (err) {
      const errorMsg = err.response?.data?.error || err.message || "Failed to create batch";
      const details = err.response?.data?.details;
      setError(details ? `${errorMsg} (${details})` : errorMsg);
      console.error("Batch creation error:", err.response?.data || err);
    } finally {
      setLoading(false);
    }
  };

  const makeVerifyUrl = (batchId) =>
    `${window.location.origin}/verify?batchId=${encodeURIComponent(batchId)}`;

  return (
    <div className="mt-8 grid gap-8 md:grid-cols-[2fr,3fr]">
      <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
        <h2 className="text-sm font-semibold text-slate-50">Create batch</h2>
        <p className="mt-1 text-[11px] text-slate-400">
          Manufacturer-only action. The backend signs the transaction—you do not need to connect MetaMask to create a batch.
        </p>
        {error && <p className="mt-2 text-xs text-red-400">{error}</p>}
        <form className="mt-4 space-y-3 text-xs" onSubmit={handleCreate}>
          <Field label="Batch ID">
            <input
              name="batchId"
              value={form.batchId}
              onChange={handleChange}
              className="field-input"
              required
            />
          </Field>
          <Field label="Product name">
            <input
              name="productName"
              value={form.productName}
              onChange={handleChange}
              className="field-input"
              required
            />
          </Field>
          <Field label="Manufacturer name">
            <input
              name="manufacturer"
              value={form.manufacturer}
              onChange={handleChange}
              className="field-input"
              required
            />
          </Field>
          <Field label="Origin location">
            <input
              name="originLocation"
              value={form.originLocation}
              onChange={handleChange}
              className="field-input"
              required
            />
          </Field>
          <button
            type="submit"
            disabled={loading}
            className="mt-2 w-full rounded-md bg-brand-500 py-2 text-xs font-medium text-slate-950 hover:bg-brand-500/90 disabled:opacity-60"
          >
            {loading ? "Submitting..." : "Create batch"}
          </button>
        </form>
      </section>

      <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
        <h2 className="text-sm font-semibold text-slate-50">Your batches</h2>
        <div className="mt-3 space-y-3 max-h-[430px] overflow-auto pr-1">
          {batches.map((b) => (
            <article
              key={b._id}
              className="rounded-xl border border-slate-800 bg-slate-950/40 p-3 text-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="font-medium text-slate-100">{b.productName}</p>
                  <p className="text-[11px] text-slate-400">{b.batchId}</p>
                </div>
                <AnomalyBadge status={b.anomalyStatus} />
              </div>
              <p className="mt-1 text-[11px] text-slate-400">
                Origin: {b.originLocation}
              </p>
              <QRCodeCard url={makeVerifyUrl(b.batchId)} />
            </article>
          ))}
          {batches.length === 0 && (
            <p className="text-[11px] text-slate-500">
              No batches yet. Create your first one on the left.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="block space-y-1 text-xs text-slate-300">
      <span>{label}</span>
      {children}
    </label>
  );
}

