import React, { useState } from "react";
import { 
  AlertTriangle, 
  CheckCircle2, 
  Mail, 
  MessageSquare, 
  Search, 
  Filter, 
  PackageOpen, 
  MapPin, 
  User, 
  Phone
} from "lucide-react";
import { StockAlertMachine } from "./NotificationCenter";

interface StockAlertsTabProps {
  machines: StockAlertMachine[];
  loading?: boolean;
}

function pct(value: number, total?: number) {
  if (!total || total <= 0) return 0;
  return Math.min(100, Math.max(0, Math.round((value / total) * 100)));
}

function levelForStock(stock: number) {
  if (stock <= 0) return { label: "Empty", tone: "text-red-700 bg-red-50 border-red-200" };
  if (stock <= 2) return { label: "Critical", tone: "text-red-700 bg-red-50 border-red-200" };
  return { label: "Low", tone: "text-amber-700 bg-amber-50 border-amber-200" };
}

export default function StockAlertsTab({ machines, loading = false }: StockAlertsTabProps) {
  const [search, setSearch] = useState("");
  const [severityFilter, setSeverityFilter] = useState<"all" | "empty" | "critical" | "low">("all");

  const stockAlerts = machines
    .filter((machine) => Number(machine.availableStock ?? 0) <= 5)
    .sort((a, b) => Number(a.availableStock ?? 0) - Number(b.availableStock ?? 0));

  // Count states for metrics widgets
  const totalCount = stockAlerts.length;
  const emptyCount = stockAlerts.filter(m => Number(m.availableStock ?? 0) === 0).length;
  const criticalCount = stockAlerts.filter(m => {
    const s = Number(m.availableStock ?? 0);
    return s > 0 && s <= 2;
  }).length;
  const lowCount = stockAlerts.filter(m => {
    const s = Number(m.availableStock ?? 0);
    return s > 2 && s <= 5;
  }).length;

  // Filter stock alerts
  const filteredAlerts = stockAlerts.filter((machine) => {
    const name = (machine.nameId ?? machine.name ?? machine.id ?? "").toLowerCase();
    const location = (machine.location ?? "").toLowerCase();
    const searchMatch = name.includes(search.toLowerCase()) || location.includes(search.toLowerCase());

    const stock = Number(machine.availableStock ?? 0);
    let severityMatch = true;
    if (severityFilter === "empty") {
      severityMatch = stock === 0;
    } else if (severityFilter === "critical") {
      severityMatch = stock > 0 && stock <= 2;
    } else if (severityFilter === "low") {
      severityMatch = stock > 2 && stock <= 5;
    }

    return searchMatch && severityMatch;
  });

  return (
    <div className="space-y-6">
      {/* Metrics Widgets */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Total Alerts</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{totalCount}</p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-orange-50 flex items-center justify-center text-orange-600">
              <PackageOpen className="w-5 h-5" />
            </div>
          </div>
          <p className="text-xs text-gray-600 mt-2">Machines &le; 5 units</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Empty</p>
              <p className="text-3xl font-bold text-red-600 mt-1">{emptyCount}</p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-red-50 flex items-center justify-center text-red-600">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
          <p className="text-xs text-gray-600 mt-2">Out of stock completely</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Critical</p>
              <p className="text-3xl font-bold text-red-500 mt-1">{criticalCount}</p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-red-50/50 flex items-center justify-center text-red-500">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
          <p className="text-xs text-gray-600 mt-2">1 to 2 units remaining</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Low Stock</p>
              <p className="text-3xl font-bold text-amber-600 mt-1">{lowCount}</p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-amber-50 flex items-center justify-center text-amber-600">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
          <p className="text-xs text-gray-600 mt-2">3 to 5 units remaining</p>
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
          <span className="text-xs text-gray-600 font-medium">Severity:</span>
          <select
            value={severityFilter}
            onChange={(e: any) => setSeverityFilter(e.target.value)}
            className="px-3 py-2 border border-gray-200 rounded-lg text-xs text-gray-700 bg-white focus:outline-none focus:border-blue-500"
          >
            <option value="all">All Levels</option>
            <option value="empty">Empty (0)</option>
            <option value="critical">Critical (1-2)</option>
            <option value="low">Low (3-5)</option>
          </select>
        </div>
      </div>

      {/* Alerts Grid */}
      {loading ? (
        <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-sm text-gray-500">
          Loading stock alert status...
        </div>
      ) : filteredAlerts.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center shadow-sm">
          <div className="mx-auto w-12 h-12 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600 mb-3">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-semibold text-gray-900">No active stock alerts found</h3>
          <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
            {search || severityFilter !== "all" 
              ? "Try adjusting your search query or severity filters."
              : "All active machines in the network have stock levels exceeding the alert threshold."
            }
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAlerts.map((machine) => {
            const level = levelForStock(Number(machine.availableStock ?? 0));
            const capacity = Number(machine.totalCapacity ?? 0);
            const fill = pct(Number(machine.availableStock ?? 0), capacity);
            const name = machine.nameId ?? machine.name ?? machine.id ?? "Machine";

            return (
              <div key={machine.id ?? name} className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm hover:shadow-md transition flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h4 className="font-semibold text-gray-900 text-sm tracking-tight">{name}</h4>
                      <p className="text-[11px] text-gray-400 mt-0.5 font-mono">ID: {machine.id || "N/A"}</p>
                    </div>
                    <span className={`text-[11px] font-semibold border rounded-full px-2.5 py-0.5 shrink-0 ${level.tone}`}>
                      {level.label}
                    </span>
                  </div>

                  <div className="mt-4 flex items-center justify-between text-xs font-semibold text-gray-700">
                    <span className="flex items-center gap-1 text-gray-500 font-normal">
                      <MapPin className="w-3.5 h-3.5 shrink-0" />
                      {machine.location || "Location not set"}
                    </span>
                    <span className="text-gray-900 font-bold">{machine.availableStock} / {capacity || "-"} units</span>
                  </div>

                  {/* Stock Fill Bar */}
                  <div className="mt-3.5">
                    <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
                      <div 
                        className={Number(machine.availableStock) <= 2 ? "h-full bg-gradient-to-r from-red-500 to-rose-600" : "h-full bg-gradient-to-r from-amber-500 to-orange-500"} 
                        style={{ width: `${fill}%` }} 
                      />
                    </div>
                    <div className="flex justify-between items-center text-[10px] text-gray-400 mt-1.5">
                      <span>Empty</span>
                      <span>{fill}% remaining</span>
                      <span>Capacity ({capacity})</span>
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-gray-100 flex flex-col gap-2">
                  <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                    <User className="w-3 h-3" /> Maintainer Contacts
                  </p>
                  <div className="grid grid-cols-2 gap-2 mt-1">
                    {machine.maintainerEmail ? (
                      <a
                        href={`mailto:${machine.maintainerEmail}`}
                        className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg bg-blue-50 border border-blue-100 text-blue-700 text-xs font-medium hover:bg-blue-100 transition-colors"
                        title={machine.maintainerEmail}
                      >
                        <Mail className="w-3.5 h-3.5" />
                        <span>Email</span>
                      </a>
                    ) : (
                      <span className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg bg-gray-50 border border-gray-100 text-gray-400 text-xs font-medium cursor-not-allowed">
                        <Mail className="w-3.5 h-3.5" />
                        <span>No Email</span>
                      </span>
                    )}

                    {machine.maintainerPhone ? (
                      <a
                        href={`tel:${machine.maintainerPhone}`}
                        className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg bg-orange-50 border border-orange-100 text-orange-700 text-xs font-medium hover:bg-orange-100 transition-colors"
                        title={machine.maintainerPhone}
                      >
                        <Phone className="w-3.5 h-3.5" />
                        <span>Call / SMS</span>
                      </a>
                    ) : (
                      <span className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg bg-gray-50 border border-gray-100 text-gray-400 text-xs font-medium cursor-not-allowed">
                        <Phone className="w-3.5 h-3.5" />
                        <span>No Phone</span>
                      </span>
                    )}
                  </div>
                  
                  {/* Text details for copy/reference */}
                  <div className="text-[10px] text-gray-500 mt-1 space-y-0.5 leading-none">
                    {machine.maintainerEmail && <div className="truncate">Email: {machine.maintainerEmail}</div>}
                    {machine.maintainerPhone && <div>SMS: {machine.maintainerPhone}</div>}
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
