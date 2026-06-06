import React from "react";
import { Spinner } from "../../components/UI";
import { Machine, Transaction, RevenueRecord } from "../page";

interface RevenueTabProps {
  revenueRecords: RevenueRecord[];
  transactions: Transaction[];
  machines: Machine[];
  totalRevenue: number;
  avgRevenue: number;
  loading: boolean;
}

export default function RevenueTab({
  revenueRecords,
  transactions,
  machines,
  totalRevenue,
  avgRevenue,
  loading,
}: RevenueTabProps) {
  return (
    <>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-xs font-semibold text-gray-500 uppercase">
            Total Revenue
          </p>
          <p className="text-2xl font-bold text-gray-900 mt-1">
            ₹{totalRevenue.toFixed(2)}
          </p>
          <p className="text-xs text-gray-600 mt-1">Network lifetime</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-xs font-semibold text-gray-500 uppercase">
            Transactions
          </p>
          <p className="text-2xl font-bold text-gray-900 mt-1">
            {transactions.length}
          </p>
          <p className="text-xs text-gray-600 mt-1">All payments</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-xs font-semibold text-gray-500 uppercase">
            Avg per Machine
          </p>
          <p className="text-2xl font-bold text-gray-900 mt-1">
            ₹{avgRevenue.toFixed(2)}
          </p>
          <p className="text-xs text-gray-600 mt-1">{machines.length} machines</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-xs font-semibold text-gray-500 uppercase">
            Refund Failed
          </p>
          <p className="text-2xl font-bold text-red-600 mt-1">
            ₹0.00
          </p>
          <p className="text-xs text-gray-600 mt-1">Pending resolution</p>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        {loading ? (
          <Spinner />
        ) : revenueRecords.length > 0 ? (
          <table className="w-full text-sm">
            <thead className="bg-gray-100 border-b border-gray-200">
              <tr className="text-[11px] font-semibold text-gray-700 uppercase tracking-wide">
                <th className="px-4 py-3 text-left">Start Date</th>
                <th className="px-4 py-3 text-left">End Date</th>
                <th className="px-4 py-3 text-left">Period</th>
                <th className="px-4 py-3 text-right">Revenue</th>
              </tr>
            </thead>
            <tbody>
              {revenueRecords.map((r, i) => (
                <tr key={i} className="hover:bg-gray-50 border-b border-gray-200">
                  <td className="px-4 py-3 font-medium text-gray-700">
                    {r.startDate}
                  </td>
                  <td className="px-4 py-3 font-medium text-gray-700">
                    {r.endDate}
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-block px-2 py-1 bg-blue-50 text-blue-700 text-[10px] font-semibold rounded border border-blue-200">
                      {r.period}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right font-bold text-lg text-gray-900">
                    ₹{r.revenue.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="px-4 py-10 text-center text-sm text-gray-400">
            Revenue breakdown computed from {transactions.length} transaction(s):{" "}
            <strong className="text-gray-700">₹{totalRevenue.toFixed(2)}</strong>
          </div>
        )}
      </div>
    </>
  );
}
