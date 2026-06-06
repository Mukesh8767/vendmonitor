import React from "react";
import { AlertTriangle, BellRing, CheckCircle2, Mail, MessageSquare, PackageOpen } from "lucide-react";
import { NotificationLimitAlert } from "../lib/api";

export interface StockAlertMachine {
  id?: string;
  nameId?: string;
  name?: string;
  location?: string;
  availableStock: number;
  totalCapacity?: number;
  maintainerEmail?: string;
  maintainerPhone?: string;
}

interface NotificationCenterProps {
  machines: StockAlertMachine[];
  quotaAlerts: NotificationLimitAlert[];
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

export default function NotificationCenter({ machines, quotaAlerts, loading = false }: NotificationCenterProps) {
  const stockAlerts = machines
    .filter((machine) => Number(machine.availableStock ?? 0) <= 5)
    .sort((a, b) => Number(a.availableStock ?? 0) - Number(b.availableStock ?? 0));

  const criticalQuota = quotaAlerts.filter((alert) => alert.alertType === "critical").length;
  const warningQuota = Math.max(0, quotaAlerts.length - criticalQuota);

  return (
    <section className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs font-semibold text-gray-500 uppercase">Stock alerts</p>
            <PackageOpen className="w-4 h-4 text-orange-500" />
          </div>
          <p className="text-2xl font-bold text-gray-900 mt-2">{stockAlerts.length}</p>
          <p className="text-xs text-gray-600 mt-1">Machines at 5 units or below</p>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs font-semibold text-gray-500 uppercase">Quota warnings</p>
            <BellRing className="w-4 h-4 text-blue-500" />
          </div>
          <p className="text-2xl font-bold text-gray-900 mt-2">{warningQuota}</p>
          <p className="text-xs text-gray-600 mt-1">Email/SMS usage at 80% or more</p>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs font-semibold text-gray-500 uppercase">Quota critical</p>
            <AlertTriangle className="w-4 h-4 text-red-500" />
          </div>
          <p className="text-2xl font-bold text-red-600 mt-2">{criticalQuota}</p>
          <p className="text-xs text-gray-600 mt-1">Notification limit reached</p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-gray-900">Primary Stock Alert System</p>
              <p className="text-xs text-gray-500 mt-0.5">Backend sends low-stock alerts when available stock is 5 or less.</p>
            </div>
            <span className="text-[11px] font-semibold text-orange-700 bg-orange-50 border border-orange-200 rounded px-2 py-0.5">Threshold 5</span>
          </div>

          {loading ? (
            <div className="p-6 text-sm text-gray-500">Loading alert state...</div>
          ) : stockAlerts.length === 0 ? (
            <div className="p-6 flex items-start gap-3 text-sm text-gray-600">
              <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
              <div>
                <p className="font-semibold text-gray-900">No active low-stock machines</p>
                <p className="text-xs text-gray-500 mt-1">Every machine is currently above the backend alert threshold.</p>
              </div>
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {stockAlerts.slice(0, 6).map((machine) => {
                const level = levelForStock(Number(machine.availableStock ?? 0));
                const capacity = Number(machine.totalCapacity ?? 0);
                const fill = pct(Number(machine.availableStock ?? 0), capacity);
                const name = machine.nameId ?? machine.name ?? machine.id ?? "Machine";

                return (
                  <div key={machine.id ?? name} className="p-4">
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-semibold text-gray-900">{name}</p>
                          <span className={`text-[11px] font-semibold border rounded px-2 py-0.5 ${level.tone}`}>{level.label}</span>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">{machine.location || "Location not set"}</p>
                      </div>
                      <p className="text-sm font-bold text-gray-900">{machine.availableStock}/{capacity || "-"} stock</p>
                    </div>
                    <div className="mt-3 h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div className={Number(machine.availableStock) <= 2 ? "h-full bg-red-500" : "h-full bg-orange-500"} style={{ width: `${fill}%` }} />
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2 text-[11px] text-gray-500">
                      <span className="inline-flex items-center gap-1"><Mail className="w-3 h-3" />{machine.maintainerEmail || "No email"}</span>
                      <span className="inline-flex items-center gap-1"><MessageSquare className="w-3 h-3" />{machine.maintainerPhone || "No SMS number"}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-200">
            <p className="text-sm font-semibold text-gray-900">Notification Quota Alerts</p>
            <p className="text-xs text-gray-500 mt-0.5">Email and SMS monthly usage alerts from the backend quota service.</p>
          </div>

          {loading ? (
            <div className="p-6 text-sm text-gray-500">Loading quota alerts...</div>
          ) : quotaAlerts.length === 0 ? (
            <div className="p-6 flex items-start gap-3 text-sm text-gray-600">
              <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
              <div>
                <p className="font-semibold text-gray-900">No quota alerts</p>
                <p className="text-xs text-gray-500 mt-1">SMS and email usage are below the 80% warning level.</p>
              </div>
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {quotaAlerts.map((alert) => (
                <div key={`${alert.machineId}-${alert.message}`} className="p-4">
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold text-gray-900">{alert.machineName || alert.machineId}</p>
                        <span className={`text-[11px] font-semibold border rounded px-2 py-0.5 ${alert.alertType === "critical" ? "bg-red-50 text-red-700 border-red-200" : "bg-amber-50 text-amber-700 border-amber-200"}`}>{alert.alertType}</span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">{alert.location || "Location not set"}</p>
                    </div>
                    <p className="text-xs font-semibold text-gray-700">{alert.message}</p>
                  </div>

                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <div className="flex justify-between text-[11px] text-gray-500 mb-1">
                        <span>Email</span>
                        <span>{alert.emailUsed}/{alert.emailLimit}</span>
                      </div>
                      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div className={alert.emailLimitReached ? "h-full bg-red-500" : "h-full bg-blue-500"} style={{ width: `${alert.emailPercentage}%` }} />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-[11px] text-gray-500 mb-1">
                        <span>SMS</span>
                        <span>{alert.smsUsed}/{alert.smsLimit}</span>
                      </div>
                      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div className={alert.smsLimitReached ? "h-full bg-red-500" : "h-full bg-blue-500"} style={{ width: `${alert.smsPercentage}%` }} />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
