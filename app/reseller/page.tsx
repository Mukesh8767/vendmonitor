"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Cpu, LogOut, Menu, X, User } from "lucide-react";
import {
  api,
  clearSession,
  formatDateTime,
  getItems,
  getStoredSession,
  NotificationLimitAlert,
} from "../lib/api";

import ReportTab from "./components/ReportTab";
import TransactionsTab from "./components/TransactionsTab";
import RevenueTab from "./components/RevenueTab";
import MachinesTab from "./components/MachinesTab";
import ClientsTab from "./components/ClientsTab";
import ProfileTab from "./components/ProfileTab";
import QrModal from "./components/QrModal";
import UpdateParamsModal from "./components/UpdateParamsModal";
import AssignModal from "./components/AssignModal";

export interface Machine {
  id?: string;
  nameId: string;
  machineName?: string;
  price: number;
  stockCapacity: number;
  availableStock: number;
  location: string;
  maintainerEmail?: string;
  maintainerPhone?: string;
  clientName: string;
  status: "ONLINE" | "OFFLINE";
  statusDateTime: string;
  assigned: boolean;
  machinePhoneNumber?: string;
  qrCodeUrl?: string;
}

export interface Transaction {
  txId: string;
  machineName: string;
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

export interface Client {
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

type TabType =
  | "report"
  | "transactions"
  | "revenue"
  | "machines"
  | "users"
  | "profile"
  | "stockAlerts"
  | "quotaAlerts";

const NAV_ITEMS: { id: TabType; label: string }[] = [
  { id: "report", label: "Machine Report" },
  { id: "transactions", label: "Transactions" },
  { id: "revenue", label: "Revenue" },
  { id: "machines", label: "Machine List" },
  { id: "users", label: "Clients" },
];

export default function ResellerDashboard() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userEmail, setUserEmail] = useState("");
  const [activeTab, setActiveTab] = useState<TabType>("report");
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);

  /* ─── Profile Tab States ─── */
  const [profileEmail, setProfileEmail] = useState("");
  const [profileFirstName, setProfileFirstName] = useState("");
  const [profileLastName, setProfileLastName] = useState("");
  const [profileRole, setProfileRole] = useState("");
  const [profilePhone, setProfilePhone] = useState("");
  const [profileLogo, setProfileLogo] = useState("");
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  /* ─── QR Code Preview States ─── */
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [qrCodeUrl, setQrCodeUrl] = useState("");
  const [qrMachineId, setQrMachineId] = useState("");
  const [qrPrice, setQrPrice] = useState(0);
  const [qrLoadingId, setQrLoadingId] = useState<string | null>(null);

  /* ─── Reseller State Data ─── */
  const [machines, setMachines] = useState<Machine[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [totalClientsCount, setTotalClientsCount] = useState(0);
  const [clientPage, setClientPage] = useState(0);
  const [clientPageSize, setClientPageSize] = useState(10);
  const [notificationAlerts, setNotificationAlerts] = useState<NotificationLimitAlert[]>([]);

  /* ─── Interactivity ─── */
  const [toasts, setToasts] = useState<{ id: string; message: string }[]>([]);
  const addToast = (message: string) => {
    const id = Math.random().toString(36).substring(7);
    setToasts((prev) => [...prev, { id, message }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3000);
  };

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
        setProfileLogo(profile.logo || "");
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
        logo: profileLogo,
      });
      addToast("Profile successfully updated!");
      await fetchProfile();
    } catch (err: any) {
      addToast(err?.message || "Failed to update profile.");
    } finally {
      setIsSavingProfile(false);
    }
  };

  // ReportTab: use cached QR if it already exists, otherwise generate
  const handleDownloadQr = async (machineId: string, price: number) => {
    const machine = machines.find((m) => (m.id ?? m.nameId) === machineId);
    if (machine && machine.qrCodeUrl) {
      setQrCodeUrl(machine.qrCodeUrl);
      setQrMachineId(machine.machineName ?? machine.nameId ?? machineId);
      setQrPrice(price);
      setQrModalOpen(true);
      return;
    }

    setQrLoadingId(machineId);
    try {
      const data = await api.machine.generateQrByMachineId(machineId);
      const url = data?.qrCodeUrl ?? data?.result?.qrCodeUrl ?? data;
      if (url) {
        setQrCodeUrl(url);
        setQrMachineId(machine?.machineName ?? machine?.nameId ?? machineId);
        setQrPrice(price);
        setQrModalOpen(true);
        if (machine) machine.qrCodeUrl = url;
      } else {
        addToast("Failed to retrieve QR code URL.");
      }
    } catch (err: any) {
      addToast(err?.message || "Failed to generate QR code.");
    } finally {
      setQrLoadingId(null);
    }
  };

  // MachinesTab: always regenerate QR even if one already exists
  const handleGenerateQr = async (machineId: string, price: number) => {
    const machine = machines.find((m) => (m.id ?? m.nameId) === machineId);
    setQrLoadingId(machineId);
    try {
      const data = await api.machine.generateQrByMachineId(machineId);
      const url = data?.qrCodeUrl ?? data?.result?.qrCodeUrl ?? data;
      if (url) {
        setQrCodeUrl(url);
        setQrMachineId(machine?.machineName ?? machine?.nameId ?? machineId);
        setQrPrice(price);
        setQrModalOpen(true);
        if (machine) machine.qrCodeUrl = url;
      } else {
        addToast("Failed to generate QR code.");
      }
    } catch (err: any) {
      addToast(err?.message || "Failed to generate QR code. Make sure the machine is assigned to a client.");
    } finally {
      setQrLoadingId(null);
    }
  };

  const refreshData = async () => {
    try {
      const [machinePayload, txPayload, clientPayload, alertPayload] = await Promise.all([
        api.dashboard.machines({ page: 0, size: 200 }),
        api.dashboard.transactions({ page: 0, size: 200 }),
        api.user.list({ page: clientPage, size: clientPageSize, role: "Client" }),
        api.machine.notificationAlerts().catch(() => null),
      ]);

      const mappedMachines = getItems<any>(machinePayload).map((item) => ({
        id: item.id,
        nameId: item.name ?? item.machineId ?? item.id,
        machineName: item.name ?? item.machineId ?? item.id,
        price: Number(item.price ?? 0),
        stockCapacity: Number(item.totalStockCapacity ?? 0),
        availableStock: Number(item.availableStock ?? 0),
        location: item.location ?? "N/A",
        maintainerEmail: item.maintainerEmail ?? "",
        maintainerPhone: item.maintainerNumber ?? "",
        clientName: item.clientName ?? "—",
        status: item.status === "ONLINE" ? "ONLINE" : "OFFLINE",
        statusDateTime: formatDateTime(item.lastHeartBeatTime),
        assigned: Boolean(
          item.clientName &&
          item.clientName !== "—" &&
          item.clientName !== "N/A"
        ),
        machinePhoneNumber: item.machinePhoneNumber ?? "",
        qrCodeUrl: item.qrCodeUrl ?? "",
      })) as Machine[];

      setMachines(mappedMachines);
      setTransactions(
        getItems<any>(txPayload).map((item) => ({
          txId: item.easebuzzTransactionId ?? item.id ?? "",
          machineId: item.name ?? item.machineId ?? "",
          machineName: item.machineName ?? item.machineId ?? "",
          failureReason: item.failureReason ?? "N/A",
          reference: item.reference ?? "",
          amountPaid: Number(item.amountPaid ?? 0),
          paymentMode: item.paymentMode ?? "",
          status:
            item.status === "Refunded"
              ? "Refunded"
              : item.status === "RefundFailed" || item.status === "Failed"
                ? "Failed"
                : "Success",
          remitterName: item.remitterName ?? "",
          remitterPhone: item.remitterPhoneNumber ?? "",
          remitterAccount: item.remitterAccountNumber ?? "",
          createdDate: formatDateTime(item.createdTime ?? item.createdDate),
        }))
      );

      const totalCount = clientPayload?.count ?? clientPayload?.Count ?? getItems<any>(clientPayload).length;
      setTotalClientsCount(totalCount);

      setClients(
        getItems<any>(clientPayload).map((item) => {
          const fullName =
            `${item.firstName ?? ""} ${item.lastName ?? ""}`.trim();
          return {
            id: item.id,
            firstName: item.firstName ?? "",
            lastName: item.lastName ?? "",
            email: item.emailAddress ?? "",
            phone: item.phoneNumber ?? "",
            company: item.businessName ?? "N/A",
            location: item.location ?? "N/A",
            machinesAssigned: mappedMachines.filter(
              (machine) => machine.clientName?.trim() === fullName
            ).length,
            status: "Active",
          };
        })
      );
      setNotificationAlerts(getItems<NotificationLimitAlert>(alertPayload));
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
  const [editStatus, setEditStatus] = useState<"ONLINE" | "OFFLINE">("OFFLINE");

  const openUpdateModal = (m: Machine) => {
    setSelectedMachine(m);
    setEditPrice(m.price);
    setEditCapacity(m.stockCapacity);
    setEditStock(m.availableStock);
    setEditLocation(m.location);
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
  const [editingClientId, setEditingClientId] = useState<string | null>(null);
  const [editingClientData, setEditingClientData] = useState<Client | null>(
    null
  );

  const handleRegisterClient = async (
    firstName: string,
    lastName: string,
    email: string,
    phone: string,
    company: string,
    location: string,
    status: "Active" | "Pending"
  ) => {
    try {
      if (editingClientId) {
        await api.user.update(editingClientId, {
          firstName,
          lastName,
          emailAddress: email,
          phoneNumber: phone,
          businessName: company,
          location,
          role: "Client",
        });
        addToast(`Client ${firstName} updated successfully!`);
        setEditingClientId(null);
        setEditingClientData(null);
      } else {
        await api.user.create({
          emailAddress: email,
          firstName,
          lastName,
          role: "Client",
        });
        addToast(`Client ${firstName} successfully registered!`);
      }
      await refreshData();
    } catch (err: any) {
      addToast(err?.message || "Failed to save client.");
    }
  };

  const startEditClient = (client: Client) => {
    setEditingClientId(client.id);
    setEditingClientData(client);
  };

  const cancelClientEdit = () => {
    setEditingClientId(null);
    setEditingClientData(null);
  };

  const handleDeleteClient = async (clientId: string) => {
    const client = clients.find((c) => c.id === clientId);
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
    }
  }, [isAuthenticated, clientPage, clientPageSize]);

  useEffect(() => {
    if (isAuthenticated) {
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
  const [assignQuantity, setAssignQuantity] = useState(1);
  const [assignPrice, setAssignPrice] = useState(1);
  const [assignStockCapacity, setAssignStockCapacity] = useState(25);
  // New state for selected product during assignment
  const [assignProductId, setAssignProductId] = useState<string>("");
  const [revPeriod, setRevPeriod] = useState<"Daily" | "Weekly" | "Monthly">(
    "Daily"
  );

  const assignedMachines = machines.filter((m) => m.assigned);
  const unassignedMachines = machines.filter((m) => !m.assigned);

  const totalMachinesCount = machines.length;
  const onlineMachinesCount = machines.filter(
    (m) => m.status === "ONLINE"
  ).length;
  const offlineMachinesCount = machines.filter(
    (m) => m.status === "OFFLINE"
  ).length;

  const onlineAssignedMachinesCount = assignedMachines.filter(
    (m) => m.status === "ONLINE"
  ).length;
  const offlineAssignedMachinesCount = assignedMachines.filter(
    (m) => m.status === "OFFLINE"
  ).length;

  const totalVolume = transactions.reduce((sum, t) => sum + t.amountPaid, 0);
  const assignedCount = assignedMachines.length;
  const availableCount = unassignedMachines.length;

  const filteredMachines = machines.filter(
    (m) => resellerFilter === "All Resellers" || m.clientName === resellerFilter
  );
  const filteredReportMachines = assignedMachines.filter(
    (m) => resellerFilter === "All Resellers" || m.clientName === resellerFilter
  );
  const filteredTransactions = transactions.filter((t) => {
    const matchesSearch =
      !txSearch ||
      [t.txId, t.machineId, t.reference, t.remitterName].some((v) =>
        v.toLowerCase().includes(txSearch.toLowerCase())
      );
    const matchesDate =
      (!txStartDate || t.createdDate.includes(txStartDate)) &&
      (!txEndDate || t.createdDate.includes(txEndDate));
    return matchesSearch && matchesDate;
  });

  const handleAssignToClient = async () => {
    if (
      !assignClientId ||
      assignQuantity <= 0 ||
      assignPrice <= 0 ||
      assignStockCapacity <= 0
    ) {
      addToast(
        "Please fill client, quantity, price and capacity before assigning."
      );
      return;
    }
    const clientData = clients.find((c) => c.id === assignClientId);
    if (!clientData) return;

    const assignCount = Math.min(assignQuantity, availableCount);
    if (assignCount === 0) {
      addToast("No available machines to assign.");
      return;
    }

    try {
      // Use selected product ID if provided; otherwise fallback to first available product
      let prodId = assignProductId;
      if (!prodId) {
        const productPayload = await api.product.list();
        const fetchedProducts = getItems<any>(productPayload);
        if (fetchedProducts.length > 0) {
          prodId = fetchedProducts[0].id;
        }
      }
      if (!prodId) {
        throw new Error("Product ID is required for machine assignment.");
      }

      const toAssign = unassignedMachines.slice(0, assignCount);
      const machineIds = toAssign
        .map((m) => m.id)
        .filter((id): id is string => Boolean(id));
      if (machineIds.length !== toAssign.length) {
        throw new Error(
          "One or more selected machines are missing internal IDs for bulk assignment."
        );
      }

      await api.machine.bulkAssign({
        machineIds,
        productId: [prodId],
        clientId: assignClientId,
        price: assignPrice,
        totalStockCapacity: assignStockCapacity,
      });

      addToast(
        `Successfully assigned ${assignCount} machine(s) to ${clientData.firstName} ${clientData.lastName}!`
      );
      setShowAssignModal(false);
      setAssignClientId("");
      setAssignQuantity(1);
      setAssignPrice(1);
      setAssignStockCapacity(25);
      setAssignProductId("");
      await refreshData();
    } catch (err: any) {
      addToast(err?.message || "Failed to assign machines to client.");
    }
  };

  const handleUnassignMachine = async (machineId: string) => {
    const machine = machines.find((m) => m.nameId === machineId);
    if (!machine) return;

    const confirmUnassign = window.confirm(
      `Are you sure you want to unassign Machine ${machineId}? This will remove its current assignment in the database.`
    );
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

  const displayName = profileFirstName || profileLastName
    ? `${profileFirstName} ${profileLastName}`.trim()
    : (userEmail || "Reseller");

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Cpu className="w-8 h-8 text-blue-600 animate-pulse" />
      </div>
    );
  }

  return (
    <div
      className="min-h-screen bg-gray-50"
      style={{
        backgroundImage: "linear-gradient(180deg, #fafafa 0%, #fcf5ed 100%)",
      }}
    >
      {/* Toast Notification Container */}
      <div className="fixed top-20 right-6 z-50 flex flex-col gap-2 max-w-sm w-full">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="rounded border border-emerald-200 text-emerald-800 bg-emerald-50 px-4 py-2.5 shadow text-xs font-bold flex items-center gap-2"
          >
            <span>{t.message}</span>
          </div>
        ))}
      </div>

      {/* ─── STICKY HEADER ─── */}
      <header className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm shrink-0 select-none">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-4 flex-shrink-0">
            {profileLogo ? (
              <div className="w-14 h-14 rounded-xl border border-gray-200 bg-white flex items-center justify-center overflow-hidden flex-shrink-0 shadow-sm">
                <img src={profileLogo} alt="Logo" className="w-full h-full object-contain p-1" />
              </div>
            ) : (
              <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-blue-600 text-white shrink-0 shadow-md">
                <Cpu className="w-7 h-7" />
              </div>
            )}
            <div className="leading-tight">
              <p className="text-lg font-black tracking-tight text-gray-900">VENDMONITOR</p>
              <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">Reseller</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowMobileNav(true)}
            className="inline-flex items-center gap-2 rounded-md border border-gray-200 bg-white px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50 md:hidden cursor-pointer"
          >
            <Menu className="w-4 h-4" />
            Menu
          </button>

          <nav className="hidden md:flex items-center gap-1 flex-1 px-6">
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`px-3 py-2 rounded text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${isActive
                    ? "bg-orange-50 text-orange-700 border border-orange-200 font-semibold"
                    : "text-gray-600 hover:text-gray-900"
                    }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-3 flex-shrink-0">
            <div className="hidden sm:block text-right">
              <p className="text-[10px] font-medium text-gray-400 uppercase tracking-wider">Welcome</p>
              <p className="text-xs font-semibold text-gray-800 truncate max-w-[150px]" title={displayName}>
                {displayName}
              </p>
            </div>

            {/* Profile Dropdown (Right-aligned) */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowProfileDropdown(!showProfileDropdown)}
                className="w-9 h-9 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-gray-200 transition cursor-pointer focus:outline-none shadow-sm"
                title="Account Settings"
              >
                <User className="w-4 h-4" />
              </button>
              {showProfileDropdown && (
                <>
                  <div
                    className="fixed inset-0 z-55"
                    onClick={() => setShowProfileDropdown(false)}
                  />
                  <div className="absolute right-0 mt-2 w-52 bg-white border border-gray-200 rounded-xl shadow-xl py-1.5 z-[60] animate-fade-in">
                    <div className="px-4 py-2.5 border-b border-gray-100 bg-gray-50/50">
                      <p className="text-xs font-bold text-gray-900 truncate">{displayName}</p>
                      <p className="text-[10px] text-gray-500 truncate mt-0.5">{userEmail}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab("profile");
                        setShowProfileDropdown(false);
                      }}
                      className="w-full text-left px-4 py-2 text-xs text-gray-700 hover:bg-gray-50 flex items-center gap-2 cursor-pointer font-medium"
                    >
                      <User className="w-3.5 h-3.5 text-gray-500" />
                      Profile settings
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        handleLogout();
                        setShowProfileDropdown(false);
                      }}
                      className="w-full text-left px-4 py-2 text-xs text-red-600 hover:bg-red-50 flex items-center gap-2 cursor-pointer font-bold border-t border-gray-100 mt-1"
                    >
                      <LogOut className="w-3.5 h-3.5 text-red-500" />
                      Logout
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {showMobileNav && (
        <div className="fixed inset-0 z-50 flex">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setShowMobileNav(false)}
          />
          <aside className="relative z-50 w-72 max-w-full bg-white border-r border-gray-200 shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-200 px-4 py-4">
              <div>
                <p className="text-sm font-semibold text-gray-900">Navigation</p>
                <p className="text-xs text-gray-500">Reseller dashboard</p>
              </div>
              <button
                onClick={() => setShowMobileNav(false)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full text-gray-600 hover:bg-gray-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex flex-col gap-2 p-4">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setShowMobileNav(false);
                  }}
                  className={`w-full text-left rounded-2xl px-4 py-3 text-sm font-medium transition cursor-pointer ${activeTab === item.id
                    ? "bg-blue-600 text-white"
                    : "text-gray-700 bg-gray-50 hover:bg-gray-100"
                    }`}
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
            {NAV_ITEMS.find((n) => n.id === activeTab)?.label}
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Real-time data from your reseller cabinet
          </p>
        </div>
      </div>

      {/* ─── MAIN CONTENT BODY ─── */}
      <main className="max-w-7xl mx-auto px-6 py-6 space-y-4 flex-1">
        {activeTab === "report" && (
          <ReportTab
            machines={assignedMachines}
            onlineMachinesCount={onlineAssignedMachinesCount}
            offlineMachinesCount={offlineAssignedMachinesCount}
            totalVolume={totalVolume}
            resellerFilter={resellerFilter}
            setResellerFilter={setResellerFilter}
            filteredMachines={filteredReportMachines}
            handleDownloadQr={handleDownloadQr}
            qrLoadingId={qrLoadingId}
          />
        )}

        {activeTab === "transactions" && (
          <TransactionsTab
            filteredTransactions={filteredTransactions}
            txSearch={txSearch}
            setTxSearch={setTxSearch}
            txStartDate={txStartDate}
            setTxStartDate={setTxStartDate}
            txEndDate={txEndDate}
            setTxEndDate={setTxEndDate}
          />
        )}

        {activeTab === "revenue" && (
          <RevenueTab
            machines={machines}
            revPeriod={revPeriod}
            setRevPeriod={setRevPeriod}
            totalVolume={totalVolume}
          />
        )}

        {activeTab === "machines" && (
          <MachinesTab
            totalMachinesCount={totalMachinesCount}
            assignedCount={assignedCount}
            availableCount={availableCount}
            onlineMachinesCount={onlineMachinesCount}
            offlineMachinesCount={offlineMachinesCount}
            assignedMachines={assignedMachines}
            unassignedMachines={unassignedMachines}
            openUpdateModal={openUpdateModal}
            handleUnassignMachine={handleUnassignMachine}
            handleDownloadQr={handleGenerateQr}
            qrLoadingId={qrLoadingId}
            setShowAssignModal={setShowAssignModal}
          />
        )}

        {activeTab === "users" && (
          <ClientsTab
            clients={clients}
            totalClientsCount={totalClientsCount}
            clientPage={clientPage}
            setClientPage={setClientPage}
            clientPageSize={clientPageSize}
            setClientPageSize={setClientPageSize}
            handleRegisterClient={handleRegisterClient}
            handleDeleteClient={handleDeleteClient}
            editingClientId={editingClientId}
            cancelClientEdit={cancelClientEdit}
            initialClientData={editingClientData}
          />
        )}

        {activeTab === "profile" && (
          <ProfileTab
            profileEmail={profileEmail}
            profileFirstName={profileFirstName}
            setProfileFirstName={setProfileFirstName}
            profileLastName={profileLastName}
            setProfileLastName={setProfileLastName}
            profileRole={profileRole}
            profilePhone={profilePhone}
            setProfilePhone={setProfilePhone}
            profileLogo={profileLogo}
            setProfileLogo={setProfileLogo}
            isSavingProfile={isSavingProfile}
            handleUpdateProfile={handleUpdateProfile}
          />
        )}
      </main>

      {/* ─── ASSIGN TO CLIENT MODAL ─── */}
      <AssignModal
        showAssignModal={showAssignModal}
        setShowAssignModal={setShowAssignModal}
        assignClientId={assignClientId}
        setAssignClientId={setAssignClientId}
        assignQuantity={assignQuantity}
        setAssignQuantity={setAssignQuantity}
        assignPrice={assignPrice}
        setAssignPrice={setAssignPrice}
        assignStockCapacity={assignStockCapacity}
        setAssignStockCapacity={setAssignStockCapacity}
        assignProductId={assignProductId}
        setAssignProductId={setAssignProductId}
        clients={clients}
        availableCount={availableCount}
        handleAssignToClient={handleAssignToClient}
      />

      {/* ─── UPDATE PARAMETERS MODAL ─── */}
      <UpdateParamsModal
        selectedMachine={selectedMachine}
        setSelectedMachine={setSelectedMachine}
        editPrice={editPrice}
        setEditPrice={setEditPrice}
        editCapacity={editCapacity}
        setEditCapacity={setEditCapacity}
        editStock={editStock}
        setEditStock={setEditStock}
        editLocation={editLocation}
        setEditLocation={setEditLocation}
        editStatus={editStatus}
        setEditStatus={setEditStatus}
        handleUpdateSave={handleUpdateSave}
      />

      {/* ─── QR CODE PREVIEW MODAL ─── */}
      <QrModal
        qrModalOpen={qrModalOpen}
        setQrModalOpen={setQrModalOpen}
        qrMachineId={qrMachineId}
        qrCodeUrl={qrCodeUrl}
        qrPrice={qrPrice}
      />

      {/* FOOTER */}
      <footer className="border-t border-gray-200 bg-white mt-8 py-4 px-6">
        <div className="max-w-7xl mx-auto text-xs text-gray-500">
          <p>Vendmonitor &copy; 2026 — Reseller Console</p>
        </div>
      </footer>
    </div>
  );
}
