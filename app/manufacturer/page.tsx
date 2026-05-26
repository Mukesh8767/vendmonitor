"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard, Receipt, BarChart3, Package, ShieldCheck, Cpu,
  LogOut, Search, Plus, Trash2, Upload, Calendar, Filter, Download, RefreshCw, AlertCircle, Zap
} from "lucide-react";

/* ─── Types ─── */
interface Machine {
  statusDateTime: string; nameId: string; price: number;
  totalCapacity: number; availableStock: number;
  status: "ONLINE" | "OFFLINE"; resellerName: string; clientName: string;
}
interface Transaction {
  txId: string; machineId: string; reference: string; amount: number;
  paymentMode: string; status: "RefundFailed" | "Refunded" | "Completed" | "Failed";
  remitterName: string; remitterPhone: string; remitterAccount: string; createdDate: string;
}
interface Product { name: string; description: string; }
interface KYCUser {
  firstName: string; lastName: string; email: string; role: string;
  status: "Completed" | "Pending";
}
type TabType = "report" | "transactions" | "revenue" | "products" | "kyc" | "machines";

/* ─── Nav config ─── */
const NAV_ITEMS: { id: TabType; label: string }[] = [
  { id: "report",       label: "Machine Report" },
  { id: "transactions", label: "Transactions" },
  { id: "revenue",      label: "Revenue" },
  { id: "products",     label: "Products" },
  { id: "kyc",          label: "KYC Status" },
  { id: "machines",     label: "Inventory" },
];

/* ─── Status Badge ─── */
function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    ONLINE:       "bg-emerald-50 text-emerald-700 border-emerald-200",
    OFFLINE:      "bg-red-50 text-red-600 border-red-200",
    Completed:    "bg-emerald-50 text-emerald-700 border-emerald-200",
    Refunded:     "bg-amber-50 text-amber-700 border-amber-200",
    RefundFailed: "bg-red-50 text-red-600 border-red-200",
    Failed:       "bg-red-50 text-red-600 border-red-200",
  };
  return (
    <span className={`inline-block px-2 py-0.5 rounded text-[11px] font-semibold border ${map[status] ?? "bg-gray-50 text-gray-500 border-gray-200"}`}>
      {status}
    </span>
  );
}

export default function ManufacturerConsole() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userEmail, setUserEmail] = useState("");
  const [activeTab, setActiveTab] = useState<TabType>("report");

  /* Auth guard */
  useEffect(() => {
    const role  = localStorage.getItem("vendor_monitor_role");
    const email = localStorage.getItem("vendor_monitor_email");
    if (role !== "manufacturer") router.push("/");
    else { setIsAuthenticated(true); setUserEmail(email || "managesigma@gmail.com"); }
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem("vendor_monitor_role");
    localStorage.removeItem("vendor_monitor_email");
    router.push("/");
  };

  /* ─── Data State ─── */
  const [machines, setMachines] = useState<Machine[]>([
    { statusDateTime: "26 May 2026, 11:20 am", nameId: "Napk_0012", price: 10.00, totalCapacity: 25, availableStock: 25, status: "ONLINE",  resellerName: "Comfyclear Rahul",  clientName: "Meditech Hygiene Sudhir" },
    { statusDateTime: "1 Jan 2026, 05:30 am",  nameId: "Napk_0005", price: 1.00,  totalCapacity: 25, availableStock: 0,  status: "OFFLINE", resellerName: "Siddharth Mishra", clientName: "Abhishek Hatterkar" },
    { statusDateTime: "10 Nov 2025, 01:23 pm", nameId: "Napk_0004", price: 1.00,  totalCapacity: 25, availableStock: 20, status: "OFFLINE", resellerName: "Siddharth Mishra", clientName: "amol dgz" },
    { statusDateTime: "22 May 2026, 04:40 pm", nameId: "Napk_0001", price: 1.00,  totalCapacity: 20, availableStock: 19, status: "OFFLINE", resellerName: "Siddharth Mishra", clientName: "siddharth mishra" },
    { statusDateTime: "22 Apr 2026, 11:35 am", nameId: "Napk_0011", price: 5.00,  totalCapacity: 25, availableStock: 25, status: "OFFLINE", resellerName: "Siddharth Mishra", clientName: "Rajshri college" },
    { statusDateTime: "22 May 2026, 05:35 pm", nameId: "Napk_0003", price: 1.00,  totalCapacity: 25, availableStock: 10, status: "OFFLINE", resellerName: "Siddharth Mishra", clientName: "siddharth mishra" },
    { statusDateTime: "1 Jan 2026, 05:30 am",  nameId: "Napk_0006", price: 1.00,  totalCapacity: 25, availableStock: 0,  status: "OFFLINE", resellerName: "Siddharth Mishra", clientName: "siddharth mishra" },
    { statusDateTime: "26 May 2026, 11:19 am", nameId: "Napk_0013", price: 10.00, totalCapacity: 25, availableStock: 24, status: "ONLINE",  resellerName: "Comfyclear Rahul",  clientName: "Meditech Hygiene Sudhir" },
  ]);

  const [transactions] = useState<Transaction[]>([
    { txId: "cvatad05d1ba4c2b9b9734747fbfd34a", machineId: "103a125d-b4b9", reference: "104839479704", amount: 10.00, paymentMode: "UPI", status: "RefundFailed", remitterName: "RAHUL SURYAPRAKASH KEJALKAR", remitterPhone: "8857918187", remitterAccount: "XXXXXX9175", createdDate: "2026-05-25" },
    { txId: "cvat278b9b644a12ad47837a0fbe29bb", machineId: "103a125d-b4b9", reference: "281357848909", amount: 10.00, paymentMode: "UPI", status: "RefundFailed", remitterName: "RAHUL SURYAPRAKASH KEJALKAR", remitterPhone: "8857918187", remitterAccount: "XXXXXX9175", createdDate: "2026-05-25" },
    { txId: "cvata226b71d47ca9249f94d3cde213e", machineId: "103a125d-b4b9", reference: "87772075863",  amount: 10.00, paymentMode: "UPI", status: "RefundFailed", remitterName: "RAHUL SURYAPRAKASH KEJALKAR", remitterPhone: "8857918187", remitterAccount: "XXXXXX9175", createdDate: "2026-05-25" },
    { txId: "cvat1eaa10d64065b0fd73a526b3a828", machineId: "2f9365f8-c4c0", reference: "868331406079", amount: 10.00, paymentMode: "UPI", status: "Refunded",    remitterName: "RAHUL SURYAPRAKASH KEJALKAR", remitterPhone: "8857918187", remitterAccount: "XXXXXX9175", createdDate: "2026-05-25" },
  ]);

  const [products, setProducts] = useState<Product[]>([
    { name: "Napkin",  description: "Sanitary Napkin" },
    { name: "Water",   description: "Mineral Purified Water Bottle (500ml)" },
  ]);

  const [kycUsers] = useState<KYCUser[]>([
    { firstName: "Meditech Hygiene", lastName: "Sudhir",    email: "customercaremhc1@gmail.com",       role: "Client", status: "Completed" },
    { firstName: "Abhishek",         lastName: "Hatterkar", email: "abhishek.hattekar@invimatic.com",  role: "Client", status: "Completed" },
    { firstName: "amol",             lastName: "dgz",       email: "dgzmachines@gmail.com",            role: "Client", status: "Completed" },
  ]);

  /* Filters */
  const [resellerFilter, setResellerFilter] = useState("All Resellers");
  const [txSearch, setTxSearch]             = useState("");
  const [txStartDate, setTxStartDate]       = useState("");
  const [txEndDate, setTxEndDate]           = useState("");
  const [newProductName, setNewProductName]     = useState("");
  const [newProductDesc, setNewProductDesc]     = useState("");
  const [newMachineId, setNewMachineId]           = useState("");
  const [newMachinePrice, setNewMachinePrice]     = useState(1.00);
  const [showProductModal, setShowProductModal] = useState(false);

  const onlineMachines  = machines.filter(m => m.status === "ONLINE").length;
  const offlineMachines = machines.filter(m => m.status === "OFFLINE").length;
  const filteredMachines = machines.filter(m => resellerFilter === "All Resellers" || m.resellerName === resellerFilter);
  const filteredTx = transactions.filter(t => {
    const s = t.txId.includes(txSearch) || t.remitterName.toLowerCase().includes(txSearch.toLowerCase()) || t.reference.includes(txSearch);
    const d = (!txStartDate || t.createdDate >= txStartDate) && (!txEndDate || t.createdDate <= txEndDate);
    return s && d;
  });

  const inp = "w-full bg-white border border-gray-300 rounded px-3 py-2 text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition font-medium";
  const sel = "w-full bg-white border border-gray-300 rounded px-3 py-2 text-sm text-gray-700 font-medium focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 cursor-pointer transition";

  if (!isAuthenticated) return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-gray-50 to-orange-50">
      <Cpu className="w-8 h-8 text-blue-600 animate-pulse" />
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50" style={{ backgroundImage: "linear-gradient(180deg, #fafafa 0%, #fcf5ed 100%)" }}>

      {/* STICKY HEADER */}
      <header className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2 flex-shrink-0">
            <div className="w-7 h-7 rounded flex items-center justify-center bg-blue-600 text-white flex-shrink-0">
              <Cpu className="w-4 h-4" />
            </div>
            <div className="leading-tight">
              <p className="text-sm font-bold text-gray-900">SIGMATRONICS</p>
              <p className="text-[10px] text-gray-500">Manufacturer</p>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-1 flex-1 px-6">
            {NAV_ITEMS.map(item => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`px-3 py-2 rounded text-sm font-medium transition-colors whitespace-nowrap ${
                  activeTab === item.id
                    ? "bg-orange-50 text-orange-700 border border-orange-200"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-3 flex-shrink-0">
            <div className="hidden sm:block text-right">
              <p className="text-xs font-medium text-gray-600 truncate">{userEmail}</p>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-red-50 text-red-600 text-xs font-medium border border-red-200 hover:bg-red-100 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* PAGE HEADER */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-lg font-bold text-gray-900">
            {NAV_ITEMS.find(n => n.id === activeTab)?.label}
          </h1>
          <p className="text-xs text-gray-500 mt-1">Real-time data from your vending network</p>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <main className="max-w-7xl mx-auto px-6 py-6 space-y-4">

        {/* ─── TAB: MACHINE REPORT ─── */}
        {activeTab === "report" && (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white rounded-lg border border-gray-200 p-4">
                <p className="text-xs font-semibold text-gray-500 uppercase">Total Machines</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{machines.length}</p>
                <p className="text-xs text-gray-600 mt-1">{onlineMachines} online</p>
              </div>
              <div className="bg-white rounded-lg border border-gray-200 p-4">
                <p className="text-xs font-semibold text-gray-500 uppercase">Online</p>
                <p className="text-2xl font-bold text-emerald-600 mt-1">{onlineMachines}</p>
                <p className="text-xs text-gray-600 mt-1">Active now</p>
              </div>
              <div className="bg-white rounded-lg border border-gray-200 p-4">
                <p className="text-xs font-semibold text-gray-500 uppercase">Offline</p>
                <p className="text-2xl font-bold text-red-600 mt-1">{offlineMachines}</p>
                <p className="text-xs text-gray-600 mt-1">Need attention</p>
              </div>
              <div className="bg-white rounded-lg border border-gray-200 p-4">
                <p className="text-xs font-semibold text-gray-500 uppercase">Total Revenue</p>
                <p className="text-2xl font-bold text-blue-600 mt-1">$40.00</p>
                <p className="text-xs text-gray-600 mt-1">All-time</p>
              </div>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 p-4">
              <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
                <p className="text-sm font-medium text-gray-600">Machine Status Report</p>
                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4 text-gray-500" />
                  <select value={resellerFilter} onChange={e => setResellerFilter(e.target.value)} className={sel + " max-w-xs"}>
                    <option>All Resellers</option>
                    <option>Siddharth Mishra</option>
                    <option>Comfyclear Rahul</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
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
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {filteredMachines.map((m) => (
                      <tr key={m.nameId} className="hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-2.5 text-xs text-gray-500">{m.statusDateTime}</td>
                        <td className="px-4 py-2.5 font-semibold text-blue-600">{m.nameId}</td>
                        <td className="px-4 py-2.5 font-semibold text-orange-600">${m.price.toFixed(2)}</td>
                        <td className="px-4 py-2.5 text-center font-medium text-gray-700">{m.totalCapacity}</td>
                        <td className="px-4 py-2.5 text-center font-semibold text-gray-900">{m.availableStock}</td>
                        <td className="px-4 py-2.5 text-center"><StatusBadge status={m.status} /></td>
                        <td className="px-4 py-2.5 text-xs text-gray-600">{m.resellerName}</td>
                        <td className="px-4 py-2.5 text-xs font-medium text-gray-800">{m.clientName}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="px-4 py-2.5 bg-gray-50 border-t border-gray-200 text-xs text-gray-500 flex justify-between">
                <span>Showing {filteredMachines.length} of {machines.length}</span>
                <span>Last updated: Now</span>
              </div>
            </div>
          </>
        )}

        {/* ─── TAB: TRANSACTIONS ─── */}
        {activeTab === "transactions" && (
          <>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <div className="bg-white rounded-lg border border-gray-200 p-4">
                <p className="text-xs font-semibold text-gray-500 uppercase">Total Transactions</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{transactions.length}</p>
                <p className="text-xs text-gray-600 mt-1">All time</p>
              </div>
              <div className="bg-white rounded-lg border border-gray-200 p-4">
                <p className="text-xs font-semibold text-gray-500 uppercase">Total Volume</p>
                <p className="text-2xl font-bold text-blue-600 mt-1">${transactions.reduce((s,t)=>s+t.amount,0).toFixed(2)}</p>
                <p className="text-xs text-gray-600 mt-1">UPI collected</p>
              </div>
              <div className="bg-white rounded-lg border border-gray-200 p-4">
                <p className="text-xs font-semibold text-gray-500 uppercase">Refund Failed</p>
                <p className="text-2xl font-bold text-red-600 mt-1">{transactions.filter(t=>t.status==="RefundFailed").length}</p>
                <p className="text-xs text-gray-600 mt-1">Needs attention</p>
              </div>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 p-4 space-y-3">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
                  <input type="text" value={txSearch} onChange={e => setTxSearch(e.target.value)} placeholder="Search ID, name, reference…" className={inp + " pl-9"} />
                </div>
                <button onClick={() => { setTxSearch(""); setTxStartDate(""); setTxEndDate(""); }} className="flex items-center gap-1.5 px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded text-xs font-medium">
                  <RefreshCw className="w-3.5 h-3.5" /> Reset
                </button>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <Calendar className="w-3.5 h-3.5 text-gray-500" />
                <input type="date" value={txStartDate} onChange={e => setTxStartDate(e.target.value)} className="border border-gray-300 rounded px-2.5 py-1.5 text-xs focus:outline-none focus:border-blue-500" />
                <span className="text-gray-400 text-xs">→</span>
                <input type="date" value={txEndDate} onChange={e => setTxEndDate(e.target.value)} className="border border-gray-300 rounded px-2.5 py-1.5 text-xs focus:outline-none focus:border-blue-500" />
              </div>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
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
                    {filteredTx.length > 0 ? filteredTx.map((t) => (
                      <tr key={t.txId} className="hover:bg-gray-50">
                        <td className="px-4 py-2.5 font-mono text-[10px] text-blue-600 truncate">{t.txId.slice(0, 12)}…</td>
                        <td className="px-4 py-2.5 font-mono text-[10px] text-blue-600">{t.machineId}</td>
                        <td className="px-4 py-2.5 font-semibold text-gray-900">{t.reference}</td>
                        <td className="px-4 py-2.5 text-center font-semibold text-orange-600">${t.amount.toFixed(2)}</td>
                        <td className="px-4 py-2.5 text-center font-medium text-gray-700">{t.paymentMode}</td>
                        <td className="px-4 py-2.5 text-center"><StatusBadge status={t.status} /></td>
                        <td className="px-4 py-2.5 text-xs text-gray-600">{t.remitterName.slice(0, 20)}</td>
                        <td className="px-4 py-2.5 text-xs text-gray-600">{t.createdDate}</td>
                      </tr>
                    )) : (
                      <tr><td colSpan={8} className="px-4 py-8 text-center text-gray-400">No transactions found</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
              <div className="px-4 py-2.5 bg-gray-50 border-t border-gray-200 text-xs text-gray-500 flex justify-between">
                <span>{filteredTx.length} results</span>
                <button className="text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1">
                  <Download className="w-3.5 h-3.5" /> Export
                </button>
              </div>
            </div>
          </>
        )}

        {/* ─── TAB: REVENUE ─── */}
        {activeTab === "revenue" && (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white rounded-lg border border-gray-200 p-4">
                <p className="text-xs font-semibold text-gray-500 uppercase">Total Revenue</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">$40.00</p>
                <p className="text-xs text-gray-600 mt-1">Network lifetime</p>
              </div>
              <div className="bg-white rounded-lg border border-gray-200 p-4">
                <p className="text-xs font-semibold text-gray-500 uppercase">Today</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">$40.00</p>
                <p className="text-xs text-gray-600 mt-1">May 25–26, 2026</p>
              </div>
              <div className="bg-white rounded-lg border border-gray-200 p-4">
                <p className="text-xs font-semibold text-gray-500 uppercase">Transactions</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{transactions.length}</p>
                <p className="text-xs text-gray-600 mt-1">All payments</p>
              </div>
              <div className="bg-white rounded-lg border border-gray-200 p-4">
                <p className="text-xs font-semibold text-gray-500 uppercase">Avg per Machine</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">$5.00</p>
                <p className="text-xs text-gray-600 mt-1">$40 ÷ 8 nodes</p>
              </div>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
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
                  <tr className="hover:bg-gray-50 border-b border-gray-200">
                    <td className="px-4 py-3 font-medium text-gray-700">May 25, 2026</td>
                    <td className="px-4 py-3 font-medium text-gray-700">May 26, 2026</td>
                    <td className="px-4 py-3"><span className="inline-block px-2 py-1 bg-blue-50 text-blue-700 text-[10px] font-semibold rounded border border-blue-200">Daily</span></td>
                    <td className="px-4 py-3 text-right font-bold text-lg text-gray-900">$40.00</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* ─── TAB: PRODUCTS ─── */}
        {activeTab === "products" && (
          <>
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-gray-600">Product inventory</p>
              <button
                onClick={() => setShowProductModal(true)}
                className="flex items-center gap-2 px-4 py-2 rounded bg-blue-600 text-white text-xs font-medium hover:bg-blue-700"
              >
                <Plus className="w-4 h-4" /> Add Product
              </button>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-gray-100 border-b border-gray-200">
                  <tr className="text-[11px] font-semibold text-gray-700 uppercase tracking-wide">
                    <th className="px-4 py-3 text-left">Product</th>
                    <th className="px-4 py-3 text-left">Description</th>
                    <th className="px-4 py-3 text-center">Machines</th>
                    <th className="px-4 py-3 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {products.map((p, i) => (
                    <tr key={i} className="hover:bg-gray-50">
                      <td className="px-4 py-3 font-semibold text-gray-900">{p.name}</td>
                      <td className="px-4 py-3 text-sm text-gray-600">{p.description}</td>
                      <td className="px-4 py-3 text-center font-medium text-gray-700">{machines.length}</td>
                      <td className="px-4 py-3 text-center">
                        <button onClick={() => setProducts(products.filter((_, idx) => idx !== i))} className="text-red-600 hover:text-red-700 text-xs font-medium">
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {showProductModal && (
              <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                <div className="bg-white rounded-lg p-6 max-w-sm w-full shadow-lg">
                  <h3 className="text-lg font-bold text-gray-900 mb-4">Add New Product</h3>
                  <div className="space-y-3">
                    <input type="text" placeholder="Product name" value={newProductName} onChange={e=>setNewProductName(e.target.value)} className={inp} />
                    <textarea placeholder="Description" value={newProductDesc} onChange={e=>setNewProductDesc(e.target.value)} className={inp + " resize-none"} rows={3} />
                    <div className="flex gap-2">
                      <button onClick={() => setShowProductModal(false)} className="flex-1 px-4 py-2 border border-gray-300 rounded text-gray-700 text-sm font-medium hover:bg-gray-50">
                        Cancel
                      </button>
                      <button
                        onClick={() => {
                          if (newProductName.trim()) {
                            setProducts([...products, { name: newProductName, description: newProductDesc }]);
                            setNewProductName("");
                            setNewProductDesc("");
                            setShowProductModal(false);
                          }
                        }}
                        className="flex-1 px-4 py-2 bg-blue-600 text-white rounded text-sm font-medium hover:bg-blue-700"
                      >
                        Add
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {/* ─── TAB: KYC ─── */}
        {activeTab === "kyc" && (
          <>
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-white rounded-lg border border-gray-200 p-4">
                <p className="text-xs font-semibold text-gray-500 uppercase">Total Profiles</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{kycUsers.length}</p>
              </div>
              <div className="bg-white rounded-lg border border-gray-200 p-4">
                <p className="text-xs font-semibold text-gray-500 uppercase">Verified</p>
                <p className="text-2xl font-bold text-emerald-600 mt-1">{kycUsers.filter(u=>u.status==="Completed").length}</p>
              </div>
              <div className="bg-white rounded-lg border border-gray-200 p-4">
                <p className="text-xs font-semibold text-gray-500 uppercase">Pending</p>
                <p className="text-2xl font-bold text-orange-600 mt-1">{kycUsers.filter(u=>u.status==="Pending").length}</p>
              </div>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-100 border-b border-gray-200">
                    <tr className="text-[11px] font-semibold text-gray-700 uppercase tracking-wide">
                      <th className="px-4 py-3 text-left">Name</th>
                      <th className="px-4 py-3 text-left">Email</th>
                      <th className="px-4 py-3 text-left">Role</th>
                      <th className="px-4 py-3 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {kycUsers.map((u) => (
                      <tr key={u.email} className="hover:bg-gray-50">
                        <td className="px-4 py-3 font-semibold text-gray-900">{u.firstName} {u.lastName}</td>
                        <td className="px-4 py-3 text-sm text-blue-600">{u.email}</td>
                        <td className="px-4 py-3 text-sm text-gray-600">{u.role}</td>
                        <td className="px-4 py-3 text-center"><StatusBadge status={u.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {/* ─── TAB: INVENTORY ─── */}
        {activeTab === "machines" && (
          <>
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-gray-600">Machine inventory ({machines.length} units)</p>
              <button
                onClick={() => { /* open form */ }}
                className="flex items-center gap-2 px-4 py-2 rounded bg-blue-600 text-white text-xs font-medium hover:bg-blue-700"
              >
                <Plus className="w-4 h-4" /> Register Machine
              </button>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-100 border-b border-gray-200">
                    <tr className="text-[11px] font-semibold text-gray-700 uppercase tracking-wide">
                      <th className="px-4 py-3 text-left">Machine ID</th>
                      <th className="px-4 py-3 text-left">Price</th>
                      <th className="px-4 py-3 text-center">Capacity</th>
                      <th className="px-4 py-3 text-center">Stock</th>
                      <th className="px-4 py-3 text-center">Status</th>
                      <th className="px-4 py-3 text-left">Reseller</th>
                      <th className="px-4 py-3 text-left">Client</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {machines.map((m) => (
                      <tr key={m.nameId} className="hover:bg-gray-50">
                        <td className="px-4 py-3 font-semibold text-blue-600">{m.nameId}</td>
                        <td className="px-4 py-3 font-semibold text-orange-600">${m.price.toFixed(2)}</td>
                        <td className="px-4 py-3 text-center text-gray-700">{m.totalCapacity}</td>
                        <td className="px-4 py-3 text-center font-semibold text-gray-900">{m.availableStock}</td>
                        <td className="px-4 py-3 text-center"><StatusBadge status={m.status} /></td>
                        <td className="px-4 py-3 text-xs text-gray-600">{m.resellerName}</td>
                        <td className="px-4 py-3 text-xs text-gray-600">{m.clientName}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </main>

      {/* FOOTER */}
      <footer className="border-t border-gray-200 bg-white mt-8 py-4 px-6">
        <div className="max-w-7xl mx-auto text-xs text-gray-500">
          <p>SigmaTronics Vendor Monitor &copy; 2026 — Manufacturer Console</p>
        </div>
      </footer>
    </div>
  );
}
