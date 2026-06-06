import React from "react";

import { VendingMachine } from "../page";

interface UpdateParamsModalProps {
  selectedMachine: VendingMachine | null;
  setSelectedMachine: (m: VendingMachine | null) => void;
  editLocation: string;
  setEditLocation: (val: string) => void;
  editMaintainerEmail: string;
  setEditMaintainerEmail: (val: string) => void;
  editMaintainerPhone: string;
  setEditMaintainerPhone: (val: string) => void;
  handleUpdateSave: () => Promise<void>;
}

export default function UpdateParamsModal({
  selectedMachine,
  setSelectedMachine,
  editLocation,
  setEditLocation,
  editMaintainerEmail,
  setEditMaintainerEmail,
  editMaintainerPhone,
  setEditMaintainerPhone,
  handleUpdateSave,
}: UpdateParamsModalProps) {
  if (!selectedMachine) return null;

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
            Modify settings for {selectedMachine.nameId ?? selectedMachine.id}.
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
              placeholder="e.g. Nagpur Office"
            />
          </div>

          <div>
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1.5">
              Maintainer Email
            </label>
            <input
              type="email"
              value={editMaintainerEmail}
              onChange={(e) => setEditMaintainerEmail(e.target.value)}
              className={inputStyles + " w-full"}
              placeholder="maintainer@example.com"
            />
          </div>

          <div>
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1.5">
              Maintainer Phone
            </label>
            <input
              type="tel"
              value={editMaintainerPhone}
              onChange={(e) => setEditMaintainerPhone(e.target.value)}
              className={inputStyles + " w-full"}
              placeholder="e.g. +91 90000 00000"
            />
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
