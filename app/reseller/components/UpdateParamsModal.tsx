import React from "react";

import { Machine } from "../page";

interface UpdateParamsModalProps {
  selectedMachine: Machine | null;
  setSelectedMachine: (m: Machine | null) => void;
  editPrice: number;
  setEditPrice: (val: number) => void;
  editCapacity: number;
  setEditCapacity: (val: number) => void;
  editStock: number;
  setEditStock: (val: number) => void;
  editLocation: string;
  setEditLocation: (val: string) => void;
  editStatus: "ONLINE" | "OFFLINE";
  setEditStatus: (val: "ONLINE" | "OFFLINE") => void;
  handleUpdateSave: () => Promise<void>;
}

export default function UpdateParamsModal({
  selectedMachine,
  setSelectedMachine,
  editPrice,
  setEditPrice,
  editCapacity,
  setEditCapacity,
  editStock,
  setEditStock,
  editLocation,
  setEditLocation,
  editStatus,
  setEditStatus,
  handleUpdateSave,
}: UpdateParamsModalProps) {
  if (!selectedMachine) return null;

  const selectStyles =
    "bg-white border border-gray-300 rounded px-3 py-1.5 text-xs text-gray-700 font-medium focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 cursor-pointer transition-all";
  const inputStyles =
    "bg-white border border-gray-300 rounded px-3 py-1.5 text-xs text-gray-700 font-medium placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-all";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-white rounded-lg max-w-md w-full border border-gray-200 shadow-lg p-6 relative overflow-hidden">
        <div className="absolute top-0 inset-x-0 h-1 bg-blue-600" />

        <div className="mb-4">
          <h3 className="text-base font-bold text-gray-900">
            Update Machine Parameters
          </h3>
          <p className="text-xs text-gray-500 mt-0.5">
            Modify settings for {selectedMachine.nameId}.
          </p>
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1.5">
              Machine Location
            </label>
            <input
              value={editLocation}
              onChange={(e) => setEditLocation(e.target.value)}
              className={inputStyles + " w-full"}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1.5">
                Price (₹)
              </label>
              <input
                type="number"
                step="0.1"
                value={editPrice}
                onChange={(e) => setEditPrice(parseFloat(e.target.value) || 0)}
                className={inputStyles + " w-full"}
              />
            </div>
            <div>
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1.5">
                Capacity
              </label>
              <input
                type="number"
                value={editCapacity}
                onChange={(e) => setEditCapacity(parseInt(e.target.value) || 0)}
                className={inputStyles + " w-full"}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1.5">
                Available Stock
              </label>
              <input
                type="number"
                value={editStock}
                onChange={(e) => setEditStock(parseInt(e.target.value) || 0)}
                className={inputStyles + " w-full"}
              />
            </div>
            <div>
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1.5">
                Machine Status
              </label>
              <select
                value={editStatus}
                onChange={(e) => setEditStatus(e.target.value as any)}
                className={selectStyles + " w-full font-bold"}
              >
                <option value="ONLINE">ONLINE</option>
                <option value="OFFLINE">OFFLINE</option>
              </select>
            </div>
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button
            type="button"
            onClick={() => setSelectedMachine(null)}
            className="flex-1 py-2 rounded border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 text-xs font-semibold active:scale-95 transition cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleUpdateSave}
            className="flex-1 py-2 rounded bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow active:scale-95 transition cursor-pointer"
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}
