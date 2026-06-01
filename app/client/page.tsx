"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Cpu, LogOut, Search, Calendar, Filter, Receipt, RefreshCw, RotateCw, Monitor, Coins, Download
} from "lucide-react";
import { api, clearSession, formatDateTime, getItems, getStoredSession } from "../lib/api";
import logo from "../../public/vendormonitor.png";

/* ─── Interfaces ─── */
interface VendingMachine {
  id: string;
  nameId?: string;
  price: number;
  totalCapacity: number;
  availableStock: number;
  status: "ONLINE" | "OFFLINE";
  lastActive: string;
  resellerName: string;
  clientName: string;
  location: string;
  maintainerEmail?: string;
  maintainerPhone?: string;
  todaySales: number;
  temperature: number;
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

type TabType = "report" | "transactions" | "revenue" | "inventory" | "profile";

/* ─── Nav Items (EXACT HIGHLIGHT SHAPE MATCHING MANUFACTURER SCREENSHOT) ─── */
const NAV_ITEMS: { id: TabType; label: string }[] = [
  { id: "report", label: "Machine Report" },
  { id: "transactions", label: "Transactions" },
  { id: "revenue", label: "Revenue" },
  { id: "inventory", label: "Inventory" },
  { id: "profile", label: "Profile" },
];

/* ─── Status Badge Component (Exact matching Manufacturer screenshot) ─── */
function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    ONLINE: "bg-emerald-50 text-emerald-700 border-emerald-200",
    OFFLINE: "bg-red-50 text-red-600 border-red-200",
    Success: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Refunded: "bg-amber-50 text-amber-700 border-amber-200",
    Failed: "bg-red-50 text-red-600 border-red-200",
  };
  return (
    <span className={`inline-block px-2.5 py-0.5 rounded text-[11px] font-semibold border ${map[status] ?? "bg-gray-50 text-gray-500 border-gray-200"}`}>
      {status}
    </span>
  );
}

export default function ClientDashboard() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userEmail, setUserEmail] = useState("");
  const [activeTab, setActiveTab] = useState<TabType>("report");

  /* ─── Profile Tab States ─── */
  const [profileEmail, setProfileEmail] = useState("");
  const [profileFirstName, setProfileFirstName] = useState("");
  const [profileLastName, setProfileLastName] = useState("");
  const [profileRole, setProfileRole] = useState("");
  const [profilePhone, setProfilePhone] = useState("");
  const [profileKey, setProfileKey] = useState("");
  const [profileSalt, setProfileSalt] = useState("");
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  /* ─── QR Code Preview States ─── */
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [qrCodeUrl, setQrCodeUrl] = useState("");
  const [qrMachineId, setQrMachineId] = useState("");
  const [qrPrice, setQrPrice] = useState(0);
  const [qrLoadingId, setQrLoadingId] = useState<string | null>(null);

  const fetchProfile = async () => {
    try {
      const data = await api.account.me();
      const profile = data?.response ?? data;
      if (profile) {
        setProfileEmail(profile.emailAddress || "");
        setProfileFirstName(profile.firstName || "");
        setProfileLastName(profile.lastName || "");
        setProfileRole(profile.role || "");
        setProfilePhone(profile.phoneNumber || "");
        setProfileKey(profile.key || "");
        setProfileSalt(profile.salt || "");
      }
    } catch (err: any) {
      addToast(err?.message || "Failed to load profile data.");
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingProfile(true);
    try {
      await api.account.updateProfile({
        firstName: profileFirstName.trim(),
        lastName: profileLastName.trim(),
        role: profileRole,
        phoneNumber: profilePhone.trim(),
        key: profileKey.trim(),
        salt: profileSalt.trim(),
      });
      addToast("Profile successfully updated!");
      await fetchProfile();
    } catch (err: any) {
      addToast(err?.message || "Failed to update profile.");
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleDownloadQr = async (machineId: string, price: number) => {
    setQrLoadingId(machineId);
    try {
      const data = await api.machine.generateQr(machineId);
      const url = data?.qrCodeUrl ?? data?.result?.qrCodeUrl ?? data;
      if (url) {
        setQrCodeUrl(url);
        setQrMachineId(machineId);
        setQrPrice(price);
        setQrModalOpen(true);
      } else {
        addToast("Failed to retrieve QR code URL.");
      }
    } catch (err: any) {
      addToast(err?.message || "Failed to generate QR code. Make sure profile Phone, Key and Salt are updated.");
    } finally {
      setQrLoadingId(null);
    }
  };

  const getUpiIdFromUrl = (url: string): string => {
    if (!url) return "";
    try {
      const filename = url.substring(url.lastIndexOf('/') + 1);
      if (filename.includes("@")) {
        const lastDash = filename.lastIndexOf('-');
        return lastDash !== -1 ? filename.substring(0, lastDash) : filename;
      }
    } catch (e) {
      console.error("Failed to parse upiId from url:", e);
    }
    return "";
  };

  const saveQrImage = async (url: string, machineName: string, amount: number) => {
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error("Failed to fetch QR code image.");
      const blob = await response.blob();
      const upiId = getUpiIdFromUrl(url);
      const labeledCanvas = await createLabeledQR(blob, machineName, amount, upiId);

      labeledCanvas.toBlob((blobResult) => {
        if (!blobResult) {
          console.error("Failed to convert canvas to blob.");
          return;
        }
        const labeledUrl = URL.createObjectURL(blobResult);
        const a = document.createElement("a");
        a.href = labeledUrl;
        a.download = `${machineName}.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(labeledUrl), 1000);
      }, "image/png");
    } catch (error) {
      console.error("Error downloading QR code:", error);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${machineName}.png`;
      a.target = "_blank";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  /* ─── State Data (Matches User Screenshots) ─── */
  const [machines, setMachines] = useState<VendingMachine[]>([
    {
      id: "Napk_0012",
      price: 10.0,
      totalCapacity: 25,
      availableStock: 25,
      status: "ONLINE",
      lastActive: "26 May 2026, 11:20 am",
      resellerName: "Comfyclear Rahul",
      clientName: "Meditech Hygiene Sudhir",
      location: "Lobby",
      maintainerEmail: "maintainer@lobby.example",
      maintainerPhone: "+91 90000 00012",
      todaySales: 10.0,
      temperature: 18.5,
    },
    {
      id: "Napk_0005",
      price: 1.0,
      totalCapacity: 25,
      availableStock: 0,
      status: "OFFLINE",
      lastActive: "1 Jan 2026, 05:30 am",
      resellerName: "Siddharth Mishra",
      clientName: "Abhishek Hatterkar",
      location: "Mumbai",
      maintainerEmail: "maintainer@mumbai.example",
      maintainerPhone: "+91 90000 00005",
      todaySales: 0,
      temperature: 0,
    },
    {
      id: "Napk_0004",
      price: 1.0,
      totalCapacity: 25,
      availableStock: 20,
      status: "OFFLINE",
      lastActive: "10 Nov 2025, 01:23 pm",
      resellerName: "Siddharth Mishra",
      clientName: "amol dgz",
      location: "DGZ office",
      maintainerEmail: "dgz@maint.example",
      maintainerPhone: "+91 90000 00004",
      todaySales: 10.0,
      temperature: 0,
    },
    {
      id: "Napk_0001",
      price: 1.0,
      totalCapacity: 20,
      availableStock: 19,
      status: "OFFLINE",
      lastActive: "22 May 2026, 04:40 pm",
      resellerName: "Siddharth Mishra",
      clientName: "siddharth mishra",
      location: "Global",
      maintainerEmail: "global@maint.example",
      maintainerPhone: "+91 90000 00001",
      todaySales: 10.0,
      temperature: 0,
    },
    {
      id: "Napk_0011",
      price: 5.0,
      totalCapacity: 25,
      availableStock: 25,
      status: "OFFLINE",
      lastActive: "22 Apr 2026, 11:35 am",
      resellerName: "Siddharth Mishra",
      clientName: "Rajshri college",
      location: "Wardha",
      maintainerEmail: "wardha@maint.example",
      maintainerPhone: "+91 90000 00011",
      todaySales: 5.0,
      temperature: 0,
    },
    {
      id: "Napk_0003",
      price: 1.0,
      totalCapacity: 25,
      availableStock: 10,
      status: "OFFLINE",
      lastActive: "22 May 2026, 05:35 pm",
      resellerName: "Siddharth Mishra",
      clientName: "siddharth mishra",
      location: "sid new home",
      maintainerEmail: "sid@maint.example",
      maintainerPhone: "+91 90000 00003",
      todaySales: 1.0,
      temperature: 0,
    },
    {
      id: "Napk_0006",
      price: 1.0,
      totalCapacity: 25,
      availableStock: 0,
      status: "OFFLINE",
      lastActive: "1 Jan 2026, 05:30 am",
      resellerName: "Siddharth Mishra",
      clientName: "siddharth mishra",
      location: "none",
      maintainerEmail: "none@maint.example",
      maintainerPhone: "+91 90000 00006",
      todaySales: 0,
      temperature: 0,
    },
    {
      id: "Napk_0013",
      price: 10.0,
      totalCapacity: 25,
      availableStock: 24,
      status: "ONLINE",
      lastActive: "26 May 2026, 11:19 am",
      resellerName: "Comfyclear Rahul",
      clientName: "Meditech Hygiene Sudhir",
      location: "Food court",
      maintainerEmail: "foodcourt@maint.example",
      maintainerPhone: "+91 90000 00013",
      todaySales: 10.0,
      temperature: 19.2,
    },
  ]);

  const [transactions, setTransactions] = useState<Transaction[]>([
    {
      txId: "cvat650030c44100840225a87084b8b5",
      machineId: "dcc47803-86b6-44a2-a767-7e2c366ccf87",
      failureReason: "N/A",
      reference: "123522632123",
      amountPaid: 1.0,
      paymentMode: "UPI",
      status: "Success",
      remitterName: "MISHRA SIDDHARTH SATISH",
      remitterPhone: "",
      remitterAccount: "XXXXXX3292",
      createdDate: "22 May 2026, 02:06:31 pm",
    },
    {
      txId: "cvat5f624fe5479cde3e5051f24c2dc",
      machineId: "dcc47803-86b6-44a2-a767-7e2c366ccf87",
      failureReason: "N/A",
      reference: "123522521635",
      amountPaid: 1.0,
      paymentMode: "UPI",
      status: "Refunded",
      remitterName: "MISHRA SIDDHARTH SATISH",
      remitterPhone: "",
      remitterAccount: "XXXXXX3292",
      createdDate: "22 May 2026, 02:04:19 pm",
    },
    {
      txId: "cvat14948c1647b2b0b7812e54467a18",
      machineId: "dcc47803-86b6-44a2-a767-7e2c366ccf87",
      failureReason: "N/A",
      reference: "123522487019",
      amountPaid: 1.0,
      paymentMode: "UPI",
      status: "Refunded",
      remitterName: "MISHRA SIDDHARTH SATISH",
      remitterPhone: "",
      remitterAccount: "XXXXXX3292",
      createdDate: "22 May 2026, 02:03:36 pm",
    },
    {
      txId: "cvat0a58ca714e6aa6fe4831a50ea662",
      machineId: "cbb72a94-2cbd-456a-9f05-45ca988a09c5",
      failureReason: "N/A",
      reference: "123522396032",
      amountPaid: 1.0,
      paymentMode: "UPI",
      status: "Success",
      remitterName: "MISHRA SIDDHARTH SATISH",
      remitterPhone: "",
      remitterAccount: "XXXXXX3292",
      createdDate: "22 May 2026, 02:01:46 pm",
    },
  ]);

  /* ─── Toast Notifications ─── */
  const [toasts, setToasts] = useState<{ id: string; message: string }[]>([]);

  const addToast = (message: string) => {
    const id = Math.random().toString(36).substring(7);
    setToasts(prev => [...prev, { id, message }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3000);
  };

  const refreshData = async () => {
    try {
      const [machinePayload, txPayload] = await Promise.all([
        api.dashboard.machines({ page: 0, size: 200 }),
        api.dashboard.transactions({ page: 0, size: 200 }),
      ]);

      const mappedTransactions = getItems<any>(txPayload).map(item => ({
        txId: item.easebuzzTransactionId ?? item.id ?? "",
        machineId: item.machineId ?? "",
        failureReason: item.failureReason ?? "N/A",
        reference: item.reference ?? "",
        amountPaid: Number(item.amountPaid ?? 0),
        paymentMode: item.paymentMode ?? "",
        status: (item.status === "Refunded" ? "Refunded" : item.status === "RefundFailed" || item.status === "Failed" ? "Failed" : "Success") as "Success" | "Refunded" | "Failed",
        remitterName: item.remitterName ?? "",
        remitterPhone: item.remitterPhoneNumber ?? "",
        remitterAccount: item.remitterAccountNumber ?? "",
        createdDate: formatDateTime(item.createdTime ?? item.createdDate),
      }));

      const todayStr = new Date().toLocaleDateString("en-IN", {
        day: "numeric", month: "short", year: "numeric"
      });

      setMachines(getItems<any>(machinePayload).map(item => {
        const machineSales = mappedTransactions
          .filter(t => t.machineId === item.id && t.status === "Success" && t.createdDate.includes(todayStr))
          .reduce((sum, t) => sum + t.amountPaid, 0);

        return {
          id: item.id,
          nameId: item.name ?? item.machineId ?? item.id,
          price: Number(item.price ?? 0),
          totalCapacity: Number(item.totalStockCapacity ?? 0),
          availableStock: Number(item.availableStock ?? 0),
          status: item.status === "ONLINE" ? "ONLINE" : "OFFLINE",
          lastActive: formatDateTime(item.lastHeartBeatTime),
          resellerName: item.resellerName ?? "N/A",
          clientName: item.clientName ?? "N/A",
          location: item.location ?? "N/A",
          maintainerEmail: item.maintainerEmail ?? "",
          maintainerPhone: item.maintainerNumber ?? "",
          todaySales: machineSales,
          temperature: 0,
        };
      }));

      setTransactions(mappedTransactions);
    } catch (err: any) {
      addToast(err?.message || "Unable to load API data.");
    }
  };

  /* ─── Parameters Modal State ─── */
  const [selectedMachine, setSelectedMachine] = useState<VendingMachine | null>(null);
  const [editPrice, setEditPrice] = useState(1.0);
  const [editCapacity, setEditCapacity] = useState(25);
  const [editStock, setEditStock] = useState(20);
  const [editLocation, setEditLocation] = useState("");
  const [editStatus, setEditStatus] = useState<"ONLINE" | "OFFLINE">("OFFLINE");
  const [editMaintainerEmail, setEditMaintainerEmail] = useState("");
  const [editMaintainerPhone, setEditMaintainerPhone] = useState("");

  const openUpdateModal = (m: VendingMachine) => {
    setSelectedMachine(m);
    setEditLocation(m.location);
    setEditMaintainerEmail(m.maintainerEmail || "");
    setEditMaintainerPhone(m.maintainerPhone || "");
    setEditStatus(m.status);
  };

  const handleUpdateSave = async () => {
    if (!selectedMachine) return;
    try {
      await api.machine.updateClientDetails(selectedMachine.id, {
        location: editLocation,
        maintainerEmail: editMaintainerEmail,
        maintainerNumber: editMaintainerPhone,
      });
      addToast(`Machine parameters successfully updated!`);
      setSelectedMachine(null);
      await refreshData();
    } catch (err: any) {
      addToast(err?.message || "Failed to update machine parameters.");
    }
  };

  /* ─── Auth Guard Check ─── */
  useEffect(() => {
    const { role, email, token } = getStoredSession();
    if (!token || role !== "client") {
      router.push("/");
    } else {
      setIsAuthenticated(true);
      setUserEmail(email || "");
    }
  }, [router]);

  useEffect(() => {
    if (isAuthenticated) {
      refreshData();
      fetchProfile();
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated && activeTab === "profile") {
      fetchProfile();
    }
  }, [isAuthenticated, activeTab]);

  const handleLogout = () => {
    clearSession();
    router.push("/");
  };

  /* ─── Calculations ─── */
  const [resellerFilter, setResellerFilter] = useState("All Resellers");
  const [txSearch, setTxSearch] = useState("");
  const [txStartDate, setTxStartDate] = useState("");
  const [txEndDate, setTxEndDate] = useState("");
  const [revPeriod, setRevPeriod] = useState<"Daily" | "Weekly" | "Monthly">("Daily");

  const onlineMachinesCount = machines.filter(m => m.status === "ONLINE").length;
  const offlineMachinesCount = machines.filter(m => m.status === "OFFLINE").length;
  const totalVolume = transactions.reduce((sum, t) => sum + t.amountPaid, 0);
  const totalTodayRevenue = machines.reduce((sum, m) => sum + m.todaySales, 0);

  const filteredMachines = machines.filter(m => resellerFilter === "All Resellers" || m.resellerName === resellerFilter);
  const filteredTransactions = transactions.filter(t => {
    const matchesSearch = !txSearch || [t.txId, t.machineId, t.reference, t.remitterName].some(v => v.toLowerCase().includes(txSearch.toLowerCase()));
    const matchesDate = (!txStartDate || t.createdDate.includes(txStartDate)) && (!txEndDate || t.createdDate.includes(txEndDate));
    return matchesSearch && matchesDate;
  });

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
              <p className="text-sm font-bold text-gray-900">VENDMONITOR</p>
              <p className="text-[10px] text-gray-500">Client</p>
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
          <p className="text-xs text-gray-500 mt-1">Real-time data from your vending network</p>
        </div>
      </div>

      {/* ─── MAIN CONTENT BODY ─── */}
      <main className="max-w-7xl mx-auto px-6 py-6 space-y-4 flex-1">

        {/* ─── TAB 1: MACHINE REPORT ─── */}
        {activeTab === "report" && (
          <>
            {/* Metrics cards row (Exact matching screenshot visual style) */}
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
                <p className="text-2xl font-bold text-blue-600 mt-1">₹{totalVolume.toFixed(2)}</p>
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
                    <option>Siddharth Mishra</option>
                    <option>Comfyclear Rahul</option>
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
                      <th className="px-4 py-3 text-left">Reseller</th>
                      <th className="px-4 py-3 text-left">Client</th>
                      <th className="px-4 py-3 text-center">QR</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {filteredMachines.map(m => (
                      <tr key={m.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-2.5 text-xs text-gray-500 whitespace-nowrap">{m.lastActive}</td>
                        <td className="px-4 py-2.5 font-semibold text-blue-600 whitespace-nowrap">{m.nameId ?? m.id}</td>
                        <td className="px-4 py-2.5 font-semibold text-orange-600 whitespace-nowrap">₹{m.price.toFixed(2)}</td>
                        <td className="px-4 py-2.5 text-center font-medium text-gray-700">{m.totalCapacity}</td>
                        <td className="px-4 py-2.5 text-center font-semibold text-gray-900">{m.availableStock}</td>
                        <td className="px-4 py-2.5 text-center whitespace-nowrap">
                          <StatusBadge status={m.status} />
                        </td>
                        <td className="px-4 py-2.5 text-xs text-gray-600 whitespace-nowrap">{m.resellerName}</td>
                        <td className="px-4 py-2.5 text-xs font-medium text-gray-800 whitespace-nowrap">{m.clientName}</td>
                        <td className="px-4 py-2.5 text-center whitespace-nowrap">
                          {profileKey && profileSalt ? (
                            <button
                              onClick={() => handleDownloadQr(m.id, m.price)}
                              disabled={qrLoadingId === m.id}
                              className="inline-flex items-center gap-1 px-2.5 py-1 bg-amber-500 hover:bg-amber-600 text-white rounded text-[11px] font-semibold shadow active:scale-95 transition disabled:opacity-50 cursor-pointer"
                            >
                              {qrLoadingId === m.id ? (
                                <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                              ) : (
                                <>
                                  <Download className="w-3 h-3" />
                                  <span>QR</span>
                                </>
                              )}
                            </button>
                          ) : (
                            <span className="text-gray-400 text-xs">—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="px-4 py-2.5 bg-gray-50 border-t border-gray-200 text-xs text-gray-500 flex justify-between">
                <span>Showing {filteredMachines.length} of {machines.length} entries</span>
                <span>Last updated: Just Now</span>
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
                    placeholder="Search ID, name, reference…"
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
                        <td className="px-4 py-2.5 text-center font-semibold text-orange-600 whitespace-nowrap">₹{tx.amountPaid.toFixed(2)}</td>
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
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-sm">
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
                <div key={m.id} className="space-y-1.5">
                  <div className="flex justify-between text-xs font-semibold text-gray-600">
                    <span>{m.id} ({m.location})</span>
                    <span className="text-gray-900 font-bold">₹{m.todaySales.toFixed(2)}</span>
                  </div>
                  <div className="h-2 bg-gray-150 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-600 rounded-full" style={{ width: `${(m.todaySales / (totalTodayRevenue || 1)) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ─── TAB 4: INVENTORY / MACHINE LIST ─── */}
        {activeTab === "inventory" && (
          <>
            <div className="flex items-center justify-between mb-2.5">
              <p className="text-sm text-gray-600 font-medium">Machine inventory list ({machines.length} nodes)</p>
              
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
                    {machines.map(m => (
                      <tr key={m.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 font-semibold text-blue-600">{m.nameId ?? m.id}</td>
                        <td className="px-4 py-3 font-semibold text-orange-600">₹{m.price.toFixed(2)}</td>
                        <td className="px-4 py-3 text-center font-medium text-gray-700">{m.totalCapacity}</td>
                        <td className="px-4 py-3 text-sm text-gray-600">{m.location}</td>
                        <td className="px-4 py-3 text-center">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => openUpdateModal(m)}
                              className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded text-xs transition shadow cursor-pointer active:scale-95"
                            >
                              Update
                            </button>
                            {profileKey && profileSalt && (
                              <button
                                onClick={() => handleDownloadQr(m.id, m.price)}
                                disabled={qrLoadingId === m.id}
                                className="inline-flex items-center gap-1 px-3 py-1 bg-amber-500 hover:bg-amber-600 text-white font-semibold rounded text-xs transition shadow cursor-pointer active:scale-95 disabled:opacity-50"
                              >
                                {qrLoadingId === m.id ? (
                                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                ) : (
                                  <>
                                    <Download className="w-3.5 h-3.5" />
                                    <span>QR</span>
                                  </>
                                )}
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

      </main>

      {/* ─── TAB 5: PROFILE ─── */}
      {activeTab === "profile" && (
        <div className="bg-white rounded-3xl p-8 shadow-2xl border-2 border-blue-50 relative overflow-hidden backdrop-blur-sm max-w-5xl mx-auto my-6">
          {/* Top accent bar */}
          <div className="absolute top-0 inset-x-0 h-1.5 rounded-t-3xl" style={{ background: "linear-gradient(90deg, #f97316, #3b82f6)" }} />

          <div className="mb-6">
            <h2 className="text-2xl font-black text-slate-900">Profile</h2>
            <p className="text-sm text-slate-500 mt-1 font-medium">Update your account credentials and keys</p>
          </div>

          <form onSubmit={handleUpdateProfile} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Email Address */}
              <div className="space-y-1.5">
                <label className="text-xs font-black text-slate-500 uppercase tracking-wider block">Email Address</label>
                <input
                  type="email"
                  disabled
                  value={profileEmail}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-sm text-slate-500 font-semibold cursor-not-allowed focus:outline-none"
                />
              </div>

              {/* First Name */}
              <div className="space-y-1.5">
                <label className="text-xs font-black text-slate-700 uppercase tracking-wider block">First Name</label>
                <input
                  type="text"
                  required
                  value={profileFirstName}
                  onChange={e => setProfileFirstName(e.target.value)}
                  placeholder="First Name"
                  className="w-full bg-blue-50 border-2 border-blue-100 rounded-xl py-3 px-4 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-orange-400 focus:ring-4 focus:ring-orange-200 transition-all font-semibold"
                />
              </div>

              {/* Last Name */}
              <div className="space-y-1.5">
                <label className="text-xs font-black text-slate-700 uppercase tracking-wider block">Last Name</label>
                <input
                  type="text"
                  required
                  value={profileLastName}
                  onChange={e => setProfileLastName(e.target.value)}
                  placeholder="Last Name"
                  className="w-full bg-blue-50 border-2 border-blue-100 rounded-xl py-3 px-4 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-orange-400 focus:ring-4 focus:ring-orange-200 transition-all font-semibold"
                />
              </div>

              {/* Role */}
              <div className="space-y-1.5">
                <label className="text-xs font-black text-slate-500 uppercase tracking-wider block">Role</label>
                <input
                  type="text"
                  disabled
                  value={profileRole}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-sm text-slate-500 font-semibold cursor-not-allowed focus:outline-none"
                />
              </div>

              {/* Phone Number */}
              <div className="space-y-1.5">
                <label className="text-xs font-black text-slate-700 uppercase tracking-wider block">Phone Number</label>
                <input
                  type="tel"
                  value={profilePhone}
                  onChange={e => setProfilePhone(e.target.value)}
                  placeholder="e.g. 9890455177"
                  className="w-full bg-blue-50 border border-blue-100 rounded-xl py-3 px-4 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-orange-400 focus:ring-4 focus:ring-orange-200 transition-all font-semibold"
                />
              </div>

              {/* Key */}
              <div className="space-y-1.5">
                <label className="text-xs font-black text-slate-700 uppercase tracking-wider block">Key</label>
                <input
                  type="text"
                  value={profileKey}
                  onChange={e => setProfileKey(e.target.value)}
                  placeholder="Easebuzz Merchant Key"
                  className="w-full bg-blue-50 border border-blue-100 rounded-xl py-3 px-4 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-orange-400 focus:ring-4 focus:ring-orange-200 transition-all font-semibold"
                />
              </div>

              {/* Salt */}
              <div className="space-y-1.5">
                <label className="text-xs font-black text-slate-700 uppercase tracking-wider block">Salt</label>
                <input
                  type="text"
                  value={profileSalt}
                  onChange={e => setProfileSalt(e.target.value)}
                  placeholder="Easebuzz Merchant Salt"
                  className="w-full bg-blue-50 border border-blue-100 rounded-xl py-3 px-4 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-orange-400 focus:ring-4 focus:ring-orange-200 transition-all font-semibold"
                />
              </div>

            </div>

            {/* Submit */}
            <div className="flex justify-end pt-4">
              <button
                type="submit"
                disabled={isSavingProfile}
                className="px-8 py-3 rounded-xl font-black text-sm text-white tracking-wide shadow-lg active:scale-[0.98] transition-all disabled:opacity-60 disabled:scale-100 disabled:pointer-events-none cursor-pointer flex items-center justify-center gap-2"
                style={{ background: "linear-gradient(135deg, #ce935f 0%, #cb8d55 100%)" }}
              >
                {isSavingProfile ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  "Update Profile"
                )}
              </button>
            </div>
          </form>
        </div>
      )}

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
                    placeholder="e.g. Nagpur Office"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1.5">Maintainer Email</label>
                  <input
                    type="email"
                    value={editMaintainerEmail}
                    onChange={e => setEditMaintainerEmail(e.target.value)}
                    className={inputStyles + " w-full"}
                    placeholder="maintainer@example.com"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1.5">Maintainer Phone</label>
                  <input
                    type="tel"
                    value={editMaintainerPhone}
                    onChange={e => setEditMaintainerPhone(e.target.value)}
                    className={inputStyles + " w-full"}
                    placeholder="e.g. +91 90000 00000"
                  />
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

      {/* ─── QR CODE PREVIEW MODAL ─── */}
      {qrModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-lg max-w-sm w-full border border-gray-200 shadow-lg p-6 relative overflow-hidden text-center flex flex-col items-center">
            <div className="absolute top-0 inset-x-0 h-1 bg-amber-500" />
            
            <div className="mb-4 w-full flex justify-between items-center">
              <div className="text-left">
                <h3 className="text-base font-bold text-gray-900">Vending QR Code</h3>
                <p className="text-[10px] text-gray-500 font-medium">Machine: <strong className="text-slate-700">{qrMachineId}</strong></p>
              </div>
              <button onClick={() => setQrModalOpen(false)} className="text-gray-400 hover:text-gray-600 text-sm font-black p-1">✕</button>
            </div>

            <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 my-2 flex items-center justify-center w-full aspect-square max-w-[240px]">
              {qrCodeUrl ? (
                <img src={qrCodeUrl} alt="Vending Machine QR Code" className="w-full h-full object-contain" />
              ) : (
                <div className="w-12 h-12 border-4 border-amber-200 border-t-amber-500 rounded-full animate-spin" />
              )}
            </div>

            <div className="my-2">
              <span className="text-xs font-semibold text-slate-500">Scan to pay: </span>
              <span className="text-lg font-bold text-orange-600">₹{qrPrice.toFixed(2)}</span>
            </div>

            {qrCodeUrl && getUpiIdFromUrl(qrCodeUrl) && (
              <div className="my-1 text-center w-full">
                <span className="text-[9px] text-gray-400 font-bold uppercase tracking-wider block mb-0.5">UPI ID</span>
                <span className="text-xs font-mono font-bold text-slate-700 bg-slate-100 rounded px-2.5 py-0.5 select-all border border-slate-200/50 inline-block max-w-full break-all">
                  {getUpiIdFromUrl(qrCodeUrl)}
                </span>
              </div>
            )}

            <div className="flex gap-3 w-full mt-4">
              <button
                type="button"
                onClick={() => setQrModalOpen(false)}
                className="flex-1 py-2 rounded border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 text-xs font-semibold active:scale-95 transition cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => saveQrImage(qrCodeUrl, qrMachineId, qrPrice)}
                className="flex-1 py-2 rounded bg-amber-500 hover:bg-amber-600 text-white text-xs font-semibold shadow active:scale-95 transition cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                Download
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FOOTER */}
      <footer className="border-t border-gray-200 bg-white mt-8 py-4 px-6">
        <div className="max-w-7xl mx-auto text-xs text-gray-500">
          <p>Vendmonitor &copy; 2026 — Client Console</p>
        </div>
      </footer>
    </div>
  );
}

function loadIcon(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load icon at ${url}`));
    img.src = url;
  });
}

function createLabeledQR(blob: Blob, name: string, amount: number, upiId: string): Promise<HTMLCanvasElement> {
  return new Promise((resolve, reject) => {
    const qrImg = new Image();
    qrImg.onload = async () => {
      try {
        const iconSize = 40;
        const padding = 30;
        const labelHeight = upiId ? 130 : 100;
        const iconRowHeight = iconSize + 10;
        const extraWidth = 60;
        const poweredByHeight = 60;

        // Load icons
        const [googlePay, phonePe, bhimUpi, poweredLogo] = await Promise.all([
          loadIcon("https://th.bing.com/th/id/OIP.BpENyttsMYOj-sUPoCwvRwAAAA?pid=ImgDet&w=178&h=151&c=7&dpr=1.5"),
          loadIcon("https://th.bing.com/th/id/ODLS.b4926143-75cf-44a8-97d2-828ca65cddbe?w=32&h=32&qlt=90&pcl=fffffc&o=6&pid=1.2"),
          loadIcon("https://th.bing.com/th/id/OIP.K5_9BFQvbSG23MZq7QQUGAAAAA?rs=1&pid=ImgDetMain"),
          loadIcon(typeof logo === "string" ? logo : logo.src),
        ]);

        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject("Canvas context not available");

        canvas.width = qrImg.width + padding * 2 + extraWidth;
        canvas.height = qrImg.height + padding * 2 + labelHeight + iconRowHeight + poweredByHeight;

        // White background
        ctx.fillStyle = "#fff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Draw name
        ctx.fillStyle = "#003366"; // Dark blue
        ctx.font = "bold 22px Arial";
        ctx.textAlign = "center";
        ctx.fillText(`Name: ${name}`, canvas.width / 2, padding + 30);

        // Draw amount
        ctx.fillStyle = "#006600"; // Deep green
        ctx.font = "bold 20px Arial";
        ctx.fillText(`Amount: ₹${amount.toFixed(2)}`, canvas.width / 2, padding + 65);

        // Draw UPI ID
        if (upiId) {
          ctx.fillStyle = "#555555"; // Grey
          ctx.font = "16px Arial";
          ctx.fillText(`UPI ID: ${upiId}`, canvas.width / 2, padding + 95);
        }

        // Draw QR Code
        ctx.drawImage(
          qrImg,
          padding + extraWidth / 2,
          padding + labelHeight,
          qrImg.width,
          qrImg.height
        );

        // Draw Payment Icons
        const totalIconWidth = iconSize * 3 + 40; // 20px spacing
        const startXx = (canvas.width - totalIconWidth) / 2;
        const iconY = canvas.height - poweredByHeight - iconSize - 10;

        ctx.drawImage(googlePay, startXx, iconY, iconSize, iconSize);
        ctx.drawImage(phonePe, startXx + iconSize + 20, iconY, iconSize, iconSize);
        ctx.drawImage(bhimUpi, startXx + 2 * (iconSize + 20), iconY, iconSize, iconSize);

        // Draw "Powered by" label and logo in bottom-right
        const logoWidth = 140;
        const logoHeight = 56;
        const rightPadding = 20;
        const bottomPadding = 10;

        const text = "Powered by";
        ctx.font = "16px Arial";
        ctx.fillStyle = "#666";
        ctx.textAlign = "left";
        const textWidth = ctx.measureText(text).width;

        const gap = 12;
        const totalWidth = textWidth + gap + logoWidth;

        // Calculate starting X position to align whole block to right
        const startX = canvas.width - rightPadding - totalWidth;

        // Draw text
        ctx.fillText(text, startX, canvas.height - bottomPadding - logoHeight / 2);

        // Draw logo next to text
        ctx.drawImage(
          poweredLogo,
          startX + textWidth + gap,
          canvas.height - bottomPadding - logoHeight,
          logoWidth,
          logoHeight
        );

        resolve(canvas);
      } catch (error) {
        reject(error);
      }
    };
    qrImg.onerror = () => reject("Failed to load QR image.");
    qrImg.src = URL.createObjectURL(blob);
  });
}
