import React from "react";
import { Link } from "react-router-dom";

export function LandingPage() {
  return (
    <section className="mt-10 grid gap-10 md:grid-cols-[3fr,2fr] items-start">
      <div>
        <h1 className="text-3xl md:text-4xl font-semibold text-slate-50 tracking-tight">
          End-to-end provenance for{" "}
          <span className="text-brand-500">critical supply chains</span>.
        </h1>
        <p className="mt-4 text-sm text-slate-300 max-w-xl">
          Track every hop from manufacturer to retailer on-chain, detect anomalies in
          real time, and give consumers a single QR to verify authenticity.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            to="/login"
            className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-slate-950 hover:bg-brand-500/90"
          >
            Operator Login
          </Link>
          <Link
            to="/verify"
            className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-slate-900"
          >
            Verify Product
          </Link>
        </div>
      </div>
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 space-y-4">
        <h2 className="text-sm font-semibold text-slate-200">
          Why juries like this
        </h2>
        <ul className="space-y-2 text-xs text-slate-300">
          <li>• Blockchain-backed provenance with anomaly engine</li>
          <li>• Role-based dashboards for manufacturer, distributor, retailer</li>
          <li>• Consumer-friendly QR verification and timeline</li>
        </ul>
      </div>
    </section>
  );
}

