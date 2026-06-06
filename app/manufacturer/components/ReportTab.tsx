import React, { useState } from "react";
import { Filter, Download, Search } from "lucide-react";
import { StatusBadge, Spinner } from "../../components/UI";
import { Machine } from "../page";

interface ReportTabProps {
  machines: Machine[];
  onlineMachines: number;
  offlineMachines: number;
  totalRevenue: number;
  resellerFilter: string;
  setResellerFilter: (val: string) => void;
  resellerNames: string[];
  loading: boolean;
  filteredMachines: Machine[];
  profileKey: string;
  profileSalt: string;
  handleDownloadQr: (machineId: string, price: number) => void;
  qrLoadingId: string | null;
}

export default function ReportTab({
  machines,
  onlineMachines,
  offlineMachines,
  totalRevenue,
  resellerFilter,
  setResellerFilter,
  resellerNames,
  loading,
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
    const reseller = (m.resellerName ?? "").toLowerCase();
    const client = (m.clientName ?? "").toLowerCase();

    return machineId.includes(term) || nameId.includes(term) || reseller.includes(term) || client.includes(term);
  });

  const sel =
    "w-full bg-white border border-gray-300 rounded px-3 py-2 text-sm text-gray-700 font-medium focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 cursor-pointer transition";

  return (
    <>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-xs font-semibold text-gray-500 uppercase">
            Total Machines
          </p>
          <p className="text-2xl font-bold text-gray-900 mt-1">
            {machines.length}
          </p>
          <p className="text-xs text-gray-600 mt-1">{onlineMachines} online</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-xs font-semibold text-gray-500 uppercase">
            Online
          </p>
          <p className="text-2xl font-bold text-emerald-600 mt-1">
            {onlineMachines}
          </p>
          <p className="text-xs text-gray-600 mt-1">Active now</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-xs font-semibold text-gray-500 uppercase">
            Offline
          </p>
          <p className="text-2xl font-bold text-red-600 mt-1">
            {offlineMachines}
          </p>
          <p className="text-xs text-gray-600 mt-1">Need attention</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-xs font-semibold text-gray-500 uppercase">
            Total Revenue
          </p>
          <p className="text-2xl font-bold text-blue-600 mt-1">
            ₹{totalRevenue.toFixed(2)}
          </p>
          <p className="text-xs text-gray-600 mt-1">All-time</p>
        </div>
      </div>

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
                className={sel + " max-w-xs"}
              >
                {resellerNames.map((name) => (
                  <option key={name}>{name}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        {loading ? (
          <Spinner />
        ) : (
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
                  <th className="px-4 py-3 text-left">Reseller</th>
                  <th className="px-4 py-3 text-left">Client</th>
                  <th className="px-4 py-3 text-center">QR</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {searchedMachines.length > 0 ? (
                  searchedMachines.map((m) => (
                    <tr
                      key={m.id ?? m.nameId}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      <td className="px-4 py-2.5 text-xs text-gray-500">
                        {m.statusDateTime}
                      </td>
                      <td className="px-4 py-2.5 font-semibold text-blue-600">
                        {m.nameId}
                      </td>
                      <td className="px-4 py-2.5 font-semibold text-orange-600">
                        ₹{m.price.toFixed(2)}
                      </td>
                      <td className="px-4 py-2.5 text-center font-medium text-gray-700">
                        {m.totalCapacity}
                      </td>
                      <td className="px-4 py-2.5 text-center font-semibold text-gray-900">
                        {m.availableStock}
                      </td>
                      <td className="px-4 py-2.5 text-center">
                        <StatusBadge status={m.status} />
                      </td>
                      <td className="px-4 py-2.5 text-xs text-gray-600">
                        {m.resellerName}
                      </td>
                      <td className="px-4 py-2.5 text-xs font-medium text-gray-800">
                        {m.clientName}
                      </td>
                      <td className="px-4 py-2.5 text-center whitespace-nowrap">
                        {profileKey && profileSalt ? (
                          <button
                            onClick={() =>
                              handleDownloadQr(m.id ?? m.nameId, m.price)
                            }
                            disabled={!m.qrCodeUrl}
                            title={m.qrCodeUrl ? "View QR Code" : "No QR code stored — generate from Inventory tab"}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-semibold shadow active:scale-95 transition cursor-pointer ${
                              m.qrCodeUrl
                                ? "bg-amber-500 hover:bg-amber-600 text-white"
                                : "bg-gray-200 text-gray-400 cursor-not-allowed"
                            }`}
                          >
                            <Download className="w-3 h-3" />
                            <span>QR</span>
                          </button>
                        ) : (
                          <span className="text-gray-400 text-xs">—</span>
                        )}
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
        )}
        <div className="px-4 py-2.5 bg-gray-50 border-t border-gray-200 text-xs text-gray-500 flex justify-between">
          <span>
            Showing {searchedMachines.length} of {machines.length}
          </span>
          <span>Last updated: Just now</span>
        </div>
      </div>
    </>
  );
}
