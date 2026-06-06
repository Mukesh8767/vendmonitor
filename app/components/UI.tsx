import React from "react";

export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    ONLINE: "bg-emerald-50 text-emerald-700 border-emerald-200",
    OFFLINE: "bg-red-50 text-red-600 border-red-200",
    Completed: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Verified: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Success: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Refunded: "bg-amber-50 text-amber-700 border-amber-200",
    RefundFailed: "bg-red-50 text-red-600 border-red-200",
    Failed: "bg-red-50 text-red-600 border-red-200",
    Pending: "bg-orange-50 text-orange-700 border-orange-200",
    "Not Completed": "bg-red-50 text-red-600 border-red-200",
    "API Error": "bg-red-50 text-red-600 border-red-200",
    Error: "bg-red-50 text-red-600 border-red-200",
    "Not Found": "bg-red-50 text-red-600 border-red-200",
    Unknown: "bg-gray-50 text-gray-500 border-gray-200",
    Active: "bg-emerald-50 text-emerald-700 border-emerald-200",
  };
  return (
    <span
      className={`inline-block px-2.5 py-0.5 rounded text-[11px] font-semibold border ${
        map[status] ?? "bg-gray-50 text-gray-500 border-gray-200"
      }`}
    >
      {status}
    </span>
  );
}

export function Spinner() {
  return (
    <div className="flex items-center justify-center py-12">
      <div className="w-7 h-7 border-2 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
    </div>
  );
}
