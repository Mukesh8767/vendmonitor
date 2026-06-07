import React, { useState } from "react";
import { Filter, Download, MapPin, Search } from "lucide-react";
import { StatusBadge } from "../../components/UI";
import { Machine } from "../page";

interface ReportTabProps {
  machines: Machine[];
  onlineMachinesCount: number;
  offlineMachinesCount: number;
  totalVolume: number;
  resellerFilter: string;
  setResellerFilter: (val: string) => void;
  filteredMachines: Machine[];
  profileKey: string;
  profileSalt: string;
  handleDownloadQr: (machineId: string, price: number) => Promise<void>;
  qrLoadingId: string | null;
}

export default function ReportTab({
  machines,
  onlineMachinesCount,
  offlineMachinesCount,
  totalVolume,
  resellerFilter,
  setResellerFilter,
  filteredMachines,
  profileKey,
  profileSalt,
  handleDownloadQr,
  qrLoadingId,
}: ReportTabProps) {
  const [searchTerm, setSearchTerm] = useState("");

  const searchedMachines = filteredMachines.filter((m) => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return true;

    const machineId = (m.id ?? "").toLowerCase();
    const nameId = (m.nameId ?? "").toLowerCase();
    const reseller = ("resellerName" in m ? String((m as any).resellerName ?? "") : "").toLowerCase();
    const client = (m.clientName ?? "").toLowerCase();

    return machineId.includes(term) || nameId.includes(term) || reseller.includes(term) || client.includes(term);
  });

  const selectStyles =
    "bg-white border border-gray-300 rounded px-3 py-1.5 text-xs text-gray-700 font-medium focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 cursor-pointer transition-all";

  return (
    <>
      {/* Metrics cards row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-xs font-semibold text-gray-500 uppercase">
            Total Machines
          </p>
          <p className="text-2xl font-bold text-gray-900 mt-1">
            {machines.length}
          </p>
          <p className="text-xs text-gray-600 mt-1">
            {onlineMachinesCount} online
          </p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-xs font-semibold text-gray-500 uppercase">
            Online
          </p>
          <p className="text-2xl font-bold text-emerald-600 mt-1">
            {onlineMachinesCount}
          </p>
          <p className="text-xs text-gray-600 mt-1">Active now</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-xs font-semibold text-gray-500 uppercase">
            Offline
          </p>
          <p className="text-2xl font-bold text-red-600 mt-1">
            {offlineMachinesCount}
          </p>
          <p className="text-xs text-gray-600 mt-1">Need attention</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-xs font-semibold text-gray-500 uppercase">
            Total Revenue
          </p>
          <p className="text-2xl font-bold text-blue-600 mt-1">
            ₹{totalVolume.toFixed(2)}
          </p>
          <p className="text-xs text-gray-600 mt-1">All-time</p>
        </div>
      </div>

      {/* Filter header bar */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
          <p className="text-sm font-medium text-gray-600 self-center">
            Machine Status Report
          </p>
          <div className="flex flex-col sm:flex-row gap-3 items-center flex-1 max-w-2xl md:justify-end">
            <div className="relative w-full sm:max-w-xs">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search ID, reseller, client..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded text-xs text-gray-900 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              />
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
              <Filter className="w-4 h-4 text-gray-500 shrink-0" />
              <select
                value={resellerFilter}
                onChange={(e) => setResellerFilter(e.target.value)}
                className={selectStyles + " max-w-xs"}
              >
                <option>All Resellers</option>
                {Array.from(new Set(machines.map((m) => m.clientName))).map(
                  (client) => (
                    <option key={client}>{client}</option>
                  )
                )}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* List table */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-100 border-b border-gray-200">
              <tr className="text-[11px] font-semibold text-gray-700 uppercase tracking-wide">
                <th className="px-4 py-3 text-left">Date Time</th>
                <th className="px-4 py-3 text-left">Machine ID</th>
                <th className="px-4 py-3 text-left">Price</th>
                <th className="px-4 py-3 text-center">Capacity</th>
                <th className="px-4 py-3 text-center">Stock</th>
                <th className="px-4 py-3 text-center">Status</th>
                <th className="px-4 py-3 text-left">Client</th>
                <th className="px-4 py-3 text-left">Location</th>
                <th className="px-4 py-3 text-center">QR</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {searchedMachines.length > 0 ? (
                searchedMachines.map((m, idx) => (
                  <tr
                    key={m.id ?? `${m.nameId}-${idx}`}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    <td className="px-4 py-2.5 text-xs text-gray-500 whitespace-nowrap">
                      {m.statusDateTime}
                    </td>
                    <td className="px-4 py-2.5 font-semibold text-blue-600 whitespace-nowrap">
                      {m.nameId}
                    </td>
                    <td className="px-4 py-2.5 font-semibold text-orange-600 whitespace-nowrap">
                      ₹{m.price.toFixed(2)}
                    </td>
                    <td className="px-4 py-2.5 text-center font-medium text-gray-700">
                      {m.stockCapacity}
                    </td>
                    <td className="px-4 py-2.5 text-center font-semibold text-gray-900">
                      {m.availableStock}
                    </td>
                    <td className="px-4 py-2.5 text-center whitespace-nowrap">
                      <StatusBadge status={m.status} />
                    </td>
                    <td className="px-4 py-2.5 text-xs text-gray-600 whitespace-nowrap">
                      {m.clientName}
                    </td>
                    <td className="px-4 py-2.5 text-xs font-semibold text-gray-600 whitespace-nowrap">
                      <div className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-orange-500" />
                        {m.location}
                      </div>
                    </td>
                    <td className="px-4 py-2.5 text-center whitespace-nowrap">
                        <button
                          onClick={() => handleDownloadQr(m.id ?? m.nameId, m.price)}
                          disabled={!m.qrCodeUrl || qrLoadingId === (m.id ?? m.nameId)}
                          title={m.qrCodeUrl ? "Download QR Code" : "QR code not available"}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-semibold shadow active:scale-95 transition disabled:opacity-50 cursor-pointer ${
                            m.qrCodeUrl
                              ? "bg-amber-500 hover:bg-amber-600 text-white"
                              : "bg-gray-200 text-gray-400 cursor-not-allowed"
                          }`}
                        >
                          {qrLoadingId === (m.id ?? m.nameId) ? (
                            <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          ) : (
                            <>
                              <Download className="w-3 h-3" />
                              <span>QR</span>
                            </>
                          )}
                        </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={9}
                    className="px-4 py-10 text-center text-gray-400 text-sm"
                  >
                    No machines found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-2.5 bg-gray-50 border-t border-gray-200 text-xs text-gray-500 flex justify-between">
          <span>
            Showing {searchedMachines.length} of {machines.length} entries
          </span>
          <span>Last updated: Just Now</span>
        </div>
      </div>
    </>
  );
}
