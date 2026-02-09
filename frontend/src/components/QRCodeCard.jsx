import React from "react";
import QRCode from "react-qr-code";

export function QRCodeCard({ url }) {
  if (!url) return null;
  return (
    <div className="mt-3 inline-flex flex-col items-center rounded-xl border border-slate-800 bg-slate-900/70 p-3">
      <QRCode value={url} size={120} bgColor="#020617" fgColor="#e5e7eb" />
      <p className="mt-2 text-[10px] text-slate-400 break-all max-w-[220px] text-center">
        {url}
      </p>
    </div>
  );
}

