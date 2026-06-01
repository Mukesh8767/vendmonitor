"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Cpu, LogOut, Search, Calendar, Filter, Receipt, RefreshCw, RotateCw, Monitor, Coins, Mail, Phone, MapPin, CheckCircle, X, Menu, Download
} from "lucide-react";
import { api, clearSession, formatDateTime, getItems, getStoredSession } from "../lib/api";
import logo from "../../public/vendormonitor.png";

/* ─── Interfaces ─── */
interface Machine {
  id?: string;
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

type TabType = "report" | "transactions" | "revenue" | "machines" | "users" | "profile";

/* ─── Nav Items ─── */
const NAV_ITEMS: { id: TabType; label: string }[] = [
  { id: "report", label: "Machine Report" },
  { id: "transactions", label: "Transactions" },
  { id: "revenue", label: "Revenue" },
  { id: "machines", label: "Machine List" },
  { id: "users", label: "Clients" },
  { id: "profile", label: "Profile" },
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

  /* ─── Reseller State Data ─── */
  const [machines, setMachines] = useState<Machine[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [clients, setClients] = useState<Client[]>([]);

  /* ─── Interactivity ─── */
  const [toasts, setToasts] = useState<{ id: string; message: string }[]>([]);
  const addToast = (message: string) => {
    const id = Math.random().toString(36).substring(7);
    setToasts(prev => [...prev, { id, message }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3000);
  };

  const refreshData = async () => {
    try {
      const [machinePayload, txPayload, clientPayload] = await Promise.all([
        api.dashboard.machines({ page: 0, size: 200 }),
        api.dashboard.transactions({ page: 0, size: 200 }),
        api.user.list({ page: 0, size: 200, role: "Client" }),
      ]);

      const mappedMachines = getItems<any>(machinePayload).map(item => ({
        id: item.id,
        nameId: item.name ?? item.machineId ?? item.id,
        price: Number(item.price ?? 0),
        stockCapacity: Number(item.totalStockCapacity ?? 0),
        availableStock: Number(item.availableStock ?? 0),
        location: item.location ?? "N/A",
        clientName: item.clientName ?? "—",
        status: item.status === "ONLINE" ? "ONLINE" : "OFFLINE",
        statusDateTime: formatDateTime(item.lastHeartBeatTime),
        assigned: Boolean(item.clientName && item.clientName !== "—" && item.clientName !== "N/A"),
      })) as Machine[];

      setMachines(mappedMachines);
      setTransactions(getItems<any>(txPayload).map(item => ({
        txId: item.easebuzzTransactionId ?? item.id ?? "",
        machineId: item.machineId ?? "",
        failureReason: item.failureReason ?? "N/A",
        reference: item.reference ?? "",
        amountPaid: Number(item.amountPaid ?? 0),
        paymentMode: item.paymentMode ?? "",
        status: item.status === "Refunded" ? "Refunded" : item.status === "RefundFailed" || item.status === "Failed" ? "Failed" : "Success",
        remitterName: item.remitterName ?? "",
        remitterPhone: item.remitterPhoneNumber ?? "",
        remitterAccount: item.remitterAccountNumber ?? "",
        createdDate: formatDateTime(item.createdTime ?? item.createdDate),
      })));

      setClients(getItems<any>(clientPayload).map(item => {
        const fullName = `${item.firstName ?? ""} ${item.lastName ?? ""}`.trim();
        return {
          id: item.id,
          firstName: item.firstName ?? "",
          lastName: item.lastName ?? "",
          email: item.emailAddress ?? "",
          phone: item.phoneNumber ?? "",
          company: item.businessName ?? "N/A",
          location: item.location ?? "N/A",
          machinesAssigned: mappedMachines.filter(machine => machine.clientName?.trim() === fullName).length,
          status: "Active",
        };
      }));
    } catch (err: any) {
      addToast(err?.message || "Unable to load API data.");
    }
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

  const handleUpdateSave = async () => {
    if (!selectedMachine) return;
    try {
      await api.machine.update(selectedMachine.id ?? selectedMachine.nameId, {
        location: editLocation,
        price: editPrice,
        totalStockCapacity: editCapacity,
      });

      await api.machine.updateStatus({
        machineId: selectedMachine.id ?? selectedMachine.nameId,
        qrDispensed: 0,
        coinDispensed: 0,
        availableQuantity: editStock,
      });

      addToast(`Machine ${selectedMachine.nameId} parameters successfully updated!`);
      setSelectedMachine(null);
      await refreshData();
    } catch (err: any) {
      addToast(err?.message || "Failed to update machine parameters.");
    }
  };

  /* ─── Client registration ─── */
  const [newFirstName, setNewFirstName] = useState("");
  const [newLastName, setNewLastName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newCompany, setNewCompany] = useState("");
  const [newLocation, setNewLocation] = useState("");
  const [newStatus, setNewStatus] = useState<"Active" | "Pending">("Pending");
  const [editingClientId, setEditingClientId] = useState<string | null>(null);

  const handleRegisterClient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFirstName.trim() || !newEmail.trim()) return;

    try {
      if (editingClientId) {
        addToast("Editing client profiles is restricted to Administrators in this version.");
        setEditingClientId(null);
      } else {
        await api.user.create({
          emailAddress: newEmail.trim(),
          firstName: newFirstName.trim(),
          lastName: newLastName.trim(),
          role: "Client",
        });

        addToast(`Client ${newFirstName.trim()} successfully registered!`);
      }

      setNewFirstName("");
      setNewLastName("");
      setNewEmail("");
      setNewPhone("");
      setNewCompany("");
      setNewLocation("");
      setNewStatus("Pending");
      await refreshData();
    } catch (err: any) {
      addToast(err?.message || "Failed to register client.");
    }
  };

  const startEditClient = (client: Client) => {
    setEditingClientId(client.id);
    setNewFirstName(client.firstName);
    setNewLastName(client.lastName);
    setNewEmail(client.email);
    setNewPhone(client.phone);
    setNewCompany(client.company === "—" ? "" : client.company);
    setNewLocation(client.location === "—" ? "" : client.location);
    setNewStatus(client.status);
  };

  const cancelClientEdit = () => {
    setEditingClientId(null);
    setNewFirstName("");
    setNewLastName("");
    setNewEmail("");
    setNewPhone("");
    setNewCompany("");
    setNewLocation("");
    setNewStatus("Pending");
  };

  const handleDeleteClient = async (clientId: string) => {
    const client = clients.find(c => c.id === clientId);
    if (!client) return;

    try {
      await api.user.remove(clientId);
      if (editingClientId === clientId) cancelClientEdit();
      addToast(`Client ${client.firstName} deleted successfully!`);
      await refreshData();
    } catch (err: any) {
      addToast(err?.message || "Failed to delete client.");
    }
  };

  /* ─── Auth Guard Check ─── */
  useEffect(() => {
    const { role, email, token } = getStoredSession();
    if (!token || role !== "reseller") {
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
  const [showMobileNav, setShowMobileNav] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [assignClientId, setAssignClientId] = useState("");
  const [assignMachinePrefix, setAssignMachinePrefix] = useState("");
  const [assignQuantity, setAssignQuantity] = useState(1);
  const [assignPrice, setAssignPrice] = useState(1);
  const [assignStockCapacity, setAssignStockCapacity] = useState(25);
  const [revPeriod, setRevPeriod] = useState<"Daily" | "Weekly" | "Monthly">("Daily");

  const assignedMachines = machines.filter(m => m.assigned);
  const unassignedMachines = machines.filter(m => !m.assigned);

  const totalMachinesCount = machines.length;
  const onlineMachinesCount = machines.filter(m => m.status === "ONLINE").length;
  const offlineMachinesCount = machines.filter(m => m.status === "OFFLINE").length;
  const totalVolume = transactions.reduce((sum, t) => sum + t.amountPaid, 0);
  const assignedCount = assignedMachines.length;
  const availableCount = unassignedMachines.length;

  const filteredMachines = machines.filter(m => resellerFilter === "All Resellers" || m.clientName === resellerFilter);
  const filteredTransactions = transactions.filter(t => {
    const matchesSearch = !txSearch || [t.txId, t.machineId, t.reference, t.remitterName].some(v => v.toLowerCase().includes(txSearch.toLowerCase()));
    const matchesDate = (!txStartDate || t.createdDate.includes(txStartDate)) && (!txEndDate || t.createdDate.includes(txEndDate));
    return matchesSearch && matchesDate;
  });

  const handleAssignToClient = async () => {
    if (!assignClientId || assignQuantity <= 0 || assignPrice <= 0 || assignStockCapacity <= 0) {
      addToast("Please fill client, quantity, price and capacity before assigning.");
      return;
    }
    const clientData = clients.find(c => c.id === assignClientId);
    if (!clientData) return;

    const assignCount = Math.min(assignQuantity, availableCount);
    if (assignCount === 0) {
      addToast("No available machines to assign.");
      return;
    }

    try {
      const productPayload = await api.product.list();
      const fetchedProducts = getItems<any>(productPayload);
      let prodId = "";
      
      if (fetchedProducts.length === 0) {
        const defaultProd = await api.product.create({
          name: "Napkin",
          description: "Default napkin product",
        });
        prodId = defaultProd.id ?? defaultProd.result?.id ?? defaultProd.value?.id;
      } else {
        prodId = fetchedProducts[0].id;
      }

      if (!prodId) {
        throw new Error("Could not retrieve or create a product ID for machine assignment.");
      }

      const toAssign = unassignedMachines.slice(0, assignCount);
      await Promise.all(
        toAssign.map(async (m) => {
          const machineIdentifier = m.id ?? m.nameId;
          await api.machine.assign(machineIdentifier, {
            productId: [prodId],
            clientId: assignClientId,
            machineId: machineIdentifier,
            price: assignPrice,
            totalStockCapacity: assignStockCapacity,
          });
        })
      );

      addToast(`Successfully assigned ${assignCount} machine(s) to ${clientData.firstName} ${clientData.lastName}!`);
      setShowAssignModal(false);
      setAssignClientId("");
      setAssignMachinePrefix("");
      setAssignQuantity(1);
      setAssignPrice(1);
      setAssignStockCapacity(25);
      await refreshData();
    } catch (err: any) {
      addToast(err?.message || "Failed to assign machines to client.");
    }
  };

  const handleUnassignMachine = async (machineId: string) => {
    const machine = machines.find(m => m.nameId === machineId);
    if (!machine) return;

    const confirmUnassign = window.confirm(`Are you sure you want to unassign Machine ${machineId}? This will remove its current assignment in the database.`);
    if (!confirmUnassign) return;

    try {
      const actualId = machine.id ?? machine.nameId;
      await api.machine.remove(actualId);
      await api.machine.create({ quantity: 1 });

      addToast(`Machine ${machineId} successfully unassigned!`);
      await refreshData();
    } catch (err: any) {
      addToast(err?.message || "Failed to unassign machine.");
    }
  };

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
              <p className="text-[10px] text-gray-500">Reseller</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowMobileNav(true)}
            className="inline-flex items-center gap-2 rounded-md border border-gray-200 bg-white px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50 md:hidden"
          >
            <Menu className="w-4 h-4" />
            Menu
          </button>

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

      {showMobileNav && (
        <div className="fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowMobileNav(false)} />
          <aside className="relative z-50 w-72 max-w-full bg-white border-r border-gray-200 shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-200 px-4 py-4">
              <div>
                <p className="text-sm font-semibold text-gray-900">Navigation</p>
                <p className="text-xs text-gray-500">Reseller dashboard</p>
              </div>
              <button onClick={() => setShowMobileNav(false)} className="inline-flex h-9 w-9 items-center justify-center rounded-full text-gray-600 hover:bg-gray-100">
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex flex-col gap-2 p-4">
              {NAV_ITEMS.map(item => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => { setActiveTab(item.id); setShowMobileNav(false); }}
                  className={`w-full text-left rounded-2xl px-4 py-3 text-sm font-medium transition ${activeTab === item.id ? "bg-blue-600 text-white" : "text-gray-700 bg-gray-50 hover:bg-gray-100"}`}
                >
                  {item.label}
                </button>
              ))}
            </nav>
          </aside>
        </div>
      )}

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
                      <th className="px-4 py-3 text-center">QR</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {filteredMachines.map((m, idx) => (
                      <tr key={m.id ?? `${m.nameId}-${idx}`} className="hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-2.5 text-xs text-gray-500 whitespace-nowrap">{m.statusDateTime}</td>
                        <td className="px-4 py-2.5 font-semibold text-blue-600 whitespace-nowrap">{m.nameId}</td>
                        <td className="px-4 py-2.5 font-semibold text-orange-600 whitespace-nowrap">₹{m.price.toFixed(2)}</td>
                        <td className="px-4 py-2.5 text-center font-medium text-gray-700">{m.stockCapacity}</td>
                        <td className="px-4 py-2.5 text-center font-semibold text-gray-900">{m.availableStock}</td>
                        <td className="px-4 py-2.5 text-center whitespace-nowrap">
                          <StatusBadge status={m.status} />
                        </td>
                        <td className="px-4 py-2.5 text-xs text-gray-600 whitespace-nowrap">{m.clientName}</td>
                        <td className="px-4 py-2.5 text-xs font-semibold text-gray-600 whitespace-nowrap flex items-center gap-1 mt-1.5"><MapPin className="w-3.5 h-3.5 text-orange-500" />{m.location}</td>
                        <td className="px-4 py-2.5 text-center whitespace-nowrap">
                          {profileKey && profileSalt ? (
                            <button
                              onClick={() => handleDownloadQr(m.id ?? m.nameId, m.price)}
                              disabled={qrLoadingId === (m.id ?? m.nameId)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 bg-amber-500 hover:bg-amber-600 text-white rounded text-[11px] font-semibold shadow active:scale-95 transition disabled:opacity-50 cursor-pointer"
                            >
                              {qrLoadingId === (m.id ?? m.nameId) ? (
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
                {machines.map((m, idx) => (
                  <div key={m.id ?? `${m.nameId}-${idx}`} className="space-y-1.5">
                    <div className="flex justify-between text-xs font-semibold text-gray-600">
                      <span>{m.nameId} ({m.location})</span>
                      <span className="text-gray-900 font-bold">₹{m.price.toFixed(2)}</span>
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
                <p className="text-4xl font-black text-[#cb8d55]">₹{totalVolume.toFixed(2)}</p>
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
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-6">
              <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
                <p className="text-xs font-semibold text-gray-500 uppercase">Total Machines</p>
                <p className="text-2xl font-bold text-gray-900 mt-2">{totalMachinesCount}</p>
                <p className="text-xs text-gray-600 mt-1">All inventory</p>
              </div>
              <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
                <p className="text-xs font-semibold text-gray-500 uppercase">Assigned</p>
                <p className="text-2xl font-bold text-emerald-600 mt-2">{assignedCount}</p>
                <p className="text-xs text-gray-600 mt-1">To clients</p>
              </div>
              <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
                <p className="text-xs font-semibold text-gray-500 uppercase">Available</p>
                <p className="text-2xl font-bold text-orange-600 mt-2">{availableCount}</p>
                <p className="text-xs text-gray-600 mt-1">To assign</p>
              </div>
              <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
                <p className="text-xs font-semibold text-gray-500 uppercase">Online</p>
                <p className="text-2xl font-bold text-blue-600 mt-2">{onlineMachinesCount}</p>
                <p className="text-xs text-gray-600 mt-1">Active now</p>
              </div>
            </div>

            {assignedCount > 0 && (
              <div className="mb-6 bg-white rounded-lg border border-gray-200 overflow-hidden shadow-sm">
                <div className="px-4 py-3 bg-emerald-50 border-b border-emerald-200">
                  <h3 className="text-sm font-semibold text-emerald-900">Assigned Machines ({assignedCount})</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50 border-b border-gray-200">
                      <tr className="text-[11px] font-semibold text-gray-700 uppercase tracking-wide">
                        <th className="px-4 py-3 text-left">Machine ID</th>
                        <th className="px-4 py-3 text-left">Price</th>
                        <th className="px-4 py-3 text-center">Capacity</th>
                        <th className="px-4 py-3 text-left">Location</th>
                        <th className="px-4 py-3 text-left">Client</th>
                        <th className="px-4 py-3 text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {assignedMachines.map((m, idx) => (
                        <tr key={m.id ?? `${m.nameId}-${idx}`} className="hover:bg-gray-50">
                          <td className="px-4 py-3 font-semibold text-blue-600">{m.nameId}</td>
                          <td className="px-4 py-3 font-semibold text-orange-600">₹{m.price.toFixed(2)}</td>
                          <td className="px-4 py-3 text-center font-medium text-gray-700">{m.stockCapacity}</td>
                          <td className="px-4 py-3 text-sm text-gray-600">{m.location}</td>
                          <td className="px-4 py-3 text-sm font-medium text-gray-900">{m.clientName}</td>
                          <td className="px-4 py-3 text-center flex items-center justify-center gap-2">
                            <button onClick={() => openUpdateModal(m)} className="px-2 py-1 bg-blue-100 hover:bg-blue-200 text-blue-600 font-semibold rounded text-xs transition cursor-pointer">Edit</button>
                            <button onClick={() => handleUnassignMachine(m.nameId)} className="px-2 py-1 bg-red-100 hover:bg-red-200 text-red-600 font-semibold rounded text-xs transition cursor-pointer">Unassign</button>
                            {profileKey && profileSalt && (
                              <button
                                onClick={() => handleDownloadQr(m.id ?? m.nameId, m.price)}
                                disabled={qrLoadingId === (m.id ?? m.nameId)}
                                className="px-2 py-1 bg-amber-500 hover:bg-amber-600 text-white font-semibold rounded text-xs transition cursor-pointer flex items-center justify-center gap-1 disabled:opacity-50"
                              >
                                {qrLoadingId === (m.id ?? m.nameId) ? (
                                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                ) : (
                                  <>
                                    <Download className="w-3.5 h-3.5" />
                                    <span>QR</span>
                                  </>
                                )}
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {availableCount > 0 && (
              <div className="mb-4 rounded-lg border border-gray-200 bg-white p-3 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-orange-500">Available machines</p>
                  <p className="text-sm font-bold text-gray-900">{availableCount} ready to assign</p>
                </div>
                <button onClick={() => setShowAssignModal(true)} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded text-xs font-semibold transition cursor-pointer">Assign Machines</button>
              </div>
            )}

            {availableCount === 0 && assignedCount === 0 && (
              <div className="bg-gray-50 rounded-lg border border-dashed border-gray-300 p-8 text-center">
                <p className="text-gray-500 font-medium">No machines in inventory</p>
                <p className="text-xs text-gray-400 mt-1">Register machines to get started</p>
              </div>
            )}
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
                <div>
                  <label className="text-[10px] uppercase font-black tracking-widest text-gray-400 mb-1.5 block">Status</label>
                  <select value={newStatus} onChange={e => setNewStatus(e.target.value as any)} className={inputStyles + " w-full cursor-pointer"}>
                    <option value="Active">Active</option>
                    <option value="Pending">Pending</option>
                  </select>
                </div>
                <div className="flex gap-3 flex-col sm:flex-row">
                  {editingClientId && (
                    <button type="button" onClick={cancelClientEdit} className="w-full sm:w-auto px-4 py-2 border border-gray-300 rounded text-gray-700 text-xs font-semibold hover:bg-gray-50 transition">
                      Cancel Edit
                    </button>
                  )}
                  <button type="submit" className="w-full sm:w-auto py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded text-xs transition shadow active:scale-95">
                    {editingClientId ? "Save Changes" : "Register Client"}
                  </button>
                </div>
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
                    <div className="flex items-center gap-3">
                      <button onClick={() => startEditClient(c)} className="px-3 py-1 bg-blue-100 hover:bg-blue-200 text-blue-700 font-semibold rounded text-xs transition cursor-pointer">Edit</button>
                      <button onClick={() => handleDeleteClient(c.id)} className="px-3 py-1 bg-red-100 hover:bg-red-200 text-red-700 font-semibold rounded text-xs transition cursor-pointer">Delete</button>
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

      {/* ─── ASSIGN TO CLIENT MODAL ─── */}
      {showAssignModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-lg max-w-md w-full border border-gray-200 shadow-lg p-6">
            <div className="mb-4">
              <h3 className="text-base font-bold text-gray-900">Assign Machines to Client</h3>
              <p className="text-xs text-gray-500 mt-1">Select a client and quantity to assign available machines.</p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-gray-700 uppercase block mb-2">Select Client</label>
                <select value={assignClientId} onChange={e => setAssignClientId(e.target.value)} className={selectStyles + " w-full"}>
                  <option value="">Choose a client...</option>
                  {clients.map(c => (
                    <option key={c.id} value={c.id}>{c.firstName} {c.lastName} — {c.company}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-700 uppercase block mb-2">Total Quantity</label>
                <input type="number" min={1} max={availableCount} value={assignQuantity} onChange={e => setAssignQuantity(Math.max(1, Math.min(availableCount, parseInt(e.target.value) || 1)))} className={inputStyles + " w-full"} />
                <p className="text-[10px] text-gray-500 mt-1">{availableCount} machine(s) available to assign</p>
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-700 uppercase block mb-2">Price per Machine</label>
                <input type="number" min={0.1} step={0.1} value={assignPrice} onChange={e => setAssignPrice(Math.max(0.1, parseFloat(e.target.value) || 0.1))} className={inputStyles + " w-full"} />
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-700 uppercase block mb-2">Stock Capacity</label>
                <input type="number" min={1} value={assignStockCapacity} onChange={e => setAssignStockCapacity(Math.max(1, parseInt(e.target.value) || 1))} className={inputStyles + " w-full"} />
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-700 uppercase block mb-2">Machine ID Prefix</label>
                <input type="text" value={assignMachinePrefix} onChange={e => setAssignMachinePrefix(e.target.value)} placeholder="e.g. NAPK" className={inputStyles + " w-full"} />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button type="button" onClick={() => setShowAssignModal(false)} className="flex-1 py-2 rounded border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 text-xs font-semibold transition cursor-pointer">Cancel</button>
              <button type="button" onClick={handleAssignToClient} className="flex-1 py-2 rounded bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition cursor-pointer">Assign Now</button>
            </div>
          </div>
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
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1.5">Price (₹)</label>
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
                  className="w-full bg-blue-50 border-2 border-blue-100 rounded-xl py-3 px-4 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-orange-400 focus:ring-4 focus:ring-orange-200 transition-all font-semibold"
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
                  className="w-full bg-blue-50 border-2 border-blue-100 rounded-xl py-3 px-4 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-orange-400 focus:ring-4 focus:ring-orange-200 transition-all font-semibold"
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
                  className="w-full bg-blue-50 border-2 border-blue-100 rounded-xl py-3 px-4 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-orange-400 focus:ring-4 focus:ring-orange-200 transition-all font-semibold"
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
          <p>Vendmonitor &copy; 2026 — Reseller Console</p>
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
