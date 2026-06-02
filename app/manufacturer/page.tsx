"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Cpu, LogOut, Search, Plus, Trash2, Upload, Calendar,
  Filter, Download, RefreshCw, Menu, X, Edit3,
} from "lucide-react";
import {
  api,
  clearSession,
  formatDateTime,
  getItems,
  getStoredSession,
} from "../lib/api";
import logo from "../../public/vendormonitor.png";

/* ─── Types ─── */
interface Machine {
  id?: string;
  statusDateTime: string;
  nameId: string;
  price: number;
  totalCapacity: number;
  availableStock: number;
  location: string;
  status: "ONLINE" | "OFFLINE";
  resellerName: string;
  clientName: string;
  product?: string;
}
interface Transaction {
  txId: string;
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
interface Product { id?: string; name: string; description: string; }
interface KYCUser {
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  kycProfileStatus: string;
}
interface RevenueRecord {
  startDate: string;
  endDate: string;
  period: string;
  revenue: number;
}

type TabType = "report" | "transactions" | "revenue" | "products" | "kyc" | "machines" | "profile";

const NAV_ITEMS: { id: TabType; label: string }[] = [
  { id: "report", label: "Machine Report" },
  { id: "transactions", label: "Transactions" },
  { id: "revenue", label: "Revenue" },
  { id: "products", label: "Products" },
  { id: "kyc", label: "KYC Status" },
  { id: "machines", label: "Inventory" },
  { id: "profile", label: "Profile" },
];

const csvTemplate =
  "Product,Quantity,Partner Role,Partner Name,Price,Capacity\nNapkin,1,reseller,John Reseller,10.00,25\n";

/* ─── Status Badge ─── */
function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    ONLINE: "bg-emerald-50 text-emerald-700 border-emerald-200",
    OFFLINE: "bg-red-50 text-red-600 border-red-200",
    Completed: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Verified: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Success: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Refunded: "bg-amber-50 text-amber-700 border-amber-200",
    RefundFailed: "bg-red-50 text-red-600 border-red-200",
    Failed: "bg-red-50 text-red-600 border-red-200",
    Pending: "bg-orange-50 text-orange-700 border-orange-200",
    "Not Completed": "bg-red-50 text-red-600 border-red-200",
    "API Error": "bg-red-50 text-red-600 border-red-200",
    Error: "bg-red-50 text-red-600 border-red-200",
    "Not Found": "bg-red-50 text-red-600 border-red-200",
    Unknown: "bg-gray-50 text-gray-500 border-gray-200",
  };
  return (
    <span className={`inline-block px-2 py-0.5 rounded text-[11px] font-semibold border ${map[status] ?? "bg-gray-50 text-gray-500 border-gray-200"}`}>
      {status}
    </span>
  );
}

/* ─── Loading Spinner ─── */
function Spinner() {
  return (
    <div className="flex items-center justify-center py-12">
      <div className="w-7 h-7 border-2 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
    </div>
  );
}

export default function ManufacturerConsole() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userEmail, setUserEmail] = useState("");
  const [activeTab, setActiveTab] = useState<TabType>("report");
  const [showMobileNav, setShowMobileNav] = useState(false);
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

  /* ─── Data State ─── */
  const [machines, setMachines] = useState<Machine[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [kycUsers, setKycUsers] = useState<KYCUser[]>([]);
  const [revenueRecords, setRevenueRecords] = useState<RevenueRecord[]>([]);
  const isKycCompleted = (status: string) => /complete|verified|success/i.test(status);

  /* Toast */
  const [toasts, setToasts] = useState<{ id: string; message: string }[]>([]);
  const addToast = (message: string) => {
    const id = Math.random().toString(36).substring(7);
    setToasts(prev => [...prev, { id, message }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 4000);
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
          await api.user.idNames({ role: "Client", userId: manufacturerUserId }).catch(() => null)
        );
      }

      let resellerClients: { id: string; name: string }[] = [];
      if (resellersData.length > 0) {
        const resellerClientsPayloads = await Promise.all(
          resellersData.map(r => api.user.idNames({ role: "Client", userId: r.id }).catch(() => null))
        );
        resellerClients = resellerClientsPayloads.flatMap(p => getItems<{ id: string; name: string }>(p));
      }

      const combinedUsers: { id: string; name: string; role: string }[] = [];
      resellersData.forEach(r => {
        if (r.id) combinedUsers.push({ id: r.id, name: `${r.name} (Reseller)`, role: "Reseller" });
      });
      manufacturerClients.forEach(c => {
        if (c.id) combinedUsers.push({ id: c.id, name: `${c.name} (Client)`, role: "Client" });
      });
      resellerClients.forEach(c => {
        if (c.id) combinedUsers.push({ id: c.id, name: `${c.name} (Client)`, role: "Client" });
      });

      // Deduplicate
      const uniqueUsersMap = new Map<string, { id: string; name: string; role: string }>();
      combinedUsers.forEach(u => uniqueUsersMap.set(u.id, u));
      setUsersDropdownList(Array.from(uniqueUsersMap.values()));
    } catch (userErr) {
      console.error("Failed to load user dropdown list:", userErr);
    }
  }, []);

  const refreshData = useCallback(async () => {
    setLoading(true);
    try {
      const [machinePayload, txPayload, productPayload, revenuePayload] = await Promise.all([
        api.dashboard.machines({ page: 0, size: 500 }),
        api.dashboard.transactions({ page: 0, size: 500 }),
        api.product.list(),
        api.dashboard.revenue().catch(() => null),
      ]);

      /* Machines */
      setMachines(
        getItems<any>(machinePayload).map(item => ({
          id: item.id,
          statusDateTime: formatDateTime(item.lastHeartBeatTime),
          nameId: item.name ?? item.machineId ?? item.id ?? "—",
          price: Number(item.price ?? 0),
          totalCapacity: Number(item.totalStockCapacity ?? 0),
          availableStock: Number(item.availableStock ?? 0),
          location: item.location ?? "N/A",
          status: item.status === "ONLINE" ? "ONLINE" : "OFFLINE",
          resellerName: item.resellerName ?? "N/A",
          clientName: item.clientName ?? "N/A",
          product: item.productName ?? item.product ?? "",
        }))
      );

      /* Transactions */
      setTransactions(
        getItems<any>(txPayload).map(item => ({
          txId: item.easebuzzTransactionId ?? item.id ?? "",
          machineId: item.machineId ?? "",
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
        getItems<any>(productPayload).map(item => ({
          id: item.id,
          name: item.name ?? "",
          description: item.description ?? "",
        }))
      );

      /* Revenue */
      if (revenuePayload) {
        const records = getItems<any>(revenuePayload);
        setRevenueRecords(
          records.map(r => ({
            startDate: r.startDate ?? r.fromDate ?? "",
            endDate: r.endDate ?? r.toDate ?? "",
            period: r.period ?? r.type ?? "Daily",
            revenue: Number(r.revenue ?? r.totalRevenue ?? r.amount ?? 0),
          }))
        );
      }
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
        items.map(item => ({
          firstName: item.firstName ?? "",
          lastName: item.lastName ?? "",
          email: item.emailAddress ?? item.email ?? "",
          role: item.role ?? "",
          kycProfileStatus: item.kycProfileStatus ?? item.KycProfileStatus ?? item.status ?? "Unknown",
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
  }, [isAuthenticated, refreshData, fetchDropdownUsers, fetchKycStatus, activeTab]);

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

  /* Product modal */
  const [newProductName, setNewProductName] = useState("");
  const [newProductDesc, setNewProductDesc] = useState("");
  const [showProductModal, setShowProductModal] = useState(false);

  /* Machine register modal */
  const [showMachineModal, setShowMachineModal] = useState(false);
  const [machineModalTab, setMachineModalTab] = useState<"manual" | "csv">("manual");
  const [newMachineQuantity, setNewMachineQuantity] = useState(1);
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [csvDragActive, setCsvDragActive] = useState(false);
  const [csvFileName, setCsvFileName] = useState("");

  /* Machine edit */
  const [selectedMachine, setSelectedMachine] = useState<Machine | null>(null);
  const [editPrice, setEditPrice] = useState(0);
  const [editCapacity, setEditCapacity] = useState(0);
  const [editLocation, setEditLocation] = useState("");
  const [editStatus, setEditStatus] = useState<"ONLINE" | "OFFLINE">("OFFLINE");

  /* User Selection state for Machine registration */
  const [usersDropdownList, setUsersDropdownList] = useState<{ id: string; name: string; role: string }[]>([]);
  const [selectedRegUserId, setSelectedRegUserId] = useState<string>("");
  const [selectedRegProductId, setSelectedRegProductId] = useState<string>("");

  /* User Registration */
  const [regEmail, setRegEmail] = useState("");
  const [regFirstName, setRegFirstName] = useState("");
  const [regLastName, setRegLastName] = useState("");
  const [regRole, setRegRole] = useState<"Client" | "Reseller">("Client");

  /* ─── Derived Values ─── */
  const onlineMachines = machines.filter(m => m.status === "ONLINE").length;
  const offlineMachines = machines.filter(m => m.status === "OFFLINE").length;
  const totalRevenue = transactions.reduce((s, t) => s + t.amount, 0);
  const avgRevenue = machines.length > 0 ? totalRevenue / machines.length : 0;

  const resellerNames = [
    "All Resellers",
    ...Array.from(new Set(machines.map(m => m.resellerName).filter(r => r && r !== "N/A"))),
  ];

  const filteredMachines = machines.filter(
    m => resellerFilter === "All Resellers" || m.resellerName === resellerFilter
  );

  const filteredTx = transactions.filter(t => {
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
  const handleCreateMachines = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newMachineQuantity < 1) return;
    try {
      await api.machine.create({
        quantity: newMachineQuantity,
        resellerId: selectedRegUserId || undefined,
        productId: selectedRegProductId || undefined,
      });
      await refreshData();
      addToast(`Registered ${newMachineQuantity} machine(s) successfully!`);
      setShowMachineModal(false);
      setNewMachineQuantity(1);
      setSelectedRegUserId("");
      setSelectedRegProductId("");
    } catch (err: any) {
      addToast(err?.message ?? "Failed to register machines.");
    }
  };

  const handleCSVImport = async () => {
    if (!csvFile) { addToast("Please select a CSV file."); return; }
    try {
      await api.machine.upload(csvFile);
      await refreshData();
      addToast("CSV machines imported successfully!");
      setShowMachineModal(false);
      setCsvFile(null);
      setCsvFileName("");
    } catch (err: any) {
      addToast(err?.message ?? "CSV import failed.");
    }
  };

  const handleDeleteMachine = async (machine: Machine) => {
    if (!machine.id) { addToast("Cannot delete: machine has no server ID."); return; }
    try {
      await api.machine.remove(machine.id);
      await refreshData();
      addToast(`Machine ${machine.nameId} deleted.`);
    } catch (err: any) {
      addToast(err?.message ?? "Failed to delete machine.");
    }
  };

  const startEditMachine = (m: Machine) => {
    setSelectedMachine(m);
    setEditPrice(m.price);
    setEditCapacity(m.totalCapacity);
    setEditLocation(m.location ?? "");
    setEditStatus(m.status);
  };

  const saveMachineEdits = async () => {
    if (!selectedMachine) return;
    try {
      await api.machine.update(selectedMachine.id ?? selectedMachine.nameId, {
        price: editPrice,
        totalStockCapacity: editCapacity,
        location: editLocation,
      });
      await refreshData();
      addToast(`Machine ${selectedMachine.nameId} updated.`);
      setSelectedMachine(null);
    } catch (err: any) {
      addToast(err?.message ?? "Failed to update machine.");
    }
  };

  const handleAddProduct = async () => {
    if (!newProductName.trim()) return;
    try {
      await api.product.create({ name: newProductName.trim(), description: newProductDesc.trim() });
      await refreshData();
      addToast("Product added successfully!");
      setNewProductName("");
      setNewProductDesc("");
      setShowProductModal(false);
    } catch (err: any) {
      addToast(err?.message ?? "Failed to add product.");
    }
  };

  const handleDeleteProduct = async (product: Product) => {
    if (!product.id) { addToast("Cannot delete: no product ID."); return; }
    try {
      await api.product.remove(product.id);
      await refreshData();
      addToast(`Product "${product.name}" deleted.`);
    } catch (err: any) {
      addToast(err?.message ?? "Failed to delete product.");
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regEmail.trim() || !regFirstName.trim() || !regLastName.trim()) {
      addToast("Please fill in all user registration fields.");
      return;
    }
    try {
      await api.user.create({
        emailAddress: regEmail.trim(),
        firstName: regFirstName.trim(),
        lastName: regLastName.trim(),
        role: regRole,
      });
      addToast(`User ${regFirstName.trim()} registered successfully as ${regRole}!`);
      setRegEmail("");
      setRegFirstName("");
      setRegLastName("");
      setRegRole("Client");
      await refreshData();
    } catch (err: any) {
      addToast(err?.message ?? "Failed to register user.");
    }
  };

  /* ─── Styles ─── */
  const inp = "w-full bg-white border border-gray-300 rounded px-3 py-2 text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition font-medium";
  const sel = "w-full bg-white border border-gray-300 rounded px-3 py-2 text-sm text-gray-700 font-medium focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 cursor-pointer transition";

  if (!isAuthenticated) return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-gray-50 to-orange-50">
      <Cpu className="w-8 h-8 text-blue-600 animate-pulse" />
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50" style={{ backgroundImage: "linear-gradient(180deg, #fafafa 0%, #fcf5ed 100%)" }}>

      {/* ─── TOAST ─── */}
      {toasts.length > 0 && (
        <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2">
          {toasts.map(t => (
            <div key={t.id} className="bg-gray-900 text-white text-xs font-medium px-4 py-3 rounded-lg shadow-lg max-w-xs animate-fade-in">
              {t.message}
            </div>
          ))}
        </div>
      )}

      {/* ─── HEADER ─── */}
      <header className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2 shrink-0">
            <div className="w-7 h-7 rounded flex items-center justify-center bg-blue-600 text-white shrink-0">
              <Cpu className="w-4 h-4" />
            </div>
            <div className="leading-tight">
              <p className="text-sm font-bold text-gray-900">VENDMONITOR</p>
              <p className="text-[10px] text-gray-500">Manufacturer</p>
            </div>
          </div>

          {/* Mobile menu button */}
          <button
            type="button"
            onClick={() => setShowMobileNav(true)}
            className="inline-flex items-center gap-2 rounded-md border border-gray-200 bg-white px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50 md:hidden"
          >
            <Menu className="w-4 h-4" /> Menu
          </button>

          <nav className="hidden md:flex items-center gap-1 flex-1 px-6">
            {NAV_ITEMS.map(item => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`px-3 py-2 rounded text-sm font-medium transition-colors whitespace-nowrap ${activeTab === item.id
                  ? "bg-orange-50 text-orange-700 border border-orange-200"
                  : "text-gray-600 hover:text-gray-900"
                  }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden sm:block text-right">
              <p className="text-xs font-medium text-gray-600 truncate max-w-[180px]">{userEmail}</p>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-red-50 text-red-600 text-xs font-medium border border-red-200 hover:bg-red-100 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" /> Logout
            </button>
          </div>
        </div>
      </header>

      {/* Mobile nav drawer */}
      {showMobileNav && (
        <div className="fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowMobileNav(false)} />
          <aside className="relative z-50 w-72 max-w-full bg-white border-r border-gray-200 shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-200 px-4 py-4">
              <p className="text-sm font-semibold text-gray-900">Navigation</p>
              <button onClick={() => setShowMobileNav(false)} className="inline-flex h-9 w-9 items-center justify-center rounded-full text-gray-600 hover:bg-gray-100">
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex flex-col gap-2 p-4">
              {NAV_ITEMS.map(item => (
                <button
                  key={item.id}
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

      {/* Page header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-gray-900">
              {NAV_ITEMS.find(n => n.id === activeTab)?.label}
            </h1>
            <p className="text-xs text-gray-500 mt-0.5">Real-time data from your vending network</p>
          </div>
          <button
            onClick={refreshData}
            title="Refresh"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-gray-100 text-gray-600 text-xs font-medium hover:bg-gray-200 transition"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </button>
        </div>
      </div>

      {/* ─── MAIN CONTENT ─── */}
      <main className="max-w-7xl mx-auto px-6 py-6 space-y-4">

        {/* ─── MACHINE REPORT ─── */}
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
                <p className="text-2xl font-bold text-blue-600 mt-1">₹{totalRevenue.toFixed(2)}</p>
                <p className="text-xs text-gray-600 mt-1">All-time</p>
              </div>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 p-4">
              <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
                <p className="text-sm font-medium text-gray-600">Machine Status Report</p>
                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4 text-gray-500" />
                  <select value={resellerFilter} onChange={e => setResellerFilter(e.target.value)} className={sel + " max-w-xs"}>
                    {resellerNames.map(name => <option key={name}>{name}</option>)}
                  </select>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
              {loading ? <Spinner /> : (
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
                      {filteredMachines.length > 0 ? filteredMachines.map(m => (
                        <tr key={m.id ?? m.nameId} className="hover:bg-gray-50 transition-colors">
                          <td className="px-4 py-2.5 text-xs text-gray-500">{m.statusDateTime}</td>
                          <td className="px-4 py-2.5 font-semibold text-blue-600">{m.nameId}</td>
                          <td className="px-4 py-2.5 font-semibold text-orange-600">₹{m.price.toFixed(2)}</td>
                          <td className="px-4 py-2.5 text-center font-medium text-gray-700">{m.totalCapacity}</td>
                          <td className="px-4 py-2.5 text-center font-semibold text-gray-900">{m.availableStock}</td>
                          <td className="px-4 py-2.5 text-center"><StatusBadge status={m.status} /></td>
                          <td className="px-4 py-2.5 text-xs text-gray-600">{m.resellerName}</td>
                          <td className="px-4 py-2.5 text-xs font-medium text-gray-800">{m.clientName}</td>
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
                      )) : (
                        <tr><td colSpan={9} className="px-4 py-10 text-center text-gray-400 text-sm">No machines found</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}
              <div className="px-4 py-2.5 bg-gray-50 border-t border-gray-200 text-xs text-gray-500 flex justify-between">
                <span>Showing {filteredMachines.length} of {machines.length}</span>
                <span>Last updated: Just now</span>
              </div>
            </div>
          </>
        )}

        {/* ─── TRANSACTIONS ─── */}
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
                <p className="text-2xl font-bold text-blue-600 mt-1">₹{totalRevenue.toFixed(2)}</p>
                <p className="text-xs text-gray-600 mt-1">UPI collected</p>
              </div>
              <div className="bg-white rounded-lg border border-gray-200 p-4">
                <p className="text-xs font-semibold text-gray-500 uppercase">Refund Failed</p>
                <p className="text-2xl font-bold text-red-600 mt-1">{transactions.filter(t => t.status === "RefundFailed").length}</p>
                <p className="text-xs text-gray-600 mt-1">Needs attention</p>
              </div>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 p-4 space-y-3">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
                  <input type="text" value={txSearch} onChange={e => setTxSearch(e.target.value)} placeholder="Search TX ID, name, reference, machine…" className={inp + " pl-9"} />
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
              {loading ? <Spinner /> : (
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
                      {filteredTx.length > 0 ? filteredTx.map(t => (
                        <tr key={t.txId} className="hover:bg-gray-50">
                          <td className="px-4 py-2.5 font-mono text-[10px] text-blue-600 truncate max-w-[100px]">{t.txId.slice(0, 14)}…</td>
                          <td className="px-4 py-2.5 font-mono text-[10px] text-blue-600">{t.machineId.slice(0, 14)}</td>
                          <td className="px-4 py-2.5 font-semibold text-gray-900">{t.reference}</td>
                          <td className="px-4 py-2.5 text-center font-semibold text-orange-600">₹{t.amount.toFixed(2)}</td>
                          <td className="px-4 py-2.5 text-center font-medium text-gray-700">{t.paymentMode}</td>
                          <td className="px-4 py-2.5 text-center"><StatusBadge status={t.status} /></td>
                          <td className="px-4 py-2.5 text-xs text-gray-600">{t.remitterName.slice(0, 22)}</td>
                          <td className="px-4 py-2.5 text-xs text-gray-600">{t.createdDate}</td>
                        </tr>
                      )) : (
                        <tr><td colSpan={8} className="px-4 py-10 text-center text-gray-400">No transactions found</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}
              <div className="px-4 py-2.5 bg-gray-50 border-t border-gray-200 text-xs text-gray-500 flex justify-between">
                <span>{filteredTx.length} result{filteredTx.length !== 1 ? "s" : ""}</span>
                <button className="text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1">
                  <Download className="w-3.5 h-3.5" /> Export
                </button>
              </div>
            </div>
          </>
        )}

        {/* ─── REVENUE ─── */}
        {activeTab === "revenue" && (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white rounded-lg border border-gray-200 p-4">
                <p className="text-xs font-semibold text-gray-500 uppercase">Total Revenue</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">₹{totalRevenue.toFixed(2)}</p>
                <p className="text-xs text-gray-600 mt-1">Network lifetime</p>
              </div>
              <div className="bg-white rounded-lg border border-gray-200 p-4">
                <p className="text-xs font-semibold text-gray-500 uppercase">Transactions</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{transactions.length}</p>
                <p className="text-xs text-gray-600 mt-1">All payments</p>
              </div>
              <div className="bg-white rounded-lg border border-gray-200 p-4">
                <p className="text-xs font-semibold text-gray-500 uppercase">Avg per Machine</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">₹{avgRevenue.toFixed(2)}</p>
                <p className="text-xs text-gray-600 mt-1">{machines.length} machines</p>
              </div>
              <div className="bg-white rounded-lg border border-gray-200 p-4">
                <p className="text-xs font-semibold text-gray-500 uppercase">Refund Failed</p>
                <p className="text-2xl font-bold text-red-600 mt-1">
                  ₹{transactions.filter(t => t.status === "RefundFailed").reduce((s, t) => s + t.amount, 0).toFixed(2)}
                </p>
                <p className="text-xs text-gray-600 mt-1">Pending resolution</p>
              </div>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
              {loading ? <Spinner /> : revenueRecords.length > 0 ? (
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
                    {revenueRecords.map((r, i) => (
                      <tr key={i} className="hover:bg-gray-50 border-b border-gray-200">
                        <td className="px-4 py-3 font-medium text-gray-700">{r.startDate}</td>
                        <td className="px-4 py-3 font-medium text-gray-700">{r.endDate}</td>
                        <td className="px-4 py-3">
                          <span className="inline-block px-2 py-1 bg-blue-50 text-blue-700 text-[10px] font-semibold rounded border border-blue-200">{r.period}</span>
                        </td>
                        <td className="px-4 py-3 text-right font-bold text-lg text-gray-900">₹{r.revenue.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="px-4 py-10 text-center text-sm text-gray-400">
                  Revenue breakdown computed from {transactions.length} transaction(s): <strong className="text-gray-700">₹{totalRevenue.toFixed(2)}</strong>
                </div>
              )}
            </div>
          </>
        )}

        {/* ─── PRODUCTS ─── */}
        {activeTab === "products" && (
          <>
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-gray-600">Product inventory</p>
              <button onClick={() => setShowProductModal(true)} className="flex items-center gap-2 px-4 py-2 rounded bg-blue-600 text-white text-xs font-medium hover:bg-blue-700">
                <Plus className="w-4 h-4" /> Add Product
              </button>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
              {loading ? <Spinner /> : (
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
                    {products.length > 0 ? products.map(p => (
                      <tr key={p.id ?? p.name} className="hover:bg-gray-50">
                        <td className="px-4 py-3 font-semibold text-gray-900">{p.name}</td>
                        <td className="px-4 py-3 text-sm text-gray-600">{p.description}</td>
                        <td className="px-4 py-3 text-center font-medium text-gray-700">
                          {machines.filter(m => m.product === p.name).length}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <button onClick={() => handleDeleteProduct(p)} className="text-red-600 hover:text-red-700 text-xs font-medium">
                            Delete
                          </button>
                        </td>
                      </tr>
                    )) : (
                      <tr><td colSpan={4} className="px-4 py-10 text-center text-gray-400">No products found</td></tr>
                    )}
                  </tbody>
                </table>
              )}
            </div>

            {showProductModal && (
              <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                <div className="bg-white rounded-lg p-6 max-w-sm w-full shadow-lg">
                  <h3 className="text-lg font-bold text-gray-900 mb-4">Add New Product</h3>
                  <div className="space-y-3">
                    <input type="text" placeholder="Product name" value={newProductName} onChange={e => setNewProductName(e.target.value)} className={inp} />
                    <textarea placeholder="Description" value={newProductDesc} onChange={e => setNewProductDesc(e.target.value)} className={inp + " resize-none"} rows={3} />
                    <div className="flex gap-2">
                      <button onClick={() => setShowProductModal(false)} className="flex-1 px-4 py-2 border border-gray-300 rounded text-gray-700 text-sm font-medium hover:bg-gray-50">Cancel</button>
                      <button onClick={handleAddProduct} className="flex-1 px-4 py-2 bg-blue-600 text-white rounded text-sm font-medium hover:bg-blue-700">Add</button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {/* ─── KYC & USER CREATION ─── */}
        {activeTab === "kyc" && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-white rounded-lg border border-gray-200 p-4">
                <p className="text-xs font-semibold text-gray-500 uppercase">Total Profiles</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{kycUsers.length}</p>
              </div>
              <div className="bg-white rounded-lg border border-gray-200 p-4">
                <p className="text-xs font-semibold text-gray-500 uppercase">Completed</p>
                <p className="text-2xl font-bold text-emerald-600 mt-1">{kycUsers.filter(u => isKycCompleted(u.kycProfileStatus)).length}</p>
              </div>
              <div className="bg-white rounded-lg border border-gray-200 p-4">
                <p className="text-xs font-semibold text-gray-500 uppercase">Not Completed</p>
                <p className="text-2xl font-bold text-red-600 mt-1">{kycUsers.filter(u => !isKycCompleted(u.kycProfileStatus)).length}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_1.5fr] gap-6">
              <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm h-fit">
                <h2 className="text-base font-bold text-gray-900 border-b border-gray-150 pb-2 mb-4">Register a New User</h2>
                <form onSubmit={handleCreateUser} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] uppercase font-black tracking-widest text-gray-400 mb-1.5 block">First Name</label>
                      <input value={regFirstName} onChange={e => setRegFirstName(e.target.value)} className={inp} placeholder="First name" required />
                    </div>
                    <div>
                      <label className="text-[10px] uppercase font-black tracking-widest text-gray-400 mb-1.5 block">Last Name</label>
                      <input value={regLastName} onChange={e => setRegLastName(e.target.value)} className={inp} placeholder="Last name" required />
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] uppercase font-black tracking-widest text-gray-400 mb-1.5 block">Email Address</label>
                    <input type="email" value={regEmail} onChange={e => setRegEmail(e.target.value)} className={inp} placeholder="user@domain.com" required />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase font-black tracking-widest text-gray-400 mb-1.5 block">Assigned Role</label>
                    <select value={regRole} onChange={e => setRegRole(e.target.value as any)} className={sel}>
                      <option value="Client">Client</option>
                      <option value="Reseller">Reseller</option>
                    </select>
                  </div>
                  <button type="submit" className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded text-xs transition shadow active:scale-95">
                    Register User
                  </button>
                </form>
              </div>

              <div className="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-sm h-fit">
                <div className="px-4 py-3 bg-gray-50 border-b border-gray-200">
                  <h3 className="text-sm font-semibold text-gray-700">KYC Status Profiles</h3>
                </div>
                {loading ? <Spinner /> : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-gray-100 border-b border-gray-200">
                        <tr className="text-[11px] font-semibold text-gray-700 uppercase tracking-wide">
                          <th className="px-4 py-3 text-left">Name</th>
                          <th className="px-4 py-3 text-left">Email</th>
                          <th className="px-4 py-3 text-left">Role</th>
                          <th className="px-4 py-3 text-left">KYC Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {kycUsers.length > 0 ? kycUsers.map(u => (
                          <tr key={u.email} className="hover:bg-gray-50">
                            <td className="px-4 py-3 font-semibold text-gray-900">{u.firstName} {u.lastName}</td>
                            <td className="px-4 py-3 text-sm text-blue-600">{u.email}</td>
                            <td className="px-4 py-3 text-sm text-gray-600">{u.role}</td>
                            <td className="px-4 py-3 text-center"><StatusBadge status={u.kycProfileStatus || "Unknown"} /></td>
                          </tr>
                        )) : (
                          <tr><td colSpan={4} className="px-4 py-10 text-center text-gray-400">No users found</td></tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ─── INVENTORY ─── */}
        {activeTab === "machines" && (
          <>
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-gray-600">Machine inventory ({machines.length} units)</p>
              <button
                onClick={() => { fetchDropdownUsers(); setMachineModalTab("manual"); setShowMachineModal(true); }}
                className="flex items-center gap-2 px-4 py-2 rounded bg-blue-600 text-white text-xs font-medium hover:bg-blue-700"
              >
                <Plus className="w-4 h-4" /> Register Machine
              </button>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
              {loading ? <Spinner /> : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-100 border-b border-gray-200">
                      <tr className="text-[11px] font-semibold text-gray-700 uppercase tracking-wide">
                        <th className="px-4 py-3 text-left">Machine ID</th>
                        <th className="px-4 py-3 text-left">Price</th>
                        <th className="px-4 py-3 text-center">Capacity</th>
                        <th className="px-4 py-3 text-left">Location</th>
                        <th className="px-4 py-3 text-center">Status</th>
                        <th className="px-4 py-3 text-left">Reseller</th>
                        <th className="px-4 py-3 text-left">Client</th>
                        <th className="px-4 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {machines.length > 0 ? machines.map(m => (
                        <tr key={m.id ?? m.nameId} className="hover:bg-gray-50">
                          <td className="px-4 py-3 font-semibold text-blue-600">{m.nameId}</td>
                          <td className="px-4 py-3 font-semibold text-orange-600">₹{m.price.toFixed(2)}</td>
                          <td className="px-4 py-3 text-center text-gray-700">{m.totalCapacity}</td>
                          <td className="px-4 py-3 text-xs text-gray-700">{m.location}</td>
                          <td className="px-4 py-3 text-center"><StatusBadge status={m.status} /></td>
                          <td className="px-4 py-3 text-xs text-gray-600">{m.resellerName}</td>
                          <td className="px-4 py-3 text-xs text-gray-600">{m.clientName}</td>
                          <td className="px-4 py-3 text-right">
                            <div className="inline-flex items-center gap-2">
                              <button onClick={() => startEditMachine(m)} className="text-blue-600 hover:text-blue-800 text-xs font-semibold">
                                <Edit3 className="w-3.5 h-3.5 inline mr-1" />Edit
                              </button>
                              <button onClick={() => handleDeleteMachine(m)} className="text-red-600 hover:text-red-800 text-xs font-semibold">
                                <Trash2 className="w-3.5 h-3.5 inline mr-1" />Delete
                              </button>
                              {profileKey && profileSalt && (
                                <button
                                  onClick={() => handleDownloadQr(m.id ?? m.nameId, m.price)}
                                  disabled={qrLoadingId === (m.id ?? m.nameId)}
                                  className="text-amber-600 hover:text-amber-800 text-xs font-semibold disabled:opacity-50 inline-flex items-center gap-1 cursor-pointer active:scale-95 transition"
                                >
                                  {qrLoadingId === (m.id ?? m.nameId) ? (
                                    <div className="w-3 h-3 border-2 border-amber-600 border-t-transparent rounded-full animate-spin" />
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
                      )) : (
                        <tr><td colSpan={8} className="px-4 py-10 text-center text-gray-400">No machines registered</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Inline edit panel */}
            {selectedMachine && (
              <div className="bg-white rounded-lg border border-gray-200 p-5 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <p className="text-sm font-semibold text-gray-900">Edit Machine: {selectedMachine.nameId}</p>
                  <button onClick={() => setSelectedMachine(null)} className="text-gray-500 text-xs font-semibold hover:text-gray-700">Cancel</button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-gray-700">Price (₹)</label>
                    <input type="number" value={editPrice} onChange={e => setEditPrice(Number(e.target.value))} className={inp} />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-gray-700">Capacity</label>
                    <input type="number" value={editCapacity} onChange={e => setEditCapacity(Number(e.target.value))} className={inp} />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-gray-700">Location</label>
                    <input type="text" placeholder="e.g. Office, Mall, Campus" value={editLocation} onChange={e => setEditLocation(e.target.value)} className={inp} />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-gray-700">Status</label>
                    <select value={editStatus} onChange={e => setEditStatus(e.target.value as "ONLINE" | "OFFLINE")} className={sel}>
                      <option value="ONLINE">ONLINE</option>
                      <option value="OFFLINE">OFFLINE</option>
                    </select>
                  </div>
                </div>
                <div className="mt-4 flex justify-end gap-2">
                  <button onClick={() => setSelectedMachine(null)} className="px-4 py-2 rounded border border-gray-200 bg-white text-xs font-semibold text-gray-700 hover:bg-gray-50">Cancel</button>
                  <button onClick={saveMachineEdits} className="px-4 py-2 rounded bg-blue-600 text-xs font-semibold text-white hover:bg-blue-700">Save Changes</button>
                </div>
              </div>
            )}
          </>
        )}
      </main>

      {/* ─── REGISTER MACHINE MODAL ─── */}
      {showMachineModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-start justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-2xl rounded-2xl bg-white shadow-2xl ring-1 ring-black/10 overflow-hidden my-8">
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
              <div>
                <p className="text-lg font-semibold text-gray-900">Register Machines</p>
                <p className="text-sm text-gray-500">Create machines manually or import via CSV.</p>
              </div>
              <button onClick={() => setShowMachineModal(false)} className="text-gray-500 hover:text-gray-900 text-xs font-semibold">Close</button>
            </div>

            <div className="flex border-b border-gray-200">
              {(["manual", "csv"] as const).map(tab => (
                <button
                  key={tab}
                  onClick={() => setMachineModalTab(tab)}
                  className={`flex-1 py-3 text-sm font-semibold transition ${machineModalTab === tab ? "border-b-2 border-blue-600 text-blue-600" : "text-gray-500 hover:text-gray-700"}`}
                >
                  {tab === "manual" ? "Manual Entry" : "CSV Bulk Import"}
                </button>
              ))}
            </div>

            <div className="p-6">
              {machineModalTab === "manual" ? (
                <form onSubmit={handleCreateMachines} className="space-y-4">
                  <label className="block space-y-2 text-sm text-gray-600">
                    <span className="font-medium">Quantity</span>
                    <input type="number" min={1} value={newMachineQuantity} onChange={e => setNewMachineQuantity(Number(e.target.value))} className={inp} />
                  </label>
                  <label className="block space-y-2 text-sm text-gray-600">
                    <span className="font-medium">Assign to User</span>
                    <select
                      value={selectedRegUserId}
                      onChange={e => setSelectedRegUserId(e.target.value)}
                      className={sel}
                    >
                      <option value="">Select User (Optional - Assigns to Self)</option>
                      {usersDropdownList.map(u => (
                        <option key={u.id} value={u.id}>
                          {u.name}
                        </option>
                      ))}
                    </select>
                    <p className="text-xs text-gray-400">Select the Reseller or Client to assign these machines to.</p>
                  </label>
                  <label className="block space-y-2 text-sm text-gray-600">
                    <span className="font-medium">Select Product</span>
                    <select
                      value={selectedRegProductId}
                      onChange={e => setSelectedRegProductId(e.target.value)}
                      className={sel}
                    >
                      <option value="">Select Product (Optional)</option>
                      {products.map(p => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                    <p className="text-xs text-gray-400">Select the product this machine will dispense.</p>
                  </label>
                  <div className="flex gap-2 justify-end">
                    <button type="button" onClick={() => setShowMachineModal(false)} className="px-4 py-2 border border-gray-300 rounded text-sm font-medium text-gray-700 hover:bg-gray-50">Cancel</button>
                    <button type="submit" className="px-4 py-2 bg-blue-600 rounded text-sm font-semibold text-white hover:bg-blue-700">Create Machines</button>
                  </div>
                </form>
              ) : (
                <div className="space-y-4">
                  <div
                    className={`border-2 border-dashed rounded-xl p-8 text-center transition ${csvDragActive ? "border-blue-500 bg-blue-50" : "border-gray-300 bg-white"}`}
                    onDragOver={e => { e.preventDefault(); setCsvDragActive(true); }}
                    onDragLeave={() => setCsvDragActive(false)}
                    onDrop={e => { e.preventDefault(); setCsvDragActive(false); const f = e.dataTransfer.files[0]; if (f) { setCsvFile(f); setCsvFileName(f.name); } }}
                  >
                    <Upload className="mx-auto h-9 w-9 text-blue-500" />
                    <p className="mt-3 text-sm font-semibold text-gray-800">Drag and drop a CSV file</p>
                    <p className="text-xs text-gray-400 mt-1">or browse to upload</p>
                    <label className="mt-3 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-600 text-white text-xs font-semibold cursor-pointer hover:bg-blue-700">
                      Browse
                      <input type="file" accept=".csv,text/csv" className="hidden" onChange={e => { const f = e.target.files?.[0]; if (f) { setCsvFile(f); setCsvFileName(f.name); } }} />
                    </label>
                    {csvFileName && <p className="mt-2 text-xs text-gray-500">Selected: <strong>{csvFileName}</strong></p>}
                  </div>
                  <div className="flex flex-wrap gap-2 items-center text-xs text-gray-500">
                    <a href={`data:text/csv;charset=utf-8,${encodeURIComponent(csvTemplate)}`} download="machine-import-template.csv" className="inline-flex items-center gap-2 px-3 py-2 rounded-full bg-gray-100 hover:bg-gray-200">Download template</a>
                    <button type="button" onClick={() => navigator.clipboard.writeText(csvTemplate).then(() => addToast("Template copied!"))} className="inline-flex items-center gap-2 px-3 py-2 rounded-full bg-gray-100 hover:bg-gray-200">Copy template</button>
                  </div>
                  <div className="flex justify-end gap-2">
                    <button type="button" onClick={() => setShowMachineModal(false)} className="px-4 py-2 rounded border border-gray-300 text-sm text-gray-700 hover:bg-gray-50">Cancel</button>
                    <button type="button" onClick={handleCSVImport} className="px-4 py-2 rounded bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700">Import CSV</button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ─── TAB 7: PROFILE ─── */}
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

      {/* ─── FOOTER ─── */}
      <footer className="border-t border-gray-200 bg-white mt-8 py-4 px-6">
        <div className="max-w-7xl mx-auto text-xs text-gray-500">
          <p>VendMonitor &copy; 2026 — Manufacturer Console</p>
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
