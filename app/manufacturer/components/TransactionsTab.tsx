import React from "react";
import { Search, Calendar, RefreshCw, Download } from "lucide-react";
import { StatusBadge, Spinner } from "../../components/UI";
import { Transaction } from "../page";

interface TransactionsTabProps {
  transactions: Transaction[];
  filteredTx: Transaction[];
  txSearch: string;
  setTxSearch: (val: string) => void;
  txStartDate: string;
  setTxStartDate: (val: string) => void;
  txEndDate: string;
  setTxEndDate: (val: string) => void;
  loading: boolean;
  totalRevenue: number;
}

export default function TransactionsTab({
  transactions,
  filteredTx,
  txSearch,
  setTxSearch,
  txStartDate,
  setTxStartDate,
  txEndDate,
  setTxEndDate,
  loading,
  totalRevenue,
}: TransactionsTabProps) {
  const inp =
    "w-full bg-white border border-gray-300 rounded px-3 py-2 text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition font-medium";

  return (
    <>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-xs font-semibold text-gray-500 uppercase">
            Total Transactions
          </p>
          <p className="text-2xl font-bold text-gray-900 mt-1">
            {transactions.length}
          </p>
          <p className="text-xs text-gray-600 mt-1">All time</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-xs font-semibold text-gray-500 uppercase">
            Total Volume
          </p>
          <p className="text-2xl font-bold text-blue-600 mt-1">
            ₹{totalRevenue.toFixed(2)}
          </p>
          <p className="text-xs text-gray-600 mt-1">UPI collected</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-xs font-semibold text-gray-500 uppercase">
            Refund Failed
          </p>
          <p className="text-2xl font-bold text-red-600 mt-1">
            {transactions.filter((t) => t.status === "RefundFailed").length}
          </p>
          <p className="text-xs text-gray-600 mt-1">Needs attention</p>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 p-4 space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
            <input
              type="text"
              value={txSearch}
              onChange={(e) => setTxSearch(e.target.value)}
              placeholder="Search TX ID, name, reference, machine…"
              className={inp + " pl-9"}
            />
          </div>
          <button
            onClick={() => {
              setTxSearch("");
              setTxStartDate("");
              setTxEndDate("");
            }}
            className="flex items-center gap-1.5 px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded text-xs font-medium"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Reset
          </button>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Calendar className="w-3.5 h-3.5 text-gray-500" />
          <input
            type="date"
            value={txStartDate}
            onChange={(e) => setTxStartDate(e.target.value)}
            className="border border-gray-300 rounded px-2.5 py-1.5 text-xs focus:outline-none focus:border-blue-500"
          />
          <span className="text-gray-400 text-xs">→</span>
          <input
            type="date"
            value={txEndDate}
            onChange={(e) => setTxEndDate(e.target.value)}
            className="border border-gray-300 rounded px-2.5 py-1.5 text-xs focus:outline-none focus:border-blue-500"
          />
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
                  <th className="px-4 py-3 text-left">TX ID</th>
                  <th className="px-4 py-3 text-left">Machine</th>
                  <th className="px-4 py-3 text-left">Reference</th>
                  <th className="px-4 py-3 text-center">Amount</th>
                  <th className="px-4 py-3 text-center">Mode</th>
                  <th className="px-4 py-3 text-center">Status</th>
                  <th className="px-4 py-3 text-left">Remitter</th>
                  <th className="px-4 py-3 text-left">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredTx.length > 0 ? (
                  filteredTx.map((t) => (
                    <tr key={t.txId} className="hover:bg-gray-50">
                      <td className="px-4 py-2.5 font-mono text-[10px] text-blue-600 truncate max-w-[100px]">
                        {t.txId.slice(0, 14)}…
                      </td>
                      <td className="px-4 py-2.5 font-mono text-[10px] text-blue-600">
                        {t.machineId.slice(0, 14)}
                      </td>
                      <td className="px-4 py-2.5 font-semibold text-gray-900">
                        {t.reference}
                      </td>
                      <td className="px-4 py-2.5 text-center font-semibold text-orange-600">
                        ₹{t.amount.toFixed(2)}
                      </td>
                      <td className="px-4 py-2.5 text-center font-medium text-gray-700">
                        {t.paymentMode}
                      </td>
                      <td className="px-4 py-2.5 text-center">
                        <StatusBadge status={t.status} />
                      </td>
                      <td className="px-4 py-2.5 text-xs text-gray-600">
                        {t.remitterName.slice(0, 22)}
                      </td>
                      <td className="px-4 py-2.5 text-xs text-gray-600">
                        {t.createdDate}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={8}
                      className="px-4 py-10 text-center text-gray-400"
                    >
                      No transactions found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
        <div className="px-4 py-2.5 bg-gray-50 border-t border-gray-200 text-xs text-gray-500 flex justify-between">
          <span>
            {filteredTx.length} result{filteredTx.length !== 1 ? "s" : ""}
          </span>
          <button className="text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1">
            <Download className="w-3.5 h-3.5" /> Export
          </button>
        </div>
      </div>
    </>
  );
}
