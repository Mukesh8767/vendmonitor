import React from "react";

import { VendingMachine } from "../page";

interface RevenueTabProps {
  machines: VendingMachine[];
  totalTodayRevenue: number;
  revPeriod: "Daily" | "Weekly" | "Monthly";
  setRevPeriod: (val: "Daily" | "Weekly" | "Monthly") => void;
  totalVolume: number;
}

export default function RevenueTab({
  machines,
  totalTodayRevenue,
  revPeriod,
  setRevPeriod,
  totalVolume,
}: RevenueTabProps) {
  const selectStyles =
    "bg-white border border-gray-300 rounded px-3 py-1.5 text-xs text-gray-700 font-medium focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 cursor-pointer transition-all";

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 bg-white rounded-lg border border-gray-200 overflow-hidden shadow-sm">
        <div className="p-4 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
          <span className="text-sm font-semibold text-gray-700">
            Gross Settlement Breakdown
          </span>
          <select
            value={revPeriod}
            onChange={(e) =>
              setRevPeriod(e.target.value as "Daily" | "Weekly" | "Monthly")
            }
            className={selectStyles}
          >
            <option>Daily</option>
            <option>Weekly</option>
            <option>Monthly</option>
          </select>
        </div>
        <div className="p-6 space-y-4">
          {machines.map((m) => (
            <div key={m.id} className="space-y-1.5">
              <div className="flex justify-between text-xs font-semibold text-gray-600">
                <span>
                  {m.id} ({m.location})
                </span>
                <span className="text-gray-900 font-bold">
                  ₹{m.todaySales.toFixed(2)}
                </span>
              </div>
              <div className="h-2 bg-gray-150 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-600 rounded-full"
                  style={{
                    width: `${
                      (m.todaySales / (totalTodayRevenue || 1)) * 100
                    }%`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm flex flex-col justify-between">
        <div>
          <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">
            Payout Margin
          </h4>
          <p className="text-4xl font-black text-[#ce935f]">
            ₹{totalVolume.toFixed(2)}
          </p>
          <p className="text-xs text-slate-500 font-bold mt-2">
            Aggregated Reseller gross yield settlements
          </p>
        </div>
        <div className="bg-blue-50 border border-blue-100 rounded p-4 mt-6">
          <p className="text-xs font-black text-blue-900">Direct Settlements</p>
          <p className="text-[11px] font-bold text-blue-700 mt-1 leading-relaxed">
            Reseller payout settlements are credited instantly straight in merchant
            profiles.
          </p>
        </div>
      </div>
    </div>
  );
}
