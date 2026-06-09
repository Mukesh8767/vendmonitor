"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Users,
  RefreshCw,
  Search,
  Eye,
  EyeOff,
  Copy,
  Check,
} from "lucide-react";
import { api, getItems } from "../../lib/api";
import { Spinner } from "../../components/UI";

interface ClientItem {
  id: string;
  emailAddress: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  key: string;
  salt: string;
  resellerName: string;
}

interface InviteClientTabProps {
  products?: any[];
  addToast: (message: string) => void;
  setActiveTab?: (tab: any) => void;
}

export default function InviteClientTab({ addToast }: InviteClientTabProps) {
  const [clients, setClients] = useState<ClientItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [revealedSalts, setRevealedSalts] = useState<Record<string, boolean>>({});
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const fetchClients = useCallback(async () => {
    setLoading(true);
    try {
      const payload = await api.user.clients();
      const items = getItems<any>(payload);
      setClients(
        items.map((c: any) => ({
          id: c.id ?? "",
          emailAddress: c.emailAddress ?? c.email ?? "",
          firstName: c.firstName ?? "",
          lastName: c.lastName ?? "",
          phoneNumber: c.phoneNumber ?? "—",
          key: c.key ?? "",
          salt: c.salt ?? "",
          resellerName: c.resellerName ?? "Direct",
        }))
      );
    } catch (err: any) {
      addToast(err?.message ?? "Failed to load clients.");
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    fetchClients();
  }, [fetchClients]);

  const toggleSalt = (id: string) => {
    setRevealedSalts((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const copyToClipboard = async (text: string, fieldId: string) => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(fieldId);
      setTimeout(() => setCopiedField(null), 2000);
    } catch {
      addToast("Failed to copy to clipboard.");
    }
  };

  const filtered = clients.filter((c) => {
    const q = search.toLowerCase();
    return (
      !q ||
      c.emailAddress.toLowerCase().includes(q) ||
      c.firstName.toLowerCase().includes(q) ||
      c.lastName.toLowerCase().includes(q) ||
      c.resellerName.toLowerCase().includes(q) ||
      (c.phoneNumber && c.phoneNumber.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-4">
      {/* ─── Header Bar ─── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
        <div>
          <h2 className="text-base font-bold text-gray-900">All Clients</h2>
          <p className="text-xs text-gray-500 mt-0.5">
            {clients.length} client{clients.length !== 1 ? "s" : ""} registered
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search clients…"
              className="pl-8 pr-3 py-2 text-xs bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 w-48 transition"
            />
          </div>
          <button
            onClick={fetchClients}
            disabled={loading}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-gray-100 text-gray-600 text-xs font-medium hover:bg-gray-200 transition cursor-pointer disabled:opacity-50"
            title="Refresh"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* ─── Table ─── */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
        {loading ? (
          <div className="py-12">
            <Spinner />
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr className="text-[11px] font-semibold text-gray-600 uppercase tracking-wider">
                    <th className="px-5 py-4 text-left">Client</th>
                    <th className="px-5 py-4 text-left">Email</th>
                    <th className="px-5 py-4 text-left">Phone</th>
                    <th className="px-5 py-4 text-left">Reseller</th>
                    <th className="px-5 py-4 text-left">Easebuzz Key</th>
                    <th className="px-5 py-4 text-left">Easebuzz Salt</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filtered.length > 0 ? (
                    filtered.map((client) => {
                      const fullName =
                        `${client.firstName} ${client.lastName}`.trim() || "—";
                      const saltVisible = revealedSalts[client.id];

                      return (
                        <tr
                          key={client.id}
                          className="hover:bg-gray-50 transition-colors"
                        >
                          {/* Client Name */}
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-100 to-indigo-100 border border-blue-200 flex items-center justify-center shrink-0">
                                <span className="text-xs font-bold text-blue-700">
                                  {(client.firstName?.[0] ?? "C").toUpperCase()}
                                </span>
                              </div>
                              <span className="font-semibold text-gray-900 text-sm whitespace-nowrap">
                                {fullName}
                              </span>
                            </div>
                          </td>

                          {/* Email */}
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-1.5 group">
                              <span className="text-xs text-gray-700 font-mono">
                                {client.emailAddress || "—"}
                              </span>
                              {client.emailAddress && (
                                <button
                                  onClick={() =>
                                    copyToClipboard(
                                      client.emailAddress,
                                      `email-${client.id}`
                                    )
                                  }
                                  className="opacity-0 group-hover:opacity-100 transition p-0.5 rounded text-gray-400 hover:text-blue-600 cursor-pointer"
                                  title="Copy"
                                >
                                  {copiedField === `email-${client.id}` ? (
                                    <Check className="w-3 h-3 text-green-600" />
                                  ) : (
                                    <Copy className="w-3 h-3" />
                                  )}
                                </button>
                              )}
                            </div>
                          </td>

                          {/* Phone */}
                          <td className="px-5 py-4">
                            <span className="text-xs text-gray-700">
                              {client.phoneNumber || "—"}
                            </span>
                          </td>

                          {/* Reseller */}
                          <td className="px-5 py-4">
                            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold bg-purple-50 text-purple-700 border border-purple-100 whitespace-nowrap">
                              {client.resellerName}
                            </span>
                          </td>

                          {/* Easebuzz Key */}
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-1.5 group">
                              <span className="text-xs text-gray-700 font-mono">
                                {client.key || "—"}
                              </span>
                              {client.key && (
                                <button
                                  onClick={() =>
                                    copyToClipboard(client.key, `key-${client.id}`)
                                  }
                                  className="opacity-0 group-hover:opacity-100 transition p-0.5 rounded text-gray-400 hover:text-orange-600 cursor-pointer"
                                  title="Copy Key"
                                >
                                  {copiedField === `key-${client.id}` ? (
                                    <Check className="w-3 h-3 text-green-600" />
                                  ) : (
                                    <Copy className="w-3 h-3" />
                                  )}
                                </button>
                              )}
                            </div>
                          </td>

                          {/* Easebuzz Salt */}
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-1.5 group">
                              <span className="text-xs text-gray-700 font-mono">
                                {client.salt
                                  ? saltVisible
                                    ? client.salt
                                    : "••••••••••"
                                  : "—"}
                              </span>
                              {client.salt && (
                                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition">
                                  <button
                                    onClick={() => toggleSalt(client.id)}
                                    className="p-0.5 rounded text-gray-400 hover:text-indigo-600 cursor-pointer"
                                    title={saltVisible ? "Hide Salt" : "Show Salt"}
                                  >
                                    {saltVisible ? (
                                      <EyeOff className="w-3 h-3" />
                                    ) : (
                                      <Eye className="w-3 h-3" />
                                    )}
                                  </button>
                                  <button
                                    onClick={() =>
                                      copyToClipboard(
                                        client.salt,
                                        `salt-${client.id}`
                                      )
                                    }
                                    className="p-0.5 rounded text-gray-400 hover:text-indigo-600 cursor-pointer"
                                    title="Copy Salt"
                                  >
                                    {copiedField === `salt-${client.id}` ? (
                                      <Check className="w-3 h-3 text-green-600" />
                                    ) : (
                                      <Copy className="w-3 h-3" />
                                    )}
                                  </button>
                                </div>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-5 py-14 text-center"
                      >
                        <div className="flex flex-col items-center gap-2">
                          <div className="w-12 h-12 bg-blue-50 rounded-full flex items-center justify-center">
                            <Users className="w-5 h-5 text-blue-400" />
                          </div>
                          <p className="text-sm font-semibold text-gray-700">
                            {search ? "No clients match your search" : "No clients found"}
                          </p>
                          <p className="text-xs text-gray-400">
                            {search
                              ? "Try a different keyword"
                              : "Clients will appear here once registered by you or your resellers."}
                          </p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
