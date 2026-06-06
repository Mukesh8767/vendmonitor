import React from "react";
import { Search, Calendar, RefreshCw } from "lucide-react";
import { StatusBadge } from "../../components/UI";
import { Transaction } from "../page";

interface TransactionsTabProps {
  filteredTransactions: Transaction[];
  txSearch: string;
  setTxSearch: (val: string) => void;
  txStartDate: string;
  setTxStartDate: (val: string) => void;
  txEndDate: string;
  setTxEndDate: (val: string) => void;
}

export default function TransactionsTab({
  filteredTransactions,
  txSearch,
  setTxSearch,
  txStartDate,
  setTxStartDate,
  txEndDate,
  setTxEndDate,
}: TransactionsTabProps) {
  const inputStyles =
    "bg-white border border-gray-300 rounded px-3 py-1.5 text-xs text-gray-700 font-medium placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-all";

  return (
    <>
      <div className="bg-white rounded-lg border border-gray-200 p-4 space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
            <input
              value={txSearch}
              onChange={(e) => setTxSearch(e.target.value)}
              placeholder="Search ID, name, reference…"
              className={inputStyles + " pl-9 w-full"}
            />
          </div>
          <button
            onClick={() => {
              setTxSearch("");
              setTxStartDate("");
              setTxEndDate("");
            }}
            className="flex items-center gap-1.5 px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded text-xs font-medium cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Reset
          </button>
        </div>
        <div className="flex items-center gap-2 flex-wrap text-xs">
          <Calendar className="w-3.5 h-3.5 text-gray-500" />
          <input
            type="date"
            value={txStartDate}
            onChange={(e) => setTxStartDate(e.target.value)}
            className="border border-gray-300 rounded px-2 py-1 focus:outline-none focus:border-blue-500"
          />
          <span className="text-gray-400">→</span>
          <input
            type="date"
            value={txEndDate}
            onChange={(e) => setTxEndDate(e.target.value)}
            className="border border-gray-300 rounded px-2 py-1 focus:outline-none focus:border-blue-500"
          />
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-100 border-b border-gray-200">
              <tr className="text-[11px] font-semibold text-gray-700 uppercase tracking-wide">
                <th className="px-4 py-3 text-left">Transaction ID</th>
                <th className="px-4 py-3 text-left">Machine ID</th>
                <th className="px-4 py-3 text-left">Failure Reason</th>
                <th className="px-4 py-3 text-left">Reference</th>
                <th className="px-4 py-3 text-center">Amount Paid</th>
                <th className="px-4 py-3 text-center">Payment Mode</th>
                <th className="px-4 py-3 text-center">Status</th>
                <th className="px-4 py-3 text-left">Remitter Name</th>
                <th className="px-4 py-3 text-left">Remitter Phone</th>
                <th className="px-4 py-3 text-left">Remitter Account</th>
                <th className="px-4 py-3 text-left">Created Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredTransactions.map((tx) => (
                <tr key={tx.txId} className="hover:bg-gray-50">
                  <td className="px-4 py-2.5 font-mono text-[10px] text-gray-800 whitespace-nowrap">
                    {tx.txId}
                  </td>
                  <td className="px-4 py-2.5 font-mono text-[10px] text-gray-500 whitespace-nowrap">
                    {tx.machineId}
                  </td>
                  <td className="px-4 py-2.5 text-xs text-gray-500 whitespace-nowrap">
                    {tx.failureReason}
                  </td>
                  <td className="px-4 py-2.5 text-xs font-semibold text-gray-700 whitespace-nowrap">
                    {tx.reference}
                  </td>
                  <td className="px-4 py-2.5 text-center font-semibold text-orange-600 whitespace-nowrap">
                    ₹{tx.amountPaid.toFixed(2)}
                  </td>
                  <td className="px-4 py-2.5 text-center font-medium text-gray-700 whitespace-nowrap">
                    {tx.paymentMode}
                  </td>
                  <td className="px-4 py-2.5 text-center whitespace-nowrap">
                    <StatusBadge status={tx.status} />
                  </td>
                  <td className="px-4 py-2.5 text-xs font-semibold text-gray-800 whitespace-nowrap">
                    {tx.remitterName}
                  </td>
                  <td className="px-4 py-2.5 text-xs text-gray-500 whitespace-nowrap">
                    {tx.remitterPhone}
                  </td>
                  <td className="px-4 py-2.5 font-mono text-xs text-gray-600 whitespace-nowrap">
                    {tx.remitterAccount}
                  </td>
                  <td className="px-4 py-2.5 text-xs text-gray-600 whitespace-nowrap">
                    {tx.createdDate}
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
