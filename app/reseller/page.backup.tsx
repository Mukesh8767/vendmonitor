"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard, Receipt, BarChart3, Cpu, UserPlus, Users,
  LogOut, Search, Filter, Calendar, RefreshCw, CheckCircle,
  TrendingUp, ArrowUpRight, Zap, Monitor, Wifi, WifiOff,
  AlertCircle, Download, Eye, X, Edit3, Save, Plus, Mail, Phone, MapPin
} from "lucide-react";

/* ─── Types ─── */
interface Machine {
  nameId: string; price: number; stockCapacity: number; availableStock: number;
  location: string; clientName: string; status: "ONLINE" | "OFFLINE";
  statusDateTime: string; assigned: boolean;
}
interface Transaction {
  txId: string; machineId: string; reference: string; amount: number;
  paymentMode: string; status: "RefundFailed" | "Refunded" | "Completed" | "Failed";
  remitterName: string; remitterPhone: string; remitterAccount: string; createdDate: string;
}
interface Client {
  id: string; firstName: string; lastName: string; email: string; phone: string;
  company: string; location: string; machinesAssigned: number; status: "Active" | "Pending";
}

type TabType = "report" | "transactions" | "revenue" | "machines" | "users";
type MachineSubTab = "total" | "assigned" | "unassigned";

/* ─── Nav Config ─── */
const NAV_ITEMS: { id: TabType; label: string; icon: React.ReactNode }[] = [
  { id: "report",       label: "Machine Report",  icon: <LayoutDashboard className="w-4 h-4" /> },
  { id: "transactions", label: "Transactions",     icon: <Receipt className="w-4 h-4" /> },
  { id: "revenue",      label: "Revenue",          icon: <BarChart3 className="w-4 h-4" /> },
  { id: "machines",     label: "Machine List",     icon: <Cpu className="w-4 h-4" /> },
  { id: "users",        label: "Add Users",        icon: <UserPlus className="w-4 h-4" /> },
];

/* ─── Stat Card ─── */
function StatCard({ label, value, sub, icon, gradient, light }: {
  label: string; value: string | number; sub: string;
  icon: React.ReactNode; gradient: string; light: string;
}) {
  return (
    <div className="relative bg-white rounded-2xl border border-zinc-100 shadow-sm overflow-hidden group hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
      <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 ${light}`} />
      <div className="relative p-6">
        <div className="flex items-start justify-between mb-4">
          <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-white shadow-lg ${gradient}`}>{icon}</div>
          <ArrowUpRight className="w-4 h-4 text-zinc-300 group-hover:text-orange-400 transition-colors" />
        </div>
        <p className="text-2xl font-black text-zinc-900 leading-none">{value}</p>
        <p className="text-xs font-black text-zinc-400 uppercase tracking-widest mt-2">{label}</p>
        <p className="text-xs text-zinc-500 font-medium mt-1">{sub}</p>
      </div>
    </div>
  );
}

/* ─── Status Badge ─── */
function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    ONLINE:       "bg-emerald-50 text-emerald-700 border-emerald-200",
    OFFLINE:      "bg-red-50 text-red-600 border-red-200",
    Active:       "bg-emerald-50 text-emerald-700 border-emerald-200",
    Pending:      "bg-amber-50 text-amber-700 border-amber-200",
    Completed:    "bg-emerald-50 text-emerald-700 border-emerald-200",
    Refunded:     "bg-amber-50 text-amber-700 border-amber-200",
    RefundFailed: "bg-red-50 text-red-600 border-red-200",
    Failed:       "bg-red-50 text-red-600 border-red-200",
  };
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black border ${map[status] ?? "bg-zinc-50 text-zinc-500 border-zinc-200"}`}>
      {(status === "ONLINE" || status === "Active" || status === "Completed") && <span className="w-1.5 h-1.5 rounded-full bg-current opacity-70 animate-pulse" />}
      {status}
    </span>
  );
}

export default function ResellerDashboard() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userEmail, setUserEmail] = useState("");
  const [activeTab, setActiveTab] = useState<TabType>("report");
  const [scrolled, setScrolled] = useState(false);

  /* Scroll detection */
  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handler);
    return () => window.removeEventListener("scroll", handler);
  }, []);

  /* Auth */
  useEffect(() => {
    const role  = localStorage.getItem("vendor_monitor_role");
    const email = localStorage.getItem("vendor_monitor_email");
    if (role !== "reseller") router.push("/");
    else { setIsAuthenticated(true); setUserEmail(email || "siddharthmishra7867@gmail.com"); }
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem("vendor_monitor_role");
    localStorage.removeItem("vendor_monitor_email");
    router.push("/");
  };

  /* ═══ DATA STATE ═══ */
  const [machines, setMachines] = useState<Machine[]>([
    { nameId: "Napk_0005", price: 1, stockCapacity: 25, availableStock: 0,  location: "N/A",                 clientName: "Abhishek Hatterkar", status: "OFFLINE", statusDateTime: "1 Jan 2026, 05:30 am",   assigned: true },
    { nameId: "Napk_0004", price: 1, stockCapacity: 25, availableStock: 20, location: "DGZ office",           clientName: "amol dgz",           status: "OFFLINE", statusDateTime: "10 Nov 2025, 01:23 pm",  assigned: true },
    { nameId: "Napk_0001", price: 1, stockCapacity: 20, availableStock: 19, location: "Global",               clientName: "siddharth mishra",   status: "OFFLINE", statusDateTime: "22 May 2026, 04:40 pm",  assigned: true },
    { nameId: "Napk_0011", price: 5, stockCapacity: 25, availableStock: 25, location: "Rajshri sahu college", clientName: "Rajshri college",    status: "OFFLINE", statusDateTime: "22 Apr 2026, 11:35 am",  assigned: true },
    { nameId: "Napk_0003", price: 1, stockCapacity: 25, availableStock: 10, location: "sid new home",         clientName: "siddharth mishra",   status: "OFFLINE", statusDateTime: "22 May 2026, 05:35 pm",  assigned: true },
    { nameId: "Napk_0006", price: 1, stockCapacity: 25, availableStock: 0,  location: "none",                 clientName: "siddharth mishra",   status: "OFFLINE", statusDateTime: "1 Jan 2026, 05:30 am",   assigned: true },
  ]);

  const [transactions] = useState<Transaction[]>([
    { txId: "cvatad05d1ba4c2b9b97347", machineId: "Napk_0003", reference: "104839479704", amount: 10.00, paymentMode: "UPI", status: "RefundFailed", remitterName: "RAHUL SURYAPRAKASH KEJALKAR", remitterPhone: "8857918187", remitterAccount: "XXXXXX9175", createdDate: "2026-05-25" },
    { txId: "cvat278b9b644a12ad47837", machineId: "Napk_0001", reference: "281357848909", amount: 10.00, paymentMode: "UPI", status: "RefundFailed", remitterName: "RAHUL SURYAPRAKASH KEJALKAR", remitterPhone: "8857918187", remitterAccount: "XXXXXX9175", createdDate: "2026-05-25" },
    { txId: "cvata226b71d47ca9249f94", machineId: "Napk_0004", reference: "87772075863",  amount: 10.00, paymentMode: "UPI", status: "Completed",    remitterName: "AMOL DGZ",                   remitterPhone: "9876543210", remitterAccount: "XXXXXX8312", createdDate: "2026-05-24" },
    { txId: "cvat1eaa10d64065b0fd735", machineId: "Napk_0011", reference: "868331406079", amount: 5.00,  paymentMode: "UPI", status: "Refunded",     remitterName: "STUDENT USER",               remitterPhone: "7654321890", remitterAccount: "XXXXXX4501", createdDate: "2026-05-23" },
  ]);

  const [clients, setClients] = useState<Client[]>([
    { id: "CLT-001", firstName: "Abhishek",  lastName: "Hatterkar", email: "abhishek.hattekar@invimatic.com", phone: "9876543210", company: "Invimatic Solutions",  location: "Mumbai, MH",   machinesAssigned: 1, status: "Active" },
    { id: "CLT-002", firstName: "amol",      lastName: "dgz",       email: "dgzmachines@gmail.com",           phone: "8765432109", company: "DGZ Machines",         location: "Pune, MH",     machinesAssigned: 1, status: "Active" },
    { id: "CLT-003", firstName: "Siddharth", lastName: "Mishra",    email: "siddharthasatish16@gmail.com",     phone: "7654321098", company: "Self",                 location: "Nagpur, MH",   machinesAssigned: 3, status: "Active" },
    { id: "CLT-004", firstName: "Rajshri",   lastName: "College",   email: "rajshri@college.edu",              phone: "6543210987", company: "Rajshri Sahu College", location: "Wardha, MH",   machinesAssigned: 1, status: "Active" },
  ]);

  /* ── Filters ── */
  const [reportFilter, setReportFilter] = useState("All Clients");
  const [txSearch, setTxSearch]         = useState("");
  const [txStartDate, setTxStartDate]   = useState("");
  const [txEndDate, setTxEndDate]       = useState("");
  const [revPeriod, setRevPeriod]       = useState<"Daily"|"Weekly"|"Monthly">("Daily");
  const [revClient, setRevClient]       = useState("All Clients");
  const [revMachine, setRevMachine]     = useState("All Machines");
  const [revStartDate, setRevStartDate] = useState("");
  const [revEndDate, setRevEndDate]     = useState("");

  /* ── Machine list sub-tabs ── */
  const [machineSubTab, setMachineSubTab] = useState<MachineSubTab>("total");
  const [editingMachine, setEditingMachine] = useState<string | null>(null);
  const [editLocation, setEditLocation] = useState("");
  const [editClient, setEditClient]     = useState("");

  /* ── Add User modal ── */
  const [showAddUser, setShowAddUser]       = useState(false);
  const [newFirstName, setNewFirstName]     = useState("");
  const [newLastName, setNewLastName]       = useState("");
  const [newEmail, setNewEmail]             = useState("");
  const [newPhone, setNewPhone]             = useState("");
  const [newCompany, setNewCompany]         = useState("");
  const [newLocation, setNewLocation]       = useState("");
  const [addUserSuccess, setAddUserSuccess] = useState("");

  const startEdit = (m: Machine) => {
    setEditingMachine(m.nameId);
    setEditLocation(m.location);
    setEditClient(m.clientName);
  };

  const saveEdit = (nameId: string) => {
    setMachines(prev => prev.map(m => {
      if (m.nameId !== nameId) return m;
      const wasAssigned = m.assigned;
      const isNowAssigned = editClient.trim() !== "" && editClient.toLowerCase() !== "none" && editClient.toLowerCase() !== "n/a";
      return { ...m, location: editLocation, clientName: editClient || m.clientName, assigned: isNowAssigned };
    }));
    setEditingMachine(null);
  };

  const addClient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFirstName.trim() || !newEmail.trim()) return;
    const nc: Client = {
      id: `CLT-${String(clients.length + 1).padStart(3, "0")}`,
      firstName: newFirstName, lastName: newLastName,
      email: newEmail, phone: newPhone,
      company: newCompany || "—", location: newLocation || "—",
      machinesAssigned: 0, status: "Pending",
    };
    setClients(prev => [nc, ...prev]);
    setNewFirstName(""); setNewLastName(""); setNewEmail(""); setNewPhone(""); setNewCompany(""); setNewLocation("");
    setAddUserSuccess(`Client ${nc.firstName} ${nc.lastName} registered!`);
    setTimeout(() => setAddUserSuccess(""), 4000);
  };

  if (!isAuthenticated) return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-50 to-blue-50">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 rounded-2xl flex items-center justify-center animate-pulse" style={{ background: "linear-gradient(135deg,#f97316,#3b82f6)" }}>
          <Users className="w-6 h-6 text-white" />
        </div>
        <span className="text-sm font-bold text-zinc-500">Authenticating session…</span>
      </div>
    </div>
  );

  /* Computed */
  const totalMachines    = machines.length;
  const assignedMachines = machines.filter(m => m.assigned);
  const unassignedMachines = machines.filter(m => !m.assigned);
  const onlineMachines   = machines.filter(m => m.status === "ONLINE").length;
  const offlineMachines  = machines.filter(m => m.status === "OFFLINE").length;

  const filteredReport = machines.filter(m =>
    reportFilter === "All Clients" || m.clientName.toLowerCase().includes(reportFilter.toLowerCase())
  );

  const filteredTx = transactions.filter(t => {
    const s = !txSearch || t.txId.includes(txSearch) || t.remitterName.toLowerCase().includes(txSearch.toLowerCase()) || t.reference.includes(txSearch) || t.machineId.toLowerCase().includes(txSearch.toLowerCase());
    const d = (!txStartDate || t.createdDate >= txStartDate) && (!txEndDate || t.createdDate <= txEndDate);
    return s && d;
  });

  const displayMachines =
    machineSubTab === "assigned"   ? assignedMachines :
    machineSubTab === "unassigned" ? unassignedMachines :
    machines;

  const inp = "w-full bg-white border border-zinc-200 rounded-xl py-2.5 px-4 text-sm text-zinc-800 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-orange-400/30 focus:border-orange-400 transition font-semibold";
  const sel = "w-full bg-white border border-zinc-200 rounded-xl px-4 py-2.5 text-sm text-zinc-700 font-semibold focus:outline-none focus:ring-2 focus:ring-orange-400/30 focus:border-orange-400 cursor-pointer transition";

  return (
    <div className="min-h-screen bg-zinc-50 font-sans text-zinc-800">

      {/* ═══ STICKY NAVBAR ═══ */}
      <header
        className="fixed top-0 inset-x-0 z-50 transition-all duration-300"
        style={{
          background: scrolled ? "rgba(255,255,255,0.92)" : "rgba(255,255,255,1)",
          backdropFilter: scrolled ? "blur(16px)" : "none",
          boxShadow: scrolled ? "0 2px 24px rgba(0,0,0,0.08)" : "none",
          borderBottom: "1px solid rgba(0,0,0,0.06)",
        }}
      >
        <div className="max-w-screen-2xl mx-auto px-6 h-16 flex items-center gap-6">
          {/* Brand */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center shadow-md" style={{ background: "linear-gradient(135deg,#f97316,#3b82f6)" }}>
              <Users className="w-4 h-4 text-white" />
            </div>
            <div className="leading-none">
              <p className="text-sm font-black text-zinc-900 tracking-tight">SIGMATRONICS</p>
              <p className="text-[9px] font-black uppercase tracking-widest text-blue-600 mt-0.5">Reseller Console</p>
            </div>
          </div>
          <div className="w-px h-8 bg-zinc-200" />

          {/* Nav */}
          <nav className="flex-1 flex items-center gap-0.5 overflow-x-auto no-scrollbar">
            {NAV_ITEMS.map(item => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold whitespace-nowrap transition-all cursor-pointer group ${
                  activeTab === item.id ? "text-white shadow-md" : "text-zinc-500 hover:text-zinc-800 hover:bg-zinc-100"
                }`}
                style={activeTab === item.id ? { background: "linear-gradient(90deg,#3b82f6,#60a5fa)" } : {}}
              >
                <span className={activeTab === item.id ? "text-white/90" : "text-blue-400 group-hover:text-blue-500"}>{item.icon}</span>
                {item.label}
              </button>
            ))}
          </nav>

          {/* Right */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden md:flex items-center gap-2.5 bg-zinc-50 border border-zinc-200 rounded-xl px-3.5 py-2">
              <div className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-xs font-black" style={{ background: "linear-gradient(135deg,#3b82f6,#f97316)" }}>R</div>
              <div className="leading-none">
                <p className="text-[10px] font-black text-zinc-800">Reseller</p>
                <p className="text-[10px] text-zinc-400 font-medium truncate max-w-[140px]">{userEmail}</p>
              </div>
            </div>
            <button onClick={handleLogout} className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-50 border border-red-200 text-red-600 text-xs font-bold hover:bg-red-100 active:scale-95 transition-all cursor-pointer">
              <LogOut className="w-3.5 h-3.5" /><span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>
      <div className="h-16" />

      {/* ═══ HERO STRIP ═══ */}
      <div className="relative overflow-hidden" style={{ background: "linear-gradient(135deg, #eff6ff 0%, #fff7ed 100%)" }}>
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(59,130,246,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(249,115,22,0.04)_1px,transparent_1px)] bg-[size:32px_32px]" />
        <div className="absolute -top-16 -right-16 w-64 h-64 rounded-full opacity-10 blur-3xl" style={{ background: "radial-gradient(circle,#3b82f6,transparent)" }} />
        <div className="absolute -bottom-16 -left-16 w-64 h-64 rounded-full opacity-10 blur-3xl" style={{ background: "radial-gradient(circle,#f97316,transparent)" }} />
        <div className="relative max-w-screen-2xl mx-auto px-6 py-8 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest bg-blue-100 border border-blue-200 px-2.5 py-1 rounded-full">Reseller Portal</span>
              <span className="flex items-center gap-1 text-[10px] font-black text-emerald-600 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Systems Active
              </span>
            </div>
            <h2 className="text-2xl font-black text-zinc-900">{NAV_ITEMS.find(n => n.id === activeTab)?.label}</h2>
            <p className="text-sm text-zinc-500 font-medium mt-1">SigmaTronics Vending Network — Reseller View</p>
          </div>
          <div className="hidden md:flex items-center gap-4">
            <div className="text-center">
              <p className="text-3xl font-black text-blue-600">{totalMachines}</p>
              <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Total</p>
            </div>
            <div className="w-px h-10 bg-zinc-200" />
            <div className="text-center">
              <p className="text-3xl font-black text-emerald-600">{assignedMachines.length}</p>
              <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Assigned</p>
            </div>
            <div className="w-px h-10 bg-zinc-200" />
            <div className="text-center">
              <p className="text-3xl font-black text-orange-500">{unassignedMachines.length}</p>
              <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Unassigned</p>
            </div>
          </div>
        </div>
      </div>

      {/* ═══ MAIN CONTENT ═══ */}
      <main className="max-w-screen-2xl mx-auto px-6 py-8 space-y-6">

        {/* ─── TAB: MACHINE REPORT ─── */}
        {activeTab === "report" && (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <StatCard label="Total Machines" value={totalMachines} sub={`${onlineMachines} online`} icon={<Monitor className="w-5 h-5" />} gradient="bg-gradient-to-br from-blue-500 to-blue-700" light="bg-blue-50/60" />
              <StatCard label="Online" value={onlineMachines} sub="Active & reporting" icon={<Wifi className="w-5 h-5" />} gradient="bg-gradient-to-br from-emerald-400 to-emerald-600" light="bg-emerald-50/60" />
              <StatCard label="Offline" value={offlineMachines} sub="Needs attention" icon={<WifiOff className="w-5 h-5" />} gradient="bg-gradient-to-br from-red-400 to-red-600" light="bg-red-50/60" />
              <StatCard label="Total Clients" value={clients.length} sub="Active accounts" icon={<Users className="w-5 h-5" />} gradient="bg-gradient-to-br from-orange-400 to-orange-600" light="bg-orange-50/60" />
            </div>

            {/* Filter */}
            <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-sm font-semibold text-zinc-500">Live telemetry — latest reading per machine</p>
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-blue-400 shrink-0" />
                <select value={reportFilter} onChange={e => setReportFilter(e.target.value)} className={sel} style={{ minWidth: 180 }}>
                  <option>All Clients</option>
                  {[...new Set(machines.map(m => m.clientName))].map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead>
                    <tr className="text-[11px] font-black uppercase tracking-widest text-white" style={{ background: "linear-gradient(90deg,#3b82f6,#60a5fa)" }}>
                      <th className="py-4 px-5">Status Date Time</th>
                      <th className="py-4 px-5">Name ID</th>
                      <th className="py-4 px-5">Price</th>
                      <th className="py-4 px-5 text-center">Stock Capacity</th>
                      <th className="py-4 px-5 text-center">Available</th>
                      <th className="py-4 px-5 text-center">Status</th>
                      <th className="py-4 px-5">Location</th>
                      <th className="py-4 px-5">Client</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100">
                    {filteredReport.map((m, i) => (
                      <tr key={m.nameId} className={`hover:bg-blue-50/40 transition-colors ${i % 2 !== 0 ? "bg-zinc-50/50" : ""}`}>
                        <td className="py-4 px-5 text-zinc-400 text-xs">{m.statusDateTime}</td>
                        <td className="py-4 px-5 font-black text-orange-600">{m.nameId}</td>
                        <td className="py-4 px-5 font-black text-blue-600">₹{m.price}</td>
                        <td className="py-4 px-5 text-center font-bold text-zinc-600">{m.stockCapacity}</td>
                        <td className="py-4 px-5 text-center">
                          <span className={`font-black text-base ${m.availableStock === 0 ? "text-red-500" : m.availableStock < 10 ? "text-amber-500" : "text-zinc-700"}`}>
                            {m.availableStock}
                          </span>
                        </td>
                        <td className="py-4 px-5 text-center"><StatusBadge status={m.status} /></td>
                        <td className="py-4 px-5 text-zinc-600 text-xs font-semibold">
                          <div className="flex items-center gap-1"><MapPin className="w-3 h-3 text-zinc-400 shrink-0" />{m.location}</div>
                        </td>
                        <td className="py-4 px-5 font-bold text-zinc-800 text-xs">{m.clientName}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="px-5 py-3 border-t border-zinc-100 flex items-center justify-between text-xs text-zinc-400 font-semibold bg-zinc-50/50">
                <span>Showing {filteredReport.length} of {totalMachines} machines</span>
                <span className="flex items-center gap-1"><Zap className="w-3 h-3 text-blue-400" /> Auto-refreshed</span>
              </div>
            </div>
          </>
        )}

        {/* ─── TAB: TRANSACTIONS ─── */}
        {activeTab === "transactions" && (
          <>
            <div className="grid grid-cols-3 gap-4">
              <StatCard label="Total Transactions" value={transactions.length} sub="All time" icon={<Receipt className="w-5 h-5" />} gradient="bg-gradient-to-br from-blue-500 to-blue-700" light="bg-blue-50/60" />
              <StatCard label="Total Volume" value={`₹${transactions.reduce((s,t)=>s+t.amount,0).toFixed(2)}`} sub="UPI collected" icon={<TrendingUp className="w-5 h-5" />} gradient="bg-gradient-to-br from-orange-400 to-orange-600" light="bg-orange-50/60" />
              <StatCard label="Refund Failed" value={transactions.filter(t=>t.status==="RefundFailed").length} sub="Needs review" icon={<AlertCircle className="w-5 h-5" />} gradient="bg-gradient-to-br from-red-400 to-red-600" light="bg-red-50/60" />
            </div>

            {/* Filters */}
            <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm p-4 space-y-3">
              <div className="flex flex-wrap gap-3">
                <div className="relative group flex-1 min-w-[200px]">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 group-focus-within:text-blue-500 transition-colors" />
                  <input type="text" value={txSearch} onChange={e => setTxSearch(e.target.value)} placeholder="Search ID, machine, name, reference…" className={inp + " pl-10"} />
                </div>
                <button onClick={() => { setTxSearch(""); setTxStartDate(""); setTxEndDate(""); }} className="flex items-center gap-1.5 px-4 py-2.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 rounded-xl text-sm font-bold cursor-pointer transition-all">
                  <RefreshCw className="w-3.5 h-3.5" /> Reset
                </button>
              </div>
              <div className="flex items-center gap-3 flex-wrap">
                <Calendar className="w-4 h-4 text-blue-400 shrink-0" />
                <input type="date" value={txStartDate} onChange={e => setTxStartDate(e.target.value)} className="bg-white border border-zinc-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-400 font-semibold" />
                <span className="text-zinc-400 font-semibold text-sm">→</span>
                <input type="date" value={txEndDate} onChange={e => setTxEndDate(e.target.value)} className="bg-white border border-zinc-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-400 font-semibold" />
              </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead>
                    <tr className="text-[11px] font-black uppercase tracking-widest text-white" style={{ background: "linear-gradient(90deg,#3b82f6,#60a5fa)" }}>
                      <th className="py-4 px-5">Transaction ID</th>
                      <th className="py-4 px-5">Machine</th>
                      <th className="py-4 px-5">Reference</th>
                      <th className="py-4 px-5 text-center">Amount</th>
                      <th className="py-4 px-5 text-center">Mode</th>
                      <th className="py-4 px-5 text-center">Status</th>
                      <th className="py-4 px-5">Remitter</th>
                      <th className="py-4 px-5">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100">
                    {filteredTx.length > 0 ? filteredTx.map((t, i) => (
                      <tr key={t.txId} className={`hover:bg-blue-50/40 transition-colors ${i % 2 !== 0 ? "bg-zinc-50/50" : ""}`}>
                        <td className="py-4 px-5 font-mono text-[11px] text-zinc-400 max-w-[140px] truncate">{t.txId}</td>
                        <td className="py-4 px-5 font-black text-orange-600">{t.machineId}</td>
                        <td className="py-4 px-5 font-black text-zinc-800">{t.reference}</td>
                        <td className="py-4 px-5 text-center font-black text-blue-600 text-base">₹{t.amount.toFixed(2)}</td>
                        <td className="py-4 px-5 text-center font-bold text-zinc-600">{t.paymentMode}</td>
                        <td className="py-4 px-5 text-center"><StatusBadge status={t.status} /></td>
                        <td className="py-4 px-5">
                          <p className="font-black text-zinc-800 text-xs">{t.remitterName}</p>
                          <p className="text-zinc-400 text-[10px] mt-0.5">{t.remitterPhone} · {t.remitterAccount}</p>
                        </td>
                        <td className="py-4 px-5 text-zinc-500 text-xs font-medium">{t.createdDate}</td>
                      </tr>
                    )) : (
                      <tr><td colSpan={8} className="py-16 text-center text-zinc-300 font-semibold">No transactions match your filters</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
              <div className="px-5 py-3 border-t border-zinc-100 flex items-center justify-between text-xs text-zinc-400 font-semibold bg-zinc-50/50">
                <span>{filteredTx.length} result{filteredTx.length !== 1 ? "s" : ""}</span>
                <button className="flex items-center gap-1 text-blue-500 hover:text-blue-700 font-bold cursor-pointer transition-colors"><Download className="w-3.5 h-3.5" /> Export CSV</button>
              </div>
            </div>
          </>
        )}

        {/* ─── TAB: REVENUE ─── */}
        {activeTab === "revenue" && (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <StatCard label="Total Revenue" value="₹35.00" sub="Network lifetime" icon={<TrendingUp className="w-5 h-5" />} gradient="bg-gradient-to-br from-orange-400 to-orange-600" light="bg-orange-50/60" />
              <StatCard label="Today" value="₹20.00" sub="25 May 2026" icon={<BarChart3 className="w-5 h-5" />} gradient="bg-gradient-to-br from-blue-500 to-blue-700" light="bg-blue-50/60" />
              <StatCard label="Transactions" value={transactions.length} sub="All payments" icon={<Receipt className="w-5 h-5" />} gradient="bg-gradient-to-br from-emerald-400 to-emerald-600" light="bg-emerald-50/60" />
              <StatCard label="Avg per Machine" value="₹5.83" sub={`₹35 ÷ ${totalMachines} nodes`} icon={<Zap className="w-5 h-5" />} gradient="bg-gradient-to-br from-violet-400 to-violet-600" light="bg-violet-50/60" />
            </div>

            {/* Filters */}
            <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm p-5">
              <p className="text-xs font-black text-zinc-400 uppercase tracking-widest mb-4">Filter Revenue Report</p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {([
                  { label:"Period",  val:revPeriod,  setter:setRevPeriod,  opts:["Daily","Weekly","Monthly"] },
                  { label:"Client",  val:revClient,  setter:setRevClient,  opts:["All Clients",...new Set(machines.map(m=>m.clientName))] },
                  { label:"Machine", val:revMachine, setter:setRevMachine, opts:["All Machines",...machines.map(m=>m.nameId)] },
                ] as const).map(f => (
                  <div key={f.label}>
                    <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest block mb-1.5">{f.label}</label>
                    <select value={f.val} onChange={e => (f.setter as any)(e.target.value)} className={sel}>{[...f.opts].map(o => <option key={o}>{o}</option>)}</select>
                  </div>
                ))}
                <div className="flex items-end">
                  <button onClick={() => { setRevPeriod("Daily"); setRevClient("All Clients"); setRevMachine("All Machines"); setRevStartDate(""); setRevEndDate(""); }}
                    className="w-full py-2.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-zinc-700 text-sm font-bold cursor-pointer transition-all flex items-center justify-center gap-1.5">
                    <RefreshCw className="w-3.5 h-3.5" /> Clear
                  </button>
                </div>
              </div>
              <div className="flex items-center gap-3 mt-4 pt-4 border-t border-zinc-100 flex-wrap">
                <Calendar className="w-4 h-4 text-blue-400" />
                <input type="date" value={revStartDate} onChange={e=>setRevStartDate(e.target.value)} className="border border-zinc-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-400 font-semibold" />
                <span className="text-zinc-400 font-bold">→</span>
                <input type="date" value={revEndDate} onChange={e=>setRevEndDate(e.target.value)} className="border border-zinc-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-400 font-semibold" />
              </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead>
                    <tr className="text-[11px] font-black uppercase tracking-widest text-white" style={{ background: "linear-gradient(90deg,#3b82f6,#60a5fa)" }}>
                      <th className="py-4 px-5">Start Date</th>
                      <th className="py-4 px-5">End Date</th>
                      <th className="py-4 px-5">Period</th>
                      <th className="py-4 px-5 text-right">Revenue</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="hover:bg-blue-50/30 transition-colors">
                      <td className="py-5 px-5 font-semibold text-zinc-600">23 May 2026</td>
                      <td className="py-5 px-5 font-semibold text-zinc-600">26 May 2026</td>
                      <td className="py-5 px-5"><span className="px-2.5 py-1 bg-blue-50 text-blue-700 border border-blue-200 rounded-full text-[10px] font-black">{revPeriod}</span></td>
                      <td className="py-5 px-5 text-right font-black text-2xl text-emerald-600">₹35.00</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {/* ─── TAB: MACHINE LIST ─── */}
        {activeTab === "machines" && (
          <>
            {/* Sub-tabs */}
            <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm p-1.5 inline-flex gap-1">
              {([
                { id: "total" as MachineSubTab, label: `Total (${totalMachines})` },
                { id: "assigned" as MachineSubTab, label: `Assigned (${assignedMachines.length})` },
                { id: "unassigned" as MachineSubTab, label: `Unassigned (${unassignedMachines.length})` },
              ]).map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setMachineSubTab(tab.id)}
                  className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer ${
                    machineSubTab === tab.id
                      ? "text-white shadow-md"
                      : "text-zinc-500 hover:text-zinc-800 hover:bg-zinc-100"
                  }`}
                  style={machineSubTab === tab.id ? { background: "linear-gradient(90deg,#f97316,#fb923c)" } : {}}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Table */}
            <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead>
                    <tr className="text-[11px] font-black uppercase tracking-widest text-white" style={{ background: "linear-gradient(90deg,#f97316,#fb923c)" }}>
                      <th className="py-4 px-5">Name</th>
                      <th className="py-4 px-5 text-center">Price</th>
                      <th className="py-4 px-5 text-center">Stock Capacity</th>
                      <th className="py-4 px-5">Location</th>
                      {machineSubTab !== "unassigned" && <th className="py-4 px-5">Client Name</th>}
                      <th className="py-4 px-5 text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100">
                    {displayMachines.length > 0 ? displayMachines.map((m, i) => (
                      <tr key={m.nameId} className={`hover:bg-orange-50/40 transition-colors ${i % 2 !== 0 ? "bg-zinc-50/40" : ""}`}>
                        <td className="py-4 px-5 font-black text-blue-600">{m.nameId}</td>
                        <td className="py-4 px-5 text-center font-black text-orange-600">₹{m.price}</td>
                        <td className="py-4 px-5 text-center font-bold text-zinc-600">{m.stockCapacity}</td>
                        <td className="py-4 px-5">
                          {editingMachine === m.nameId ? (
                            <input type="text" value={editLocation} onChange={e => setEditLocation(e.target.value)} className="bg-zinc-50 border border-zinc-200 rounded-lg py-1.5 px-3 text-sm font-semibold w-full focus:outline-none focus:border-blue-400" />
                          ) : (
                            <div className="flex items-center gap-1 text-zinc-600 text-xs font-semibold"><MapPin className="w-3 h-3 text-zinc-400 shrink-0" />{m.location}</div>
                          )}
                        </td>
                        {machineSubTab !== "unassigned" && (
                          <td className="py-4 px-5">
                            {editingMachine === m.nameId ? (
                              <select value={editClient} onChange={e => setEditClient(e.target.value)} className="bg-zinc-50 border border-zinc-200 rounded-lg py-1.5 px-3 text-sm font-semibold w-full focus:outline-none focus:border-blue-400 cursor-pointer">
                                {clients.map(c => <option key={c.id} value={`${c.firstName} ${c.lastName}`}>{c.firstName} {c.lastName}</option>)}
                                <option value="">— Unassign —</option>
                              </select>
                            ) : (
                              <span className="font-bold text-zinc-800 text-xs">{m.clientName}</span>
                            )}
                          </td>
                        )}
                        <td className="py-4 px-5 text-center">
                          {editingMachine === m.nameId ? (
                            <div className="flex items-center justify-center gap-2">
                              <button onClick={() => saveEdit(m.nameId)} className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-white text-xs font-bold cursor-pointer shadow-sm transition-all hover:shadow-md" style={{ background: "linear-gradient(90deg,#22c55e,#16a34a)" }}>
                                <Save className="w-3 h-3" /> Save
                              </button>
                              <button onClick={() => setEditingMachine(null)} className="px-3 py-1.5 rounded-lg bg-zinc-100 text-zinc-600 text-xs font-bold cursor-pointer hover:bg-zinc-200 transition-all">
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button onClick={() => startEdit(m)} className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-white text-xs font-bold cursor-pointer shadow-sm transition-all hover:shadow-md" style={{ background: "linear-gradient(90deg,#3b82f6,#60a5fa)" }}>
                              <Edit3 className="w-3 h-3" /> Edit
                            </button>
                          )}
                        </td>
                      </tr>
                    )) : (
                      <tr>
                        <td colSpan={machineSubTab !== "unassigned" ? 6 : 5} className="py-16 text-center text-zinc-300 font-semibold">
                          {machineSubTab === "unassigned" ? "All machines are currently assigned to clients" : "No machines found"}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              <div className="px-5 py-3 border-t border-zinc-100 flex items-center justify-between text-xs text-zinc-400 font-semibold bg-zinc-50/50">
                <span>{displayMachines.length} machine{displayMachines.length !== 1 ? "s" : ""}</span>
                <span className="flex items-center gap-1"><Zap className="w-3 h-3 text-orange-400" /> Live Data</span>
              </div>
            </div>
          </>
        )}

        {/* ─── TAB: ADD USERS ─── */}
        {activeTab === "users" && (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

              {/* Add Client Form */}
              <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden h-fit">
                <div className="p-1" style={{ background: "linear-gradient(135deg,#3b82f6,#f97316)" }}>
                  <div className="bg-white rounded-xl p-5">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white" style={{ background: "linear-gradient(135deg,#3b82f6,#f97316)" }}>
                        <UserPlus className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-sm font-black text-zinc-900">Add New Client</p>
                        <p className="text-[10px] text-zinc-400 font-semibold">Register a client to your franchise</p>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="p-6">
                  <form onSubmit={addClient} className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest block mb-2">First Name *</label>
                        <input type="text" required placeholder="John" value={newFirstName} onChange={e => setNewFirstName(e.target.value)} className={inp} />
                      </div>
                      <div>
                        <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest block mb-2">Last Name</label>
                        <input type="text" placeholder="Doe" value={newLastName} onChange={e => setNewLastName(e.target.value)} className={inp} />
                      </div>
                    </div>
                    <div>
                      <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest block mb-2">Email Address *</label>
                      <div className="relative group">
                        <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 group-focus-within:text-blue-500 transition-colors" />
                        <input type="email" required placeholder="client@company.com" value={newEmail} onChange={e => setNewEmail(e.target.value)} className={inp + " pl-10"} />
                      </div>
                    </div>
                    <div>
                      <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest block mb-2">Phone Number</label>
                      <div className="relative group">
                        <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 group-focus-within:text-blue-500 transition-colors" />
                        <input type="tel" placeholder="+91 98765 43210" value={newPhone} onChange={e => setNewPhone(e.target.value)} className={inp + " pl-10"} />
                      </div>
                    </div>
                    <div>
                      <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest block mb-2">Company / Organisation</label>
                      <input type="text" placeholder="Acme Corp" value={newCompany} onChange={e => setNewCompany(e.target.value)} className={inp} />
                    </div>
                    <div>
                      <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest block mb-2">Location</label>
                      <div className="relative group">
                        <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 group-focus-within:text-blue-500 transition-colors" />
                        <input type="text" placeholder="Mumbai, Maharashtra" value={newLocation} onChange={e => setNewLocation(e.target.value)} className={inp + " pl-10"} />
                      </div>
                    </div>
                    {addUserSuccess && (
                      <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-black text-emerald-700">
                        <CheckCircle className="w-4 h-4 shrink-0" />{addUserSuccess}
                      </div>
                    )}
                    <button type="submit" className="w-full py-3 rounded-xl text-white font-black text-sm cursor-pointer shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all" style={{ background: "linear-gradient(90deg,#3b82f6,#f97316)" }}>
                      Register Client →
                    </button>
                  </form>
                </div>
              </div>

              {/* Clients List */}
              <div className="lg:col-span-2 bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
                <div className="px-5 py-4 border-b border-zinc-100 flex items-center justify-between bg-zinc-50/50">
                  <div>
                    <p className="text-sm font-black text-zinc-800">Registered Clients</p>
                    <p className="text-xs text-zinc-400 font-medium mt-0.5">{clients.length} total client accounts</p>
                  </div>
                  <span className="text-[10px] bg-blue-100 text-blue-700 border border-blue-200 px-2.5 py-1 rounded-full font-black uppercase tracking-wider">Live</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead>
                      <tr className="text-[11px] font-black uppercase tracking-widest text-white" style={{ background: "linear-gradient(90deg,#3b82f6,#60a5fa)" }}>
                        <th className="py-4 px-5">ID</th>
                        <th className="py-4 px-5">Name</th>
                        <th className="py-4 px-5">Email</th>
                        <th className="py-4 px-5">Phone</th>
                        <th className="py-4 px-5">Company</th>
                        <th className="py-4 px-5">Location</th>
                        <th className="py-4 px-5 text-center">Machines</th>
                        <th className="py-4 px-5 text-center">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100">
                      {clients.map((c, i) => (
                        <tr key={c.id} className={`hover:bg-blue-50/40 transition-colors ${i % 2 !== 0 ? "bg-zinc-50/40" : ""}`}>
                          <td className="py-4 px-5 font-mono text-xs text-zinc-400">{c.id}</td>
                          <td className="py-4 px-5">
                            <p className="font-black text-zinc-900">{c.firstName} {c.lastName}</p>
                          </td>
                          <td className="py-4 px-5 text-blue-600 font-mono text-xs">{c.email}</td>
                          <td className="py-4 px-5 text-zinc-500 text-xs font-medium">{c.phone}</td>
                          <td className="py-4 px-5 font-semibold text-zinc-700 text-xs">{c.company}</td>
                          <td className="py-4 px-5 text-zinc-500 text-xs">
                            <div className="flex items-center gap-1"><MapPin className="w-3 h-3 text-zinc-400 shrink-0" />{c.location}</div>
                          </td>
                          <td className="py-4 px-5 text-center">
                            <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-orange-50 border border-orange-200 text-orange-700 text-xs font-black">{c.machinesAssigned}</span>
                          </td>
                          <td className="py-4 px-5 text-center"><StatusBadge status={c.status} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="px-5 py-3 border-t border-zinc-100 text-xs text-zinc-400 font-semibold bg-zinc-50/50">
                  {clients.length} registered client{clients.length !== 1 ? "s" : ""}
                </div>
              </div>
            </div>
          </>
        )}

      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-200 bg-white mt-8 py-5 px-6">
        <div className="max-w-screen-2xl mx-auto flex items-center justify-between text-xs text-zinc-400 font-semibold">
          <span>SigmaTronics Vendor Monitor &copy; 2026 — Reseller Console</span>
          <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" /> Network Healthy</span>
        </div>
      </footer>
    </div>
  );
}
