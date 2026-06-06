import React from "react";
import { Download } from "lucide-react";
import { saveQrImage, getUpiIdFromUrl } from "../../lib/qr";

interface QrModalProps {
  qrModalOpen: boolean;
  setQrModalOpen: (open: boolean) => void;
  qrMachineId: string;
  qrCodeUrl: string;
  qrPrice: number;
}

export default function QrModal({
  qrModalOpen,
  setQrModalOpen,
  qrMachineId,
  qrCodeUrl,
  qrPrice,
}: QrModalProps) {
  if (!qrModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-white rounded-lg max-w-sm w-full border border-gray-200 shadow-lg p-6 relative overflow-hidden text-center flex flex-col items-center">
        <div className="absolute top-0 inset-x-0 h-1 bg-amber-500" />

        <div className="mb-4 w-full flex justify-between items-center">
          <div className="text-left">
            <h3 className="text-base font-bold text-gray-900">Vending QR Code</h3>
            <p className="text-[10px] text-gray-500 font-medium">
              Machine: <strong className="text-slate-700">{qrMachineId}</strong>
            </p>
          </div>
          <button
            onClick={() => setQrModalOpen(false)}
            className="text-gray-400 hover:text-gray-600 text-sm font-black p-1"
          >
            ✕
          </button>
        </div>

        <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 my-2 flex items-center justify-center w-full aspect-square max-w-[240px]">
          {qrCodeUrl ? (
            <img
              src={qrCodeUrl}
              alt="Vending Machine QR Code"
              className="w-full h-full object-contain"
            />
          ) : (
            <div className="w-12 h-12 border-4 border-amber-200 border-t-amber-500 rounded-full animate-spin" />
          )}
        </div>

        <div className="my-2">
          <span className="text-xs font-semibold text-slate-500">Scan to pay: </span>
          <span className="text-lg font-bold text-orange-600">
            ₹{qrPrice.toFixed(2)}
          </span>
        </div>

        {qrCodeUrl && getUpiIdFromUrl(qrCodeUrl) && (
          <div className="my-1 text-center w-full">
            <span className="text-[9px] text-gray-400 font-bold uppercase tracking-wider block mb-0.5">
              UPI ID
            </span>
            <span className="text-xs font-mono font-bold text-slate-700 bg-slate-100 rounded px-2.5 py-0.5 select-all border border-slate-200/50 inline-block max-w-full break-all">
              {getUpiIdFromUrl(qrCodeUrl)}
            </span>
          </div>
        )}

        <div className="flex gap-3 w-full mt-4">
          <button
            type="button"
            onClick={() => setQrModalOpen(false)}
            className="flex-1 py-2 rounded border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 text-xs font-semibold active:scale-95 transition cursor-pointer"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => saveQrImage(qrCodeUrl, qrMachineId, qrPrice)}
            className="flex-1 py-2 rounded bg-amber-500 hover:bg-amber-600 text-white text-xs font-semibold shadow active:scale-95 transition cursor-pointer flex items-center justify-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            Download
          </button>
        </div>
      </div>
    </div>
  );
}
