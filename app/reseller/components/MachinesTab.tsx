import React from "react";
import { Download } from "lucide-react";

import { Machine } from "../page";

interface MachinesTabProps {
  totalMachinesCount: number;
  assignedCount: number;
  availableCount: number;
  onlineMachinesCount: number;
  offlineMachinesCount: number;
  assignedMachines: Machine[];
  unassignedMachines: Machine[];
  openUpdateModal: (m: Machine) => void;
  handleUnassignMachine: (machineId: string) => Promise<void>;
  profileKey: string;
  profileSalt: string;
  handleDownloadQr: (machineId: string, price: number) => Promise<void>;
  qrLoadingId: string | null;
  setShowAssignModal: (show: boolean) => void;
}

export default function MachinesTab({
  totalMachinesCount,
  assignedCount,
  availableCount,
  onlineMachinesCount,
  offlineMachinesCount,
  assignedMachines,
  unassignedMachines,
  openUpdateModal,
  handleUnassignMachine,
  profileKey,
  profileSalt,
  handleDownloadQr,
  qrLoadingId,
  setShowAssignModal,
}: MachinesTabProps) {
  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
          <p className="text-xs font-semibold text-gray-500 uppercase">
            Total Machines
          </p>
          <p className="text-2xl font-bold text-gray-900 mt-2">
            {totalMachinesCount}
          </p>
          <p className="text-xs text-gray-600 mt-1">All inventory</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
          <p className="text-xs font-semibold text-gray-500 uppercase">Assigned</p>
          <p className="text-2xl font-bold text-emerald-600 mt-2">{assignedCount}</p>
          <p className="text-xs text-gray-600 mt-1">To clients</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
          <p className="text-xs font-semibold text-gray-500 uppercase">Available</p>
          <p className="text-2xl font-bold text-orange-600 mt-2">
            {availableCount}
          </p>
          <p className="text-xs text-gray-600 mt-1">To assign</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
          <p className="text-xs font-semibold text-gray-500 uppercase">Online</p>
          <p className="text-2xl font-bold text-blue-600 mt-2">
            {onlineMachinesCount}
          </p>
          <p className="text-xs text-gray-600 mt-1">Active now</p>
        </div>
      </div>

      {assignedCount > 0 && (
        <div className="mb-6 bg-white rounded-lg border border-gray-200 overflow-hidden shadow-sm">
          <div className="px-4 py-3 bg-emerald-50 border-b border-emerald-200">
            <h3 className="text-sm font-semibold text-emerald-900">
              Assigned Machines ({assignedCount})
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr className="text-[11px] font-semibold text-gray-700 uppercase tracking-wide">
                  <th className="px-4 py-3 text-left">Machine ID</th>
                  <th className="px-4 py-3 text-left">Price</th>
                  <th className="px-4 py-3 text-center">Capacity</th>
                  <th className="px-4 py-3 text-left">Location</th>
                  <th className="px-4 py-3 text-left">Client</th>
                  <th className="px-4 py-3 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {assignedMachines.map((m, idx) => (
                  <tr key={m.id ?? `${m.nameId}-${idx}`} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-semibold text-blue-600">
                      {m.nameId}
                    </td>
                    <td className="px-4 py-3 font-semibold text-orange-600">
                      ₹{m.price.toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-center font-medium text-gray-700">
                      {m.stockCapacity}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {m.location}
                    </td>
                    <td className="px-4 py-3 text-sm font-medium text-gray-900">
                      {m.clientName}
                    </td>
                    <td className="px-4 py-3 text-center flex items-center justify-center gap-2">
                      <button
                        onClick={() => openUpdateModal(m)}
                        className="px-2 py-1 bg-blue-100 hover:bg-blue-200 text-blue-600 font-semibold rounded text-xs transition cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleUnassignMachine(m.nameId)}
                        className="px-2 py-1 bg-red-100 hover:bg-red-200 text-red-600 font-semibold rounded text-xs transition cursor-pointer"
                      >
                        Unassign
                      </button>
                      {profileKey && profileSalt && (
                        <button
                          onClick={() => handleDownloadQr(m.id ?? m.nameId, m.price)}
                          disabled={qrLoadingId === (m.id ?? m.nameId)}
                          className="px-2 py-1 bg-amber-500 hover:bg-amber-600 text-white font-semibold rounded text-xs transition cursor-pointer flex items-center justify-center gap-1 disabled:opacity-50"
                        >
                          {qrLoadingId === (m.id ?? m.nameId) ? (
                            <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          ) : (
                            <>
                              <Download className="w-3.5 h-3.5" />
                              <span>QR</span>
                            </>
                          )}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {availableCount > 0 && (
        <div className="mb-4 rounded-lg border border-gray-200 bg-white p-3 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-orange-500">
              Available machines
            </p>
            <p className="text-sm font-bold text-gray-900">
              {availableCount} ready to assign
            </p>
          </div>
          <button
            onClick={() => setShowAssignModal(true)}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded text-xs font-semibold transition cursor-pointer"
          >
            Assign Machines
          </button>
        </div>
      )}

      {availableCount === 0 && assignedCount === 0 && (
        <div className="bg-gray-50 rounded-lg border border-dashed border-gray-300 p-8 text-center">
          <p className="text-gray-500 font-medium">No machines in inventory</p>
          <p className="text-xs text-gray-400 mt-1">
            Register machines to get started
          </p>
        </div>
      )}
    </>
  );
}
