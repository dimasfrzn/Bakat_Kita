"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import QRCode from "qrcode";
import { Download } from "lucide-react";

export default function DynamicQrisCode({ payload, orderCode }) {
  const [qrDataUrl, setQrDataUrl] = useState("");
  const canvasRef = useRef(null);

  useEffect(() => {
    let active = true;
    if (!payload) return undefined;

    QRCode.toDataURL(payload, {
      errorCorrectionLevel: "H",
      width: 240,
      margin: 2,
      color: {
        dark: "#0f172a",
        light: "#ffffff",
      },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl("");
      });

    return () => {
      active = false;
    };
  }, [payload]);

  function handleDownloadQr() {
    if (!qrDataUrl) return;
    const link = document.createElement("a");
    link.href = qrDataUrl;
    link.download = `QRIS-${orderCode || "BakatKita"}.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  return (
    <div className="flex flex-col items-center">
      <div className="relative flex h-48 w-48 items-center justify-center rounded-2xl border border-slate-200 bg-white p-2 shadow-xs">
        {qrDataUrl ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={qrDataUrl}
              alt={`Kode QRIS untuk transaksi ${orderCode}`}
              className="h-full w-full rounded-lg object-contain"
            />
            <span className="pointer-events-none absolute flex h-9 w-12 items-center justify-center rounded-md border border-slate-200 bg-white px-1 shadow-xs">
              <Image
                src="/images/payment-methods/qris-logo.png"
                alt="QRIS"
                width={38}
                height={18}
                className="max-h-4 w-auto object-contain"
              />
            </span>
          </>
        ) : (
          <span className="text-xs text-slate-500">Menyiapkan QRIS...</span>
        )}
      </div>
      <canvas ref={canvasRef} className="hidden" />
      <button
        type="button"
        onClick={handleDownloadQr}
        disabled={!qrDataUrl}
        className="mt-3 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl bg-[#105fbe] px-4 text-xs font-bold text-white shadow-xs transition hover:bg-[#0b4f9c] disabled:opacity-50"
      >
        <Download className="h-4 w-4" aria-hidden="true" />
        Unduh QR
      </button>
    </div>
  );
}
