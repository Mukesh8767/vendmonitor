"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Cpu, LogOut, Search, Calendar, Filter, Receipt, RefreshCw, RotateCw, Monitor, Coins, Mail, Phone, MapPin, CheckCircle
} from "lucide-react";

/* ─── Interfaces ─── */
interface Machine {
  nameId: string;
  price: number;
  stockCapacity: number;
  availableStock: number;
  location: string;
  clientName: string;
  status: "ONLINE" | "OFFLINE";
  statusDateTime: string;
  assigned: boolean;
}

interface Transaction {
  txId: string;
  machineId: string;
  failureReason: string;
  reference: string;
  amountPaid: number;
  paymentMode: string;
  status: "Success" | "Refunded" | "Failed";
  remitterName: string;
  remitterPhone: string;
  remitterAccount: string;
  createdDate: string;
}

interface Client {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  company: string;
  location: string;
  machinesAssigned: number;
  status: "Active" | "Pending";
}

type TabType = "report" | "transactions" | "revenue" | "machines" | "users";
type MachineSubTab = "total" | "assigned" | "unassigned";

/* ─── Nav Items ─── */
const NAV_ITEMS: { id: TabType; label: string }[] = [
  { id: "report", label: "Machine Report" },
  { id: "transactions", label: "Transactions" },
  { id: "revenue", label: "Revenue" },
  { id: "machines", label: "Machine List" },
  { id: "users", label: "Clients" },
];

/* ─── Status Badge Component ─── */
function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    ONLINE: "bg-emerald-50 text-emerald-700 border-emerald-200",
    OFFLINE: "bg-red-50 text-red-600 border-red-200",
    Success: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Refunded: "bg-amber-50 text-amber-700 border-amber-200",
    Failed: "bg-red-50 text-red-600 border-red-200",
    Active: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Pending: "bg-amber-50 text-amber-700 border-amber-200",
  };
  return (
    <span className={`inline-block px-2.5 py-0.5 rounded text-[11px] font-semibold border ${map[status] ?? "bg-gray-50 text-gray-500 border-gray-200"}`}>
      {status}
    </span>
  );
}

export default function ResellerDashboard() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userEmail, setUserEmail] = useState("");
  const [activeTab, setActiveTab] = useState<TabType>("report");

  /* ─── Reseller State Data ─── */
  const [machines, setMachines] = useState<Machine[]>([
    { nameId: "Napk_0005", price: 1.0, stockCapacity: 25, availableStock: 0, location: "N/A", clientName: "Abhishek Hatterkar", status: "OFFLINE", statusDateTime: "1 Jan 2026, 05:30 am", assigned: true },
    { nameId: "Napk_0004", price: 1.0, stockCapacity: 25, availableStock: 20, location: "DGZ office", clientName: "amol dgz", status: "OFFLINE", statusDateTime: "10 Nov 2025, 01:23 pm", assigned: true },
    { nameId: "Napk_0001", price: 1.0, stockCapacity: 20, availableStock: 19, location: "Global", clientName: "siddharth mishra", status: "OFFLINE", statusDateTime: "22 May 2026, 04:40 pm", assigned: true },
    { nameId: "Napk_0011", price: 5.0, stockCapacity: 25, availableStock: 25, location: "Rajshri sahu college", clientName: "Rajshri college", status: "OFFLINE", statusDateTime: "22 Apr 2026, 11:35 am", assigned: true },
    { nameId: "Napk_0003", price: 1.0, stockCapacity: 25, availableStock: 10, location: "sid new home", clientName: "siddharth mishra", status: "OFFLINE", statusDateTime: "22 May 2026, 05:35 pm", assigned: true },
    { nameId: "Napk_0006", price: 1.0, stockCapacity: 25, availableStock: 0, location: "none", clientName: "siddharth mishra", status: "OFFLINE", statusDateTime: "1 Jan 2026, 05:30 am", assigned: true },
  ]);

  const [transactions, setTransactions] = useState<Transaction[]>([
    {
      txId: "cvatad05d1ba4c2b9b97347",
      machineId: "Napk_0003",
      failureReason: "N/A",
      reference: "104839479704",
      amountPaid: 10.0,
      paymentMode: "UPI",
      status: "Failed",
      remitterName: "RAHUL SURYAPRAKASH KEJALKAR",
      remitterPhone: "8857918187",
      remitterAccount: "XXXXXX9175",
      createdDate: "22 May 2026, 02:06:31 pm",
    },
    {
      txId: "cvat278b9b644a12ad47837",
      machineId: "Napk_0001",
      failureReason: "N/A",
      reference: "281357848909",
      amountPaid: 10.0,
      paymentMode: "UPI",
      status: "Failed",
      remitterName: "RAHUL SURYAPRAKASH KEJALKAR",
      remitterPhone: "8857918187",
      remitterAccount: "XXXXXX9175",
      createdDate: "22 May 2026, 02:04:19 pm",
    },
    {
      txId: "cvata226b71d47ca9249f94",
      machineId: "Napk_0004",
      failureReason: "N/A",
      reference: "87772075863",
      amountPaid: 10.0,
      paymentMode: "UPI",
      status: "Success",
      remitterName: "AMOL DGZ",
      remitterPhone: "9876543210",
      remitterAccount: "XXXXXX8312",
      createdDate: "22 May 2026, 02:03:36 pm",
    },
    {
      txId: "cvat1eaa10d64065b0fd735",
      machineId: "Napk_0011",
      reference: "868331406079",
      failureReason: "N/A",
      amountPaid: 5.0,
      paymentMode: "UPI",
      status: "Refunded",
      remitterName: "STUDENT USER",
      remitterPhone: "7654321890",
      remitterAccount: "XXXXXX4501",
      createdDate: "22 May 2026, 02:01:46 pm",
    },
  ]);

  const [clients, setClients] = useState<Client[]>([
    { id: "CLT-001", firstName: "Abhishek", lastName: "Hatterkar", email: "abhishek.hattekar@invimatic.com", phone: "9876543210", company: "Invimatic Solutions", location: "Mumbai, MH", machinesAssigned: 1, status: "Active" },
    { id: "CLT-002", firstName: "amol", lastName: "dgz", email: "dgzmachines@gmail.com", phone: "8765432109", company: "DGZ Machines", location: "Pune, MH", machinesAssigned: 1, status: "Active" },
    { id: "CLT-003", firstName: "Siddharth", lastName: "Mishra", email: "siddharthasatish16@gmail.com", phone: "7654321098", company: "Self", location: "Nagpur, MH", machinesAssigned: 3, status: "Active" },
    { id: "CLT-004", firstName: "Rajshri", lastName: "College", email: "rajshri@college.edu", phone: "6543210987", company: "Rajshri Sahu College", location: "Wardha, MH", machinesAssigned: 1, status: "Active" },
  ]);

  /* ─── Interactivity ─── */
  const [toasts, setToasts] = useState<{ id: string; message: string }[]>([]);
  const addToast = (message: string) => {
    const id = Math.random().toString(36).substring(7);
    setToasts(prev => [...prev, { id, message }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3000);
  };

  /* ─── Update Parameters Modal ─── */
  const [selectedMachine, setSelectedMachine] = useState<Machine | null>(null);
  const [editPrice, setEditPrice] = useState(1.0);
  const [editCapacity, setEditCapacity] = useState(25);
  const [editStock, setEditStock] = useState(20);
  const [editLocation, setEditLocation] = useState("");
  const [editClient, setEditClient] = useState("");
  const [editStatus, setEditStatus] = useState<"ONLINE" | "OFFLINE">("OFFLINE");

  const openUpdateModal = (m: Machine) => {
    setSelectedMachine(m);
    setEditPrice(m.price);
    setEditCapacity(m.stockCapacity);
    setEditStock(m.availableStock);
    setEditLocation(m.location);
    setEditClient(m.clientName);
    setEditStatus(m.status);
  };

  const handleUpdateSave = () => {
    if (!selectedMachine) return;

    setMachines(prev => prev.map(m => {
      if (m.nameId !== selectedMachine.nameId) return m;
      return {
        ...m,
        price: editPrice,
        stockCapacity: editCapacity,
        availableStock: editStock > editCapacity ? editCapacity : editStock,
        location: editLocation,
        clientName: editClient,
        status: editStatus,
        statusDateTime: new Date().toLocaleDateString("en-IN", {
          day: "numeric", month: "short", year: "numeric"
        }) + `, ${new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit" }).toLowerCase()}`,
      };
    }));

    addToast(`Machine parameters successfully updated!`);
    setSelectedMachine(null);
  };

  /* ─── Client registration ─── */
  const [newFirstName, setNewFirstName] = useState("");
  const [newLastName, setNewLastName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newCompany, setNewCompany] = useState("");
  const [newLocation, setNewLocation] = useState("");

  const handleRegisterClient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFirstName.trim() || !newEmail.trim()) return;

    const nextId = `CLT-${String(clients.length + 1).padStart(3, "0")}`;
    const newClient: Client = {
      id: nextId,
      firstName: newFirstName,
      lastName: newLastName,
      email: newEmail,
      phone: newPhone,
      company: newCompany || "—",
      location: newLocation || "—",
      machinesAssigned: 0,
      status: "Pending",
    };

    setClients(prev => [newClient, ...prev]);
    setNewFirstName("");
    setNewLastName("");
    setNewEmail("");
    setNewPhone("");
    setNewCompany("");
    setNewLocation("");
    addToast(`Client ${newClient.firstName} successfully registered!`);
  };

  /* ─── Auth Guard Check ─── */
  useEffect(() => {
    const role = localStorage.getItem("vendor_monitor_role");
    const email = localStorage.getItem("vendor_monitor_email");
    if (role !== "reseller") {
      router.push("/");
    } else {
      setIsAuthenticated(true);
      setUserEmail(email || "siddharthmishra7867@gmail.com");
    }
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem("vendor_monitor_role");
    localStorage.removeItem("vendor_monitor_email");
    router.push("/");
  };

  /* ─── Calculations ─── */
  const [resellerFilter, setResellerFilter] = useState("All Resellers");
  const [txSearch, setTxSearch] = useState("");
  const [txStartDate, setTxStartDate] = useState("");
  const [txEndDate, setTxEndDate] = useState("");
  const [revPeriod, setRevPeriod] = useState<"Daily" | "Weekly" | "Monthly">("Daily");
  const [machineSubTab, setMachineSubTab] = useState<MachineSubTab>("total");

  const totalMachinesCount = machines.length;
  const onlineMachinesCount = machines.filter(m => m.status === "ONLINE").length;
  const offlineMachinesCount = machines.filter(m => m.status === "OFFLINE").length;
  const totalVolume = transactions.reduce((sum, t) => sum + t.amountPaid, 0);

  const filteredMachines = machines.filter(m => resellerFilter === "All Resellers" || m.clientName === resellerFilter);
  const filteredTransactions = transactions.filter(t => {
    const matchesSearch = !txSearch || [t.txId, t.machineId, t.reference, t.remitterName].some(v => v.toLowerCase().includes(txSearch.toLowerCase()));
    const matchesDate = (!txStartDate || t.createdDate.includes(txStartDate)) && (!txEndDate || t.createdDate.includes(txEndDate));
    return matchesSearch && matchesDate;
  });

  const displayMachines = machineSubTab === "assigned" ? machines.filter(m => m.assigned) : machineSubTab === "unassigned" ? machines.filter(m => !m.assigned) : machines;

  const selectStyles = "bg-white border border-gray-300 rounded px-3 py-1.5 text-xs text-gray-700 font-medium focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 cursor-pointer transition-all";
  const inputStyles = "bg-white border border-gray-300 rounded px-3 py-1.5 text-xs text-gray-700 font-medium placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-all";

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Cpu className="w-8 h-8 text-blue-600 animate-pulse" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50" style={{ backgroundImage: "linear-gradient(180deg, #fafafa 0%, #fcf5ed 100%)" }}>
      
      {/* Toast Notification Container */}
      <div className="fixed top-20 right-6 z-50 flex flex-col gap-2 max-w-sm w-full">
        {toasts.map(t => (
          <div key={t.id} className="rounded border border-emerald-200 text-emerald-800 bg-emerald-50 px-4 py-2.5 shadow text-xs font-bold flex items-center gap-2">
            <span>{t.message}</span>
          </div>
        ))}
      </div>

      {/* ─── STICKY HEADER (EXACT REPLICA OF THE USER SCREENSHOT NAVBAR) ─── */}
      <header className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm shrink-0 select-none">
        <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2 flex-shrink-0">
            <div className="w-7 h-7 rounded flex items-center justify-center bg-blue-600 text-white">
              <Cpu className="w-4 h-4" />
            </div>
            <div className="leading-tight">
              <p className="text-sm font-bold text-gray-900">SIGMATRONICS</p>
              <p className="text-[10px] text-gray-500">Reseller</p>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-1 flex-1 px-6">
            {NAV_ITEMS.map(item => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`px-3 py-2 rounded text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    isActive
                      ? "bg-orange-50 text-orange-700 border border-orange-200 font-semibold"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-4 flex-shrink-0">
            <p className="hidden sm:block text-xs font-medium text-gray-600 truncate">{userEmail}</p>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-red-50 text-red-600 text-xs font-medium border border-red-200 hover:bg-red-100 transition-all cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* ─── PAGE HEADER STRIP ─── */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-lg font-bold text-gray-900">
            {NAV_ITEMS.find(n => n.id === activeTab)?.label}
          </h1>
          <p className="text-xs text-gray-500 mt-1">Real-time data from your reseller cabinet</p>
        </div>
      </div>

      {/* ─── MAIN CONTENT BODY ─── */}
      <main className="max-w-7xl mx-auto px-6 py-6 space-y-4 flex-1">

        {/* ─── TAB 1: MACHINE REPORT ─── */}
        {activeTab === "report" && (
          <>
            {/* Metrics cards row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white rounded-lg border border-gray-200 p-4">
                <p className="text-xs font-semibold text-gray-500 uppercase">Total Machines</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{machines.length}</p>
                <p className="text-xs text-gray-600 mt-1">{onlineMachinesCount} online</p>
              </div>
              <div className="bg-white rounded-lg border border-gray-200 p-4">
                <p className="text-xs font-semibold text-gray-500 uppercase">Online</p>
                <p className="text-2xl font-bold text-emerald-600 mt-1">{onlineMachinesCount}</p>
                <p className="text-xs text-gray-600 mt-1">Active now</p>
              </div>
              <div className="bg-white rounded-lg border border-gray-200 p-4">
                <p className="text-xs font-semibold text-gray-500 uppercase">Offline</p>
                <p className="text-2xl font-bold text-red-600 mt-1">{offlineMachinesCount}</p>
                <p className="text-xs text-gray-600 mt-1">Need attention</p>
              </div>
              <div className="bg-white rounded-lg border border-gray-200 p-4">
                <p className="text-xs font-semibold text-gray-500 uppercase">Total Revenue</p>
                <p className="text-2xl font-bold text-blue-600 mt-1">${totalVolume.toFixed(2)}</p>
                <p className="text-xs text-gray-600 mt-1">All-time</p>
              </div>
            </div>

            {/* Filter header bar */}
            <div className="bg-white rounded-lg border border-gray-200 p-4">
              <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
                <p className="text-sm font-medium text-gray-600">Machine Status Report</p>
                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4 text-gray-500" />
                  <select value={resellerFilter} onChange={e => setResellerFilter(e.target.value)} className={selectStyles + " max-w-xs"}>
                    <option>All Resellers</option>
                    {[...new Set(machines.map(m => m.clientName))].map(client => <option key={client}>{client}</option>)}
                  </select>
                </div>
              </div>
            </div>

            {/* List table */}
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
                      <th className="px-4 py-3 text-left">Client</th>
                      <th className="px-4 py-3 text-left">Location</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {filteredMachines.map(m => (
                      <tr key={m.nameId} className="hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-2.5 text-xs text-gray-500 whitespace-nowrap">{m.statusDateTime}</td>
                        <td className="px-4 py-2.5 font-semibold text-blue-600 whitespace-nowrap">{m.nameId}</td>
                        <td className="px-4 py-2.5 font-semibold text-orange-600 whitespace-nowrap">${m.price.toFixed(2)}</td>
                        <td className="px-4 py-2.5 text-center font-medium text-gray-700">{m.stockCapacity}</td>
                        <td className="px-4 py-2.5 text-center font-semibold text-gray-900">{m.availableStock}</td>
                        <td className="px-4 py-2.5 text-center whitespace-nowrap">
                          <StatusBadge status={m.status} />
                        </td>
                        <td className="px-4 py-2.5 text-xs text-gray-600 whitespace-nowrap">{m.clientName}</td>
                        <td className="px-4 py-2.5 text-xs font-semibold text-gray-600 whitespace-nowrap flex items-center gap-1 mt-1.5"><MapPin className="w-3.5 h-3.5 text-orange-500" />{m.location}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {/* ─── TAB 2: TRANSACTIONS REPORT ─── */}
        {activeTab === "transactions" && (
          <>
            <div className="bg-white rounded-lg border border-gray-200 p-4 space-y-3">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
                  <input
                    value={txSearch}
                    onChange={e => setTxSearch(e.target.value)}
                    placeholder="Search transactions..."
                    className={inputStyles + " pl-9 w-full"}
                  />
                </div>
                <button
                  onClick={() => { setTxSearch(""); setTxStartDate(""); setTxEndDate(""); }}
                  className="flex items-center gap-1.5 px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded text-xs font-medium"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Reset
                </button>
              </div>
              <div className="flex items-center gap-2 flex-wrap text-xs">
                <Calendar className="w-3.5 h-3.5 text-gray-500" />
                <input
                  type="date"
                  value={txStartDate}
                  onChange={e => setTxStartDate(e.target.value)}
                  className="border border-gray-300 rounded px-2 py-1 focus:outline-none focus:border-blue-500"
                />
                <span className="text-gray-400">→</span>
                <input
                  type="date"
                  value={txEndDate}
                  onChange={e => setTxEndDate(e.target.value)}
                  className="border border-gray-300 rounded px-2 py-1 focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-100 border-b border-gray-200">
                    <tr className="text-[11px] font-semibold text-gray-700 uppercase tracking-wide">
                      <th className="px-4 py-3 text-left">Transaction ID</th>
                      <th className="px-4 py-3 text-left">Machine ID</th>
                      <th className="px-4 py-3 text-left">Failure Reason</th>
                      <th className="px-4 py-3 text-left">Reference</th>
                      <th className="px-4 py-3 text-center">Amount Paid</th>
                      <th className="px-4 py-3 text-center">Payment Mode</th>
                      <th className="px-4 py-3 text-center">Status</th>
                      <th className="px-4 py-3 text-left">Remitter Name</th>
                      <th className="px-4 py-3 text-left">Remitter Phone</th>
                      <th className="px-4 py-3 text-left">Remitter Account</th>
                      <th className="px-4 py-3 text-left">Created Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {filteredTransactions.map(tx => (
                      <tr key={tx.txId} className="hover:bg-gray-50">
                        <td className="px-4 py-2.5 font-mono text-[10px] text-gray-800 whitespace-nowrap">{tx.txId}</td>
                        <td className="px-4 py-2.5 font-mono text-[10px] text-gray-500 whitespace-nowrap">{tx.machineId}</td>
                        <td className="px-4 py-2.5 text-xs text-gray-500 whitespace-nowrap">{tx.failureReason}</td>
                        <td className="px-4 py-2.5 text-xs font-semibold text-gray-700 whitespace-nowrap">{tx.reference}</td>
                        <td className="px-4 py-2.5 text-center font-semibold text-orange-600 whitespace-nowrap">${tx.amountPaid.toFixed(2)}</td>
                        <td className="px-4 py-2.5 text-center font-medium text-gray-700 whitespace-nowrap">{tx.paymentMode}</td>
                        <td className="px-4 py-2.5 text-center whitespace-nowrap">
                          <StatusBadge status={tx.status} />
                        </td>
                        <td className="px-4 py-2.5 text-xs font-semibold text-gray-800 whitespace-nowrap">{tx.remitterName}</td>
                        <td className="px-4 py-2.5 text-xs text-gray-500 whitespace-nowrap">{tx.remitterPhone}</td>
                        <td className="px-4 py-2.5 font-mono text-xs text-gray-600 whitespace-nowrap">{tx.remitterAccount}</td>
                        <td className="px-4 py-2.5 text-xs text-gray-600 whitespace-nowrap">{tx.createdDate}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {/* ─── TAB 3: REVENUE ─── */}
        {activeTab === "revenue" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white rounded-lg border border-gray-200 overflow-hidden shadow-sm">
              <div className="p-4 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
                <span className="text-sm font-semibold text-gray-700">Gross Settlement Breakdown</span>
                <select value={revPeriod} onChange={e => setRevPeriod(e.target.value as any)} className={selectStyles}>
                  <option>Daily</option>
                  <option>Weekly</option>
                  <option>Monthly</option>
                </select>
              </div>
              <div className="p-6 space-y-4">
                {machines.map(m => (
                  <div key={m.nameId} className="space-y-1.5">
                    <div className="flex justify-between text-xs font-semibold text-gray-600">
                      <span>{m.nameId} ({m.location})</span>
                      <span className="text-gray-900 font-bold">${m.price.toFixed(2)}</span>
                    </div>
                    <div className="h-2 bg-gray-150 rounded-full overflow-hidden">
                      <div className="h-full bg-blue-600 rounded-full" style={{ width: `${(m.price / (machines.reduce((sum, x) => sum + x.price, 0) || 1)) * 100}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm flex flex-col justify-between">
              <div>
                <h4 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4">Payout Margin</h4>
                <p className="text-4xl font-black text-[#cb8d55]">${totalVolume.toFixed(2)}</p>
                <p className="text-xs text-gray-500 font-bold mt-2">Aggregated Reseller gross yield settlements</p>
              </div>
              <div className="bg-blue-50 border border-blue-100 rounded p-4 mt-6">
                <p className="text-xs font-black text-blue-900">Direct Settlements</p>
                <p className="text-[11px] font-bold text-blue-700 mt-1 leading-relaxed">Reseller payout settlements are credited instantly straight in merchant profiles.</p>
              </div>
            </div>
          </div>
        )}

        {/* ─── TAB 4: MACHINE LIST ─── */}
        {activeTab === "machines" && (
          <>
            <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="inline-flex rounded border border-gray-200 p-1">
                {(["total", "assigned", "unassigned"] as MachineSubTab[]).map(tab => (
                  <button
                    key={tab}
                    onClick={() => setMachineSubTab(tab)}
                    className={`px-3 py-1.5 rounded text-xs font-semibold transition ${machineSubTab === tab ? "bg-blue-600 text-white shadow" : "text-gray-600 hover:bg-gray-100"}`}
                  >
                    {tab === "total" ? `Total (${totalMachinesCount})` : tab === "assigned" ? `Assigned (${machines.filter(m=>m.assigned).length})` : `Unassigned (${machines.filter(m=>!m.assigned).length})`}
                  </button>
                ))}
              </div>
              <button
                onClick={() => addToast("Allocate catalog modal can be triggered.")}
                className="px-4 py-2 bg-blue-600 text-white rounded text-xs font-semibold shadow hover:bg-blue-700 active:scale-95 transition"
              >
                + Register Reseller Machine
              </button>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-100 border-b border-gray-200">
                    <tr className="text-[11px] font-semibold text-gray-700 uppercase tracking-wide">
                      <th className="px-4 py-3 text-left">Name</th>
                      <th className="px-4 py-3 text-left">Price</th>
                      <th className="px-4 py-3 text-center">Capacity</th>
                      <th className="px-4 py-3 text-left">Location</th>
                      <th className="px-4 py-3 text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {displayMachines.map(m => (
                      <tr key={m.nameId} className="hover:bg-gray-50">
                        <td className="px-4 py-3 font-semibold text-blue-600">{m.nameId}</td>
                        <td className="px-4 py-3 font-semibold text-orange-600">${m.price.toFixed(2)}</td>
                        <td className="px-4 py-3 text-center font-medium text-gray-700">{m.stockCapacity}</td>
                        <td className="px-4 py-3 text-sm text-gray-600">{m.location}</td>
                        <td className="px-4 py-3 text-center">
                          <button
                            onClick={() => openUpdateModal(m)}
                            className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded text-xs transition shadow active:scale-95 cursor-pointer"
                          >
                            Update
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {/* ─── TAB 5: CLIENTS REGISTER ─── */}
        {activeTab === "users" && (
          <div className="grid grid-cols-1 xl:grid-cols-[1.1fr_1fr] gap-6">
            {/* Form */}
            <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm space-y-4">
              <h2 className="text-base font-bold text-gray-900 border-b border-gray-150 pb-2">Register a New Client</h2>
              <form onSubmit={handleRegisterClient} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] uppercase font-black tracking-widest text-gray-400 mb-1.5 block">First Name</label>
                    <input value={newFirstName} onChange={e => setNewFirstName(e.target.value)} className={inputStyles + " w-full"} placeholder="John" />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase font-black tracking-widest text-gray-400 mb-1.5 block">Last Name</label>
                    <input value={newLastName} onChange={e => setNewLastName(e.target.value)} className={inputStyles + " w-full"} placeholder="Doe" />
                  </div>
                </div>
                <div>
                  <label className="text-[10px] uppercase font-black tracking-widest text-gray-400 mb-1.5 block">Email</label>
                  <input value={newEmail} onChange={e => setNewEmail(e.target.value)} type="email" className={inputStyles + " w-full"} placeholder="john@client.com" />
                </div>
                <div>
                  <label className="text-[10px] uppercase font-black tracking-widest text-gray-400 mb-1.5 block">Phone</label>
                  <input value={newPhone} onChange={e => setNewPhone(e.target.value)} className={inputStyles + " w-full"} placeholder="+91 XXXXX XXXXX" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] uppercase font-black tracking-widest text-gray-400 mb-1.5 block">Company</label>
                    <input value={newCompany} onChange={e => setNewCompany(e.target.value)} className={inputStyles + " w-full"} placeholder="Merchant Inc." />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase font-black tracking-widest text-gray-400 mb-1.5 block">Location</label>
                    <input value={newLocation} onChange={e => setNewLocation(e.target.value)} className={inputStyles + " w-full"} placeholder="Nagpur" />
                  </div>
                </div>
                <button type="submit" className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded text-xs transition shadow active:scale-95">
                  Register Client
                </button>
              </form>
            </div>

            {/* List */}
            <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm space-y-4">
              <h2 className="text-base font-bold text-gray-900 border-b border-gray-150 pb-2 flex justify-between items-center">
                <span>Registered Clients</span>
                <span className="text-[11px] font-black text-blue-600 bg-blue-50 border border-blue-100 rounded px-2.5 py-0.5">Active</span>
              </h2>
              <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1 no-scrollbar">
                {clients.map(c => (
                  <div key={c.id} className="p-4 bg-gray-50 border border-gray-200 rounded-lg flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs font-extrabold text-gray-900">{c.firstName} {c.lastName}</p>
                      <p className="text-[11px] font-medium text-gray-500 mt-1">{c.company} — {c.location}</p>
                    </div>
                    <div className="text-right">
                      <StatusBadge status={c.status} />
                      <p className="text-[10px] text-gray-400 mt-1.5 font-bold uppercase">{c.machinesAssigned} assigned</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* ─── UPDATE PARAMETERS MODAL ─── */}
      {selectedMachine && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-lg max-w-md w-full border border-gray-200 shadow-lg p-6 relative overflow-hidden">
            <div className="absolute top-0 inset-x-0 h-1 bg-blue-600" />
            
            <div className="mb-4">
              <h3 className="text-base font-bold text-gray-900">Update Machine Parameters</h3>
              <p className="text-xs text-gray-500 mt-0.5">Modify settings for {selectedMachine.nameId}.</p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1.5">Machine Location</label>
                <input
                  value={editLocation}
                  onChange={e => setEditLocation(e.target.value)}
                  className={inputStyles + " w-full"}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1.5">Price ($)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={editPrice}
                    onChange={e => setEditPrice(parseFloat(e.target.value) || 0)}
                    className={inputStyles + " w-full"}
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1.5">Capacity</label>
                  <input
                    type="number"
                    value={editCapacity}
                    onChange={e => setEditCapacity(parseInt(e.target.value) || 0)}
                    className={inputStyles + " w-full"}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1.5">Available Stock</label>
                  <input
                    type="number"
                    value={editStock}
                    onChange={e => setEditStock(parseInt(e.target.value) || 0)}
                    className={inputStyles + " w-full"}
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1.5">Machine Status</label>
                  <select
                    value={editStatus}
                    onChange={e => setEditStatus(e.target.value as any)}
                    className={selectStyles + " w-full font-bold"}
                  >
                    <option value="ONLINE">ONLINE</option>
                    <option value="OFFLINE">OFFLINE</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                type="button"
                onClick={() => setSelectedMachine(null)}
                className="flex-1 py-2 rounded border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 text-xs font-semibold active:scale-95 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleUpdateSave}
                className="flex-1 py-2 rounded bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow active:scale-95 transition cursor-pointer"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FOOTER */}
      <footer className="border-t border-gray-200 bg-white mt-8 py-4 px-6">
        <div className="max-w-7xl mx-auto text-xs text-gray-500">
          <p>SigmaTronics Vendor Monitor &copy; 2026 — Reseller Console</p>
        </div>
      </footer>
    </div>
  );
}
