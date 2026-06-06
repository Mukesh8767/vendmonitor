import React from "react";
import { Download } from "lucide-react";

import { VendingMachine } from "../page";

interface InventoryTabProps {
  machines: VendingMachine[];
  openUpdateModal: (m: VendingMachine) => void;
  profileKey: string;
  profileSalt: string;
  handleDownloadQr: (machineId: string, price: number) => Promise<void>;
  qrLoadingId: string | null;
}

export default function InventoryTab({
  machines,
  openUpdateModal,
  profileKey,
  profileSalt,
  handleDownloadQr,
  qrLoadingId,
}: InventoryTabProps) {
  return (
    <>
      <div className="flex items-center justify-between mb-2.5">
        <p className="text-sm text-gray-600 font-medium">
          Machine inventory list ({machines.length} nodes)
        </p>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-100 border-b border-gray-200">
              <tr className="text-[11px] font-semibold text-gray-700 uppercase tracking-wide">
                <th className="px-4 py-3 text-left">Name</th>
                <th className="px-4 py-3 text-left">Price</th>
                <th className="px-4 py-3 text-center">Capacity</th>
                <th className="px-4 py-3 text-left">Location</th>
                <th className="px-4 py-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {machines.map((m) => (
                <tr key={m.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-semibold text-blue-600">
                    {m.nameId ?? m.id}
                  </td>
                  <td className="px-4 py-3 font-semibold text-orange-600">
                    ₹{m.price.toFixed(2)}
                  </td>
                  <td className="px-4 py-3 text-center font-medium text-gray-700">
                    {m.totalCapacity}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">
                    {m.location}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => openUpdateModal(m)}
                        className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded text-xs transition shadow cursor-pointer active:scale-95"
                      >
                        Update
                      </button>
                      {profileKey && profileSalt && (
                        <button
                          onClick={() => handleDownloadQr(m.id, m.price)}
                          disabled={qrLoadingId === m.id}
                          className="inline-flex items-center gap-1 px-3 py-1 bg-amber-500 hover:bg-amber-600 text-white font-semibold rounded text-xs transition shadow cursor-pointer active:scale-95 disabled:opacity-50"
                        >
                          {qrLoadingId === m.id ? (
                            <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          ) : (
                            <>
                              <Download className="w-3.5 h-3.5" />
                              <span>QR</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
