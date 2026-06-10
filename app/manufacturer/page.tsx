"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Cpu, LogOut, Menu, X, RefreshCw, User } from "lucide-react";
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
import ProductsTab from "./components/ProductsTab";
import KycTab from "./components/KycTab";
import MachinesTab from "./components/MachinesTab";
import ProfileTab from "./components/ProfileTab";
import QrModal from "./components/QrModal";
import InviteClientTab from "./components/InviteClientTab";


export interface Machine {
  id?: string;
  statusDateTime: string;
  nameId: string;
  machineName?: string;
  price: number;
  totalCapacity: number;
  availableStock: number;
  location: string;
  maintainerEmail?: string;
  maintainerPhone?: string;
  status: "ONLINE" | "OFFLINE";
  resellerName: string;
  clientName: string;
  product?: string;
  machinePhoneNumber?: string;
  qrCodeUrl?: string;
}

export interface Transaction {
  txId: string;
  machineName: string;
  machineId: string;
  reference: string;
  amount: number;
  paymentMode: string;
  status: "RefundFailed" | "Refunded" | "Completed" | "Failed";
  remitterName: string;
  remitterPhone: string;
  remitterAccount: string;
  createdDate: string;
}

export interface Product {
  id?: string;
  name: string;
  description: string;
}

export interface KYCUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  kycProfileStatus: string;
}

export interface RevenueRecord {
  startDate: string;
  endDate: string;
  period: string;
  revenue: number;
}

type TabType =
  | "report"
  | "transactions"
  | "revenue"
  | "products"
  | "kyc"
  | "machines"
  | "profile"
  | "stockAlerts"
  | "quotaAlerts"
  | "inviteClient";

const NAV_ITEMS: { id: TabType; label: string }[] = [
  { id: "report", label: "Machine Report" },
  { id: "transactions", label: "Transactions" },
  { id: "revenue", label: "Revenue" },
  { id: "products", label: "Products" },
  { id: "kyc", label: "Resellers" },
  { id: "machines", label: "Inventory" },
  { id: "inviteClient", label: "Clients" },
];

export default function ManufacturerConsole() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userEmail, setUserEmail] = useState("");
  const [activeTab, setActiveTab] = useState<TabType>("report");
  const [showMobileNav, setShowMobileNav] = useState(false);
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [loading, setLoading] = useState(true);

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

  /* ─── Data State ─── */
  const [machines, setMachines] = useState<Machine[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [kycUsers, setKycUsers] = useState<KYCUser[]>([]);
  const [revenueRecords, setRevenueRecords] = useState<RevenueRecord[]>([]);
  const [notificationAlerts, setNotificationAlerts] = useState<NotificationLimitAlert[]>([]);

  /* User Selection state for Machine registration */
  const [usersDropdownList, setUsersDropdownList] = useState<
    { id: string; name: string; role: string }[]
  >([]);

  /* Toast */
  const [toasts, setToasts] = useState<{ id: string; message: string }[]>([]);
  const addToast = useCallback((message: string) => {
    const id = Math.random().toString(36).substring(7);
    setToasts((prev) => [...prev, { id, message }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 4000);
  }, []);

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
        if (machine) {
          machine.qrCodeUrl = url;
        }
      } else {
        addToast("Failed to retrieve QR code URL.");
      }
    } catch (err: any) {
      addToast(
        err?.message ||
        "Failed to generate QR code. Make sure the machine is assigned to a client."
      );
    } finally {
      setQrLoadingId(null);
    }
  };

  // Report tab: only show the already-stored QR code — no generation
  const handleViewReportQr = (machineId: string, price: number) => {
    const machine = machines.find((m) => (m.id ?? m.nameId) === machineId);
    const url = machine?.qrCodeUrl ?? "";
    if (!url) {
      addToast("No QR code found for this machine. Generate one from the Inventory tab.");
      return;
    }
    setQrCodeUrl(url);
    setQrMachineId(machine?.machineName ?? machine?.nameId ?? machineId);
    setQrPrice(price);
    setQrModalOpen(true);
  };

  /* Auth guard */
  useEffect(() => {
    const { role, email, token } = getStoredSession();
    if (!token || role !== "manufacturer") {
      router.push("/");
    } else {
      setIsAuthenticated(true);
      setUserEmail(email || "");
    }
  }, [router]);

  const handleLogout = () => {
    clearSession();
    router.push("/");
  };

  /* ─── Fetch All Data ─── */
  const fetchDropdownUsers = useCallback(async () => {
    try {
      const resellersData = getItems<{ id: string; name: string }>(
        await api.user.idNames({ role: "Reseller" }).catch(() => null)
      );

      const meProfile = await api.account.me().catch(() => null);
      const manufacturerUserId = meProfile?.response?.id ?? meProfile?.id ?? "";

      let manufacturerClients: { id: string; name: string }[] = [];
      if (manufacturerUserId) {
        manufacturerClients = getItems<{ id: string; name: string }>(
          await api.user
            .idNames({ role: "Client", userId: manufacturerUserId })
            .catch(() => null)
        );
      }

      let resellerClients: { id: string; name: string }[] = [];
      if (resellersData.length > 0) {
        const resellerClientsPayloads = await Promise.all(
          resellersData.map((r) =>
            api.user.idNames({ role: "Client", userId: r.id }).catch(() => null)
          )
        );
        resellerClients = resellerClientsPayloads.flatMap((p) =>
          getItems<{ id: string; name: string }>(p)
        );
      }

      const combinedUsers: { id: string; name: string; role: string }[] = [];
      resellersData.forEach((r) => {
        if (r.id)
          combinedUsers.push({
            id: r.id,
            name: `${r.name} (Reseller)`,
            role: "Reseller",
          });
      });
      manufacturerClients.forEach((c) => {
        if (c.id)
          combinedUsers.push({
            id: c.id,
            name: `${c.name} (Client)`,
            role: "Client",
          });
      });
      resellerClients.forEach((c) => {
        if (c.id)
          combinedUsers.push({
            id: c.id,
            name: `${c.name} (Client)`,
            role: "Client",
          });
      });

      // Deduplicate
      const uniqueUsersMap = new Map<
        string,
        { id: string; name: string; role: string }
      >();
      combinedUsers.forEach((u) => uniqueUsersMap.set(u.id, u));
      setUsersDropdownList(Array.from(uniqueUsersMap.values()));
    } catch (userErr) {
      console.error("Failed to load user dropdown list:", userErr);
    }
  }, []);

  const refreshData = useCallback(async () => {
    setLoading(true);
    try {
      const [machinePayload, txPayload, productPayload, revenuePayload, alertPayload] =
        await Promise.all([
          api.dashboard.machines({ page: 0, size: 500 }),
          api.dashboard.transactions({ page: 0, size: 500 }),
          api.product.list(),
          api.dashboard.revenue().catch(() => null),
          api.machine.notificationAlerts().catch(() => null),
        ]);

      setMachines(
        getItems<any>(machinePayload).map((item) => ({
          id: item.id,
          statusDateTime: formatDateTime(item.lastHeartBeatTime),
          nameId: item.name ?? item.machineId ?? item.id ?? "—",
          machineName: item.name ?? item.machineId ?? item.id ?? "—",

          price: Number(item.price ?? 0),
          totalCapacity: Number(item.totalStockCapacity ?? 0),
          availableStock: Number(item.availableStock ?? 0),
          location: item.location ?? "N/A",
          maintainerEmail: item.maintainerEmail ?? "",
          maintainerPhone: item.maintainerNumber ?? "",
          status: item.status === "ONLINE" ? "ONLINE" : "OFFLINE",
          resellerName: item.resellerName ?? "N/A",
          clientName: item.clientName ?? "N/A",
          product: item.productName ?? item.product ?? "",
          machinePhoneNumber: item.machinePhoneNumber ?? "",
          qrCodeUrl: item.qrCodeUrl ?? "",
        }))
      );

      /* Transactions */
      setTransactions(
        getItems<any>(txPayload).map((item) => ({
          txId: item.easebuzzTransactionId ?? item.id ?? "",
          machineId: item.name ?? item.machineId ?? "",
          machineName: item.machineName ?? item.machineId ?? item.id ?? "—",
          reference: item.reference ?? "",
          amount: Number(item.amountPaid ?? item.amount ?? 0),
          paymentMode: item.paymentMode ?? "",
          status: item.status ?? "Failed",
          remitterName: item.remitterName ?? "",
          remitterPhone: item.remitterPhoneNumber ?? "",
          remitterAccount: item.remitterAccountNumber ?? "",
          createdDate: formatDateTime(item.createdTime ?? item.createdDate),
        }))
      );

      /* Products */
      setProducts(
        getItems<any>(productPayload).map((item) => ({
          id: item.id,
          name: item.name ?? "",
          description: item.description ?? "",
        }))
      );

      /* Revenue */
      if (revenuePayload) {
        const records = getItems<any>(revenuePayload);
        setRevenueRecords(
          records.map((r) => ({
            startDate: r.startDate ?? r.fromDate ?? "",
            endDate: r.endDate ?? r.toDate ?? "",
            period: r.period ?? r.type ?? "Daily",
            revenue: Number(r.revenue ?? r.totalRevenue ?? r.amount ?? 0),
          }))
        );
      }

      setNotificationAlerts(getItems<NotificationLimitAlert>(alertPayload));
    } catch (err: any) {
      addToast(err?.message ?? "Failed to load data from server.");
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchKycStatus = useCallback(async () => {
    setLoading(true);
    try {
      const payload = await api.user.kycStatus().catch(() => null);
      if (!payload) {
        setKycUsers([]);
        return;
      }

      const items = getItems<any>(payload);
      setKycUsers(
        items.map((item) => ({
          id: item.id ?? "",
          firstName: item.firstName ?? "",
          lastName: item.lastName ?? "",
          email: item.emailAddress ?? item.email ?? "",
          role: item.role ?? "",
          kycProfileStatus:
            item.kycProfileStatus ??
            item.KycProfileStatus ??
            item.status ??
            "Unknown",
        }))
      );
    } catch (err: any) {
      addToast(err?.message ?? "Failed to load KYC status.");
      setKycUsers([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      refreshData();
      fetchDropdownUsers();
      fetchProfile();
      if (activeTab === "kyc") {
        fetchKycStatus();
      }
    }
  }, [
    isAuthenticated,
    refreshData,
    fetchDropdownUsers,
    fetchKycStatus,
    activeTab,
  ]);

  useEffect(() => {
    if (isAuthenticated && activeTab === "profile") {
      fetchProfile();
    }
  }, [isAuthenticated, activeTab]);

  /* ─── Form States ─── */
  const [resellerFilter, setResellerFilter] = useState("All Resellers");
  const [txSearch, setTxSearch] = useState("");
  const [txStartDate, setTxStartDate] = useState("");
  const [txEndDate, setTxEndDate] = useState("");

  /* ─── Derived Values ─── */
  const onlineMachines = machines.filter((m) => m.status === "ONLINE").length;
  const offlineMachines = machines.filter((m) => m.status === "OFFLINE").length;
  const totalRevenue = transactions.reduce((s, t) => s + t.amount, 0);
  const avgRevenue = machines.length > 0 ? totalRevenue / machines.length : 0;

  const reportMachines = machines.filter(
    (m) => m.clientName && m.clientName !== "—" && m.clientName !== "N/A" && m.clientName.trim() !== ""
  );
  const onlineReportMachines = reportMachines.filter((m) => m.status === "ONLINE").length;
  const offlineReportMachines = reportMachines.filter((m) => m.status === "OFFLINE").length;

  const resellerNames = [
    "All Resellers",
    ...Array.from(
      new Set(reportMachines.map((m) => m.resellerName).filter((r) => r && r !== "N/A"))
    ),
  ];

  const filteredMachines = machines.filter(
    (m) =>
      resellerFilter === "All Resellers" || m.resellerName === resellerFilter
  );
  const filteredReportMachines = reportMachines.filter(
    (m) =>
      resellerFilter === "All Resellers" || m.resellerName === resellerFilter
  );

  const filteredTx = transactions.filter((t) => {
    const search = txSearch.toLowerCase();
    const matchSearch =
      !txSearch ||
      t.txId.toLowerCase().includes(search) ||
      t.remitterName.toLowerCase().includes(search) ||
      t.reference.toLowerCase().includes(search) ||
      t.machineId.toLowerCase().includes(search);
    const matchStart = !txStartDate || t.createdDate >= txStartDate;
    const matchEnd = !txEndDate || t.createdDate <= txEndDate;
    return matchSearch && matchStart && matchEnd;
  });

  /* ─── Actions ─── */
  const handleCreateMachines = async (
    qty: number,
    userId: string,
    prodId: string
  ) => {
    try {
      await api.machine.create({
        quantity: qty,
        resellerId: userId || undefined,
        productId: prodId || undefined,
      });
      await refreshData();
      addToast(`Registered ${qty} machine(s) successfully!`);
    } catch (err: any) {
      addToast(err?.message ?? "Failed to register machines.");
    }
  };

  const handleCSVImport = async (file: File) => {
    try {
      await api.machine.upload(file);
      await refreshData();
      addToast("CSV machines imported successfully!");
    } catch (err: any) {
      addToast(err?.message ?? "CSV import failed.");
    }
  };

  const handleDeleteMachine = async (machine: Machine) => {
    if (!machine.id) {
      addToast("Cannot delete: machine has no server ID.");
      return;
    }
    try {
      await api.machine.remove(machine.id);
      await refreshData();
      addToast(`Machine ${machine.nameId} deleted.`);
    } catch (err: any) {
      addToast(err?.message ?? "Failed to delete machine.");
    }
  };

  const saveMachineEdits = async (
    machineId: string,
    price: number,
    capacity: number,
    location: string,
    machinePhoneNumber: string
  ) => {
    try {
      await api.machine.update(machineId, {
        price,
        totalStockCapacity: capacity,
        location,
        machinePhoneNumber,
      });
      await refreshData();
      addToast(`Machine ${machineId} updated.`);
    } catch (err: any) {
      addToast(err?.message ?? "Failed to update machine.");
    }
  };

  const handleAddProduct = async (name: string, description: string) => {
    try {
      await api.product.create({ name, description });
      await refreshData();
      addToast("Product added successfully!");
    } catch (err: any) {
      addToast(err?.message ?? "Failed to add product.");
    }
  };

  const handleDeleteProduct = async (product: Product) => {
    if (!product.id) {
      addToast("Cannot delete: no product ID.");
      return;
    }
    try {
      await api.product.remove(product.id);
      await refreshData();
      addToast(`Product "${product.name}" deleted.`);
    } catch (err: any) {
      addToast(err?.message ?? "Failed to delete product.");
    }
  };

  const handleCreateUser = async (
    firstName: string,
    lastName: string,
    email: string,
    role: "Client" | "Reseller"
  ) => {
    try {
      await api.user.create({
        emailAddress: email,
        firstName,
        lastName,
        role,
      });
      addToast(`User ${firstName} registered successfully as ${role}!`);
      await refreshData();
      await fetchKycStatus();
    } catch (err: any) {
      addToast(err?.message ?? "Failed to register user.");
    }
  };

  const handleDeleteReseller = async (resellerId: string) => {
    try {
      await api.user.remove(resellerId);
      addToast("Reseller deleted successfully.");
      await fetchKycStatus();
    } catch (err: any) {
      addToast(err?.message ?? "Failed to delete reseller.");
    }
  };

  const handleEditReseller = async (
    resellerId: string,
    firstName: string,
    lastName: string,
    email: string
  ) => {
    try {
      await api.user.update(resellerId, {
        firstName,
        lastName,
        emailAddress: email,
        role: "Reseller",
      });
      addToast("Reseller updated successfully.");
      await fetchKycStatus();
    } catch (err: any) {
      addToast(err?.message ?? "Failed to update reseller.");
    }
  };

  const displayName = profileFirstName || profileLastName
    ? `${profileFirstName} ${profileLastName}`.trim()
    : (userEmail || "Manufacturer");

  if (!isAuthenticated)
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-gray-50 to-orange-50">
        <Cpu className="w-8 h-8 text-blue-600 animate-pulse" />
      </div>
    );

  return (
    <div
      className="min-h-screen bg-gray-50"
      style={{
        backgroundImage: "linear-gradient(180deg, #fafafa 0%, #fcf5ed 100%)",
      }}
    >
      {/* ─── TOAST ─── */}
      {toasts.length > 0 && (
        <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2">
          {toasts.map((t) => (
            <div
              key={t.id}
              className="bg-gray-900 text-white text-xs font-medium px-4 py-3 rounded-lg shadow-lg max-w-xs animate-fade-in"
            >
              {t.message}
            </div>
          ))}
        </div>
      )}

      {/* ─── HEADER ─── */}
      <header className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-4 shrink-0">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-blue-600 text-white shrink-0 shadow-md">
              <Cpu className="w-7 h-7" />
            </div>
            <div className="leading-tight">
              <p className="text-lg font-black tracking-tight text-gray-900">VENDMONITOR</p>
              <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">Manufacturer</p>
            </div>
          </div>

          {/* Mobile menu button */}
          <button
            type="button"
            onClick={() => setShowMobileNav(true)}
            className="inline-flex items-center gap-2 rounded-md border border-gray-200 bg-white px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50 md:hidden cursor-pointer"
          >
            <Menu className="w-4 h-4" /> Menu
          </button>

          <nav className="hidden md:flex items-center gap-1 flex-1 px-6">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`px-3 py-2 rounded text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${activeTab === item.id
                    ? "bg-orange-50 text-orange-700 border border-orange-200 font-semibold"
                    : "text-gray-600 hover:text-gray-900"
                  }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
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

      {/* Mobile nav drawer */}
      {showMobileNav && (
        <div className="fixed inset-0 z-50 flex">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setShowMobileNav(false)}
          />
          <aside className="relative z-50 w-72 max-w-full bg-white border-r border-gray-200 shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-200 px-4 py-4">
              <p className="text-sm font-semibold text-gray-900">Navigation</p>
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

      {/* Page header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-gray-900">
              {NAV_ITEMS.find((n) => n.id === activeTab)?.label}
            </h1>
            <p className="text-xs text-gray-500 mt-0.5">
              Real-time data from your vending network
            </p>
          </div>
          <button
            onClick={refreshData}
            title="Refresh"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-gray-100 text-gray-600 text-xs font-medium hover:bg-gray-200 transition cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </button>
        </div>
      </div>

      {/* ─── MAIN CONTENT ─── */}
      <main className="max-w-7xl mx-auto px-6 py-6 space-y-4">
        {activeTab === "report" && (
          <ReportTab
            machines={reportMachines}
            onlineMachines={onlineReportMachines}
            offlineMachines={offlineReportMachines}
            totalRevenue={totalRevenue}
            resellerFilter={resellerFilter}
            setResellerFilter={setResellerFilter}
            resellerNames={resellerNames}
            loading={loading}
            filteredMachines={filteredReportMachines}
            profileKey={profileKey}
            profileSalt={profileSalt}
            handleDownloadQr={handleViewReportQr}
            qrLoadingId={qrLoadingId}
          />
        )}

        {activeTab === "transactions" && (
          <TransactionsTab
            transactions={transactions}
            filteredTx={filteredTx}
            txSearch={txSearch}
            setTxSearch={setTxSearch}
            txStartDate={txStartDate}
            setTxStartDate={setTxStartDate}
            txEndDate={txEndDate}
            setTxEndDate={setTxEndDate}
            loading={loading}
            totalRevenue={totalRevenue}
          />
        )}

        {activeTab === "revenue" && (
          <RevenueTab
            revenueRecords={revenueRecords}
            transactions={transactions}
            machines={machines}
            totalRevenue={totalRevenue}
            avgRevenue={avgRevenue}
            loading={loading}
          />
        )}

        {activeTab === "products" && (
          <ProductsTab
            products={products}
            machines={machines}
            loading={loading}
            handleAddProduct={handleAddProduct}
            handleDeleteProduct={handleDeleteProduct}
            addToast={addToast}
          />
        )}

        {activeTab === "kyc" && (
          <KycTab
            kycUsers={kycUsers}
            loading={loading}
            handleCreateUser={handleCreateUser}
            setActiveTab={setActiveTab}
            machines={machines}
            handleDeleteReseller={handleDeleteReseller}
          />
        )}

        {activeTab === "machines" && (
          <MachinesTab
            machines={machines}
            products={products}
            usersDropdownList={usersDropdownList}
            loading={loading}
            profileKey={profileKey}
            profileSalt={profileSalt}
            qrLoadingId={qrLoadingId}
            handleDownloadQr={handleDownloadQr}
            handleDeleteMachine={handleDeleteMachine}
            handleCreateMachines={handleCreateMachines}
            handleCSVImport={handleCSVImport}
            saveMachineEdits={saveMachineEdits}
            addToast={addToast}
          />
        )}

        {activeTab === "inviteClient" && (
          <InviteClientTab
            products={products}
            addToast={addToast}
            setActiveTab={setActiveTab}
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
            profileKey={profileKey}
            setProfileKey={setProfileKey}
            profileSalt={profileSalt}
            setProfileSalt={setProfileSalt}
            isSavingProfile={isSavingProfile}
            handleUpdateProfile={handleUpdateProfile}
          />
        )}
      </main>

      {/* ─── QR CODE PREVIEW MODAL ─── */}
      <QrModal
        qrModalOpen={qrModalOpen}
        setQrModalOpen={setQrModalOpen}
        qrMachineId={qrMachineId}
        qrCodeUrl={qrCodeUrl}
        qrPrice={qrPrice}
      />

      {/* ─── FOOTER ─── */}
      <footer className="border-t border-gray-200 bg-white mt-8 py-4 px-6">
        <div className="max-w-7xl mx-auto text-xs text-gray-500">
          <p>VendMonitor &copy; 2026 — Manufacturer Console</p>
        </div>
      </footer>
    </div>
  );
}
