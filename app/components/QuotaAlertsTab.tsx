import React, { useState } from "react";
import { 
  AlertTriangle, 
  CheckCircle2, 
  Mail, 
  MessageSquare, 
  Search, 
  Filter, 
  BellRing, 
  MapPin, 
  Percent
} from "lucide-react";
import { NotificationLimitAlert } from "../lib/api";

interface QuotaAlertsTabProps {
  quotaAlerts: NotificationLimitAlert[];
  loading?: boolean;
}

export default function QuotaAlertsTab({ quotaAlerts, loading = false }: QuotaAlertsTabProps) {
  const [search, setSearch] = useState("");
  const [severityFilter, setSeverityFilter] = useState<"all" | "critical" | "warning">("all");

  const totalCount = quotaAlerts.length;
  const criticalCount = quotaAlerts.filter((alert) => alert.alertType === "critical" || alert.smsLimitReached || alert.emailLimitReached).length;
  const warningCount = Math.max(0, totalCount - criticalCount);

  // Filter alerts
  const filteredAlerts = quotaAlerts.filter((alert) => {
    const name = (alert.machineName || alert.machineId || "").toLowerCase();
    const location = (alert.location || "").toLowerCase();
    const searchMatch = name.includes(search.toLowerCase()) || location.includes(search.toLowerCase());

    const isCritical = alert.alertType === "critical" || alert.smsLimitReached || alert.emailLimitReached;
    let severityMatch = true;
    if (severityFilter === "critical") {
      severityMatch = isCritical;
    } else if (severityFilter === "warning") {
      severityMatch = !isCritical;
    }

    return searchMatch && severityMatch;
  });

  return (
    <div className="space-y-6">
      {/* Metrics Widgets */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Total Quota Alerts</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{totalCount}</p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
              <BellRing className="w-5 h-5" />
            </div>
          </div>
          <p className="text-xs text-gray-600 mt-2">SMS/Email usage &ge; 80%</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Critical Alerts</p>
              <p className="text-3xl font-bold text-red-600 mt-1">{criticalCount}</p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-red-50 flex items-center justify-center text-red-600">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
          <p className="text-xs text-gray-600 mt-2">100% quota limit reached</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Warning Alerts</p>
              <p className="text-3xl font-bold text-amber-500 mt-1">{warningCount}</p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-amber-50 flex items-center justify-center text-amber-500">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
          <p className="text-xs text-gray-600 mt-2">80% to 99% quota usage</p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search by Machine Name or Location..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-900 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-gray-500 shrink-0" />
          <span className="text-xs text-gray-600 font-medium">Status:</span>
          <select
            value={severityFilter}
            onChange={(e: any) => setSeverityFilter(e.target.value)}
            className="px-3 py-2 border border-gray-200 rounded-lg text-xs text-gray-700 bg-white focus:outline-none focus:border-blue-500"
          >
            <option value="all">All Alerts</option>
            <option value="critical">Critical (Limit Reached)</option>
            <option value="warning">Warning (&ge; 80% Usage)</option>
          </select>
        </div>
      </div>

      {/* Quota Alerts Grid */}
      {loading ? (
        <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-sm text-gray-500">
          Loading quota alert status...
        </div>
      ) : filteredAlerts.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center shadow-sm">
          <div className="mx-auto w-12 h-12 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600 mb-3">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-semibold text-gray-900">No quota alerts active</h3>
          <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
            {search || severityFilter !== "all" 
              ? "Try adjusting your search query or status filters."
              : "Email and SMS notifications usage across all machines is within healthy quota limits."
            }
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredAlerts.map((alert) => {
            const isCritical = alert.alertType === "critical" || alert.smsLimitReached || alert.emailLimitReached;
            const machineLabel = alert.machineName || alert.machineId;

            return (
              <div key={`${alert.machineId}-${alert.message}`} className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm hover:shadow-md transition flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h4 className="font-semibold text-gray-900 text-sm tracking-tight">{machineLabel}</h4>
                      <div className="flex items-center gap-1 text-gray-500 text-xs mt-0.5 font-normal">
                        <MapPin className="w-3.5 h-3.5 shrink-0" />
                        <span>{alert.location || "Location not set"}</span>
                      </div>
                    </div>
                    <span 
                      className={`text-[11px] font-semibold border rounded-full px-2.5 py-0.5 shrink-0 uppercase tracking-wider ${
                        isCritical
                          ? "bg-red-50 text-red-700 border-red-200" 
                          : "bg-amber-50 text-amber-700 border-amber-200"
                      }`}
                    >
                      {isCritical ? "critical" : "warning"}
                    </span>
                  </div>

                  {/* Warning message card box */}
                  <div className="mt-4 p-3 rounded-lg bg-gray-50 border border-gray-100 flex items-start gap-2.5">
                    <AlertTriangle className={`w-4 h-4 shrink-0 mt-0.5 ${isCritical ? "text-red-500" : "text-amber-500"}`} />
                    <p className="text-xs text-gray-700 font-medium leading-relaxed">{alert.message}</p>
                  </div>

                  {/* Usage progress gauges */}
                  <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Email usage bar */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-[11px] font-medium text-gray-500">
                        <span className="flex items-center gap-1"><Mail className="w-3 h-3 text-blue-500" /> Email Quota</span>
                        <span className="text-gray-900 font-bold">{alert.emailUsed} / {alert.emailLimit}</span>
                      </div>
                      <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
                        <div 
                          className={alert.emailLimitReached ? "h-full bg-gradient-to-r from-red-500 to-rose-600" : "h-full bg-gradient-to-r from-blue-500 to-indigo-600"} 
                          style={{ width: `${alert.emailPercentage}%` }} 
                        />
                      </div>
                      <div className="flex justify-between text-[9px] text-gray-400">
                        <span>Used</span>
                        <span>{alert.emailPercentage}%</span>
                      </div>
                    </div>

                    {/* SMS usage bar */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-[11px] font-medium text-gray-500">
                        <span className="flex items-center gap-1"><MessageSquare className="w-3 h-3 text-orange-500" /> SMS Quota</span>
                        <span className="text-gray-900 font-bold">{alert.smsUsed} / {alert.smsLimit}</span>
                      </div>
                      <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
                        <div 
                          className={alert.smsLimitReached ? "h-full bg-gradient-to-r from-red-500 to-rose-600" : "h-full bg-gradient-to-r from-orange-500 to-amber-500"} 
                          style={{ width: `${alert.smsPercentage}%` }} 
                        />
                      </div>
                      <div className="flex justify-between text-[9px] text-gray-400">
                        <span>Used</span>
                        <span>{alert.smsPercentage}%</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
