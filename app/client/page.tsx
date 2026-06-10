"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Cpu, LogOut, User } from "lucide-react";
import {
  api,
  clearSession,
  formatDateTime,
  getItems,
  getStoredSession,
  NotificationLimitAlert,
} from "../lib/api";
import { saveQrImage } from "../lib/qr";
import StockAlertsTab from "../components/StockAlertsTab";
import QuotaAlertsTab from "../components/QuotaAlertsTab";

import ReportTab from "./components/ReportTab";
import TransactionsTab from "./components/TransactionsTab";
import RevenueTab from "./components/RevenueTab";
import InventoryTab from "./components/InventoryTab";
import ProfileTab from "./components/ProfileTab";
import QrModal from "./components/QrModal";
import UpdateParamsModal from "./components/UpdateParamsModal";

export interface VendingMachine {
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
  machinePhoneNumber?: string;
  qrCodeUrl?: string;
}

export interface Transaction {
  txId: string;
  machineId: string;
  machineName: string;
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

type TabType = "report" | "transactions" | "revenue" | "inventory" | "profile" | "alerts";

const NAV_ITEMS: { id: TabType; label: string }[] = [
  { id: "report", label: "Machine Report" },
  { id: "transactions", label: "Transactions" },
  { id: "revenue", label: "Revenue" },
  { id: "inventory", label: "Inventory" },
  { id: "alerts", label: "Alerts" },
];

export default function ClientDashboard() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userEmail, setUserEmail] = useState("");
  const [activeTab, setActiveTab] = useState<TabType>("report");
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [notificationAlerts, setNotificationAlerts] = useState<NotificationLimitAlert[]>([]);
  const [alertSubTab, setAlertSubTab] = useState<"stock" | "quota">("stock");

  /* ─── Profile Tab States ─── */
  const [profileEmail, setProfileEmail] = useState("");
  const [profileFirstName, setProfileFirstName] = useState("");
  const [profileLastName, setProfileLastName] = useState("");
  const [profileRole, setProfileRole] = useState("");
  const [profilePhone, setProfilePhone] = useState("");
  const [profileKey, setProfileKey] = useState("");
  const [profileSalt, setProfileSalt] = useState("");
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [resellerLogo, setResellerLogo] = useState("");

  /* ─── QR Code Preview States ─── */
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [qrCodeUrl, setQrCodeUrl] = useState("");
  const [qrMachineId, setQrMachineId] = useState("");
  const [qrPrice, setQrPrice] = useState(0);
  const [qrLoadingId, setQrLoadingId] = useState<string | null>(null);

  /* ─── State Data ─── */
  const [machines, setMachines] = useState<VendingMachine[]>([]);

  const [transactions, setTransactions] = useState<Transaction[]>([]);

  /* ─── Toast Notifications ─── */
  const [toasts, setToasts] = useState<{ id: string; message: string }[]>([]);

  const addToast = (message: string) => {
    const id = Math.random().toString(36).substring(7);
    setToasts((prev) => [...prev, { id, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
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
        setProfileKey(profile.key || "");
        setProfileSalt(profile.salt || "");
      }
    } catch (err: any) {
      addToast(err?.message || "Failed to load profile data.");
    }
  };

  const fetchResellerLogo = async () => {
    try {
      const data = await api.account.logo("Client");
      const logoUrl = data?.logo ?? data;
      if (logoUrl) {
        setResellerLogo(logoUrl);
      }
    } catch (err) {
      console.error("Failed to load reseller logo:", err);
    }
  };

  // Generate QR codes for all machines that lack a QR code
  const generateQRForMachinesWithoutQR = async () => {
    try {
      const machineResp = await api.dashboard.machines({ page: 0, size: 1000 });
      const allMachines: VendingMachine[] = getItems(machineResp);
      const machinesWithoutQR = allMachines.filter((m) => !m.qrCodeUrl);
      console.log('Machines without QR:', machinesWithoutQR);
      if (machinesWithoutQR.length === 0) {
        console.log('All machines already have QR codes');
        return;
      }
      console.log(`Generating QR codes for ${machinesWithoutQR.length} machines...`);
      for (const machine of machinesWithoutQR) {
        try {
          await api.machine.generateQr(machine.id ?? machine.nameId);
          console.log(`QR code generated for machine: ${machine.id ?? machine.nameId}`);
        } catch (err) {
          console.error(`Failed to generate QR for machine ${machine.id ?? machine.nameId}:`, err);
        }
      }
      alert(`QR codes generated for ${machinesWithoutQR.length} machines`);
    } catch (err) {
      console.error('Error generating QR codes:', err);
      alert('Failed to generate QR codes for some machines');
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
      // After profile update, ensure all client machines have QR codes
      await generateQRForMachinesWithoutQR();
    } catch (err: any) {
      addToast(err?.message || "Failed to update profile.");
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleDownloadQr = async (machineId: string, price: number) => {
    const machine = machines.find((m) => (m.id ?? m.nameId) === machineId);

    // If QR URL already cached on machine, download directly
    if (machine && machine.qrCodeUrl) {
      addToast('Preparing QR download...');
      await saveQrImage(machine.qrCodeUrl, machine.nameId ?? machine.id, price);
      addToast('QR code downloaded');
      return;
    }

    // Otherwise fetch machine details from backend to get stored qrCodeUrl
    setQrLoadingId(machineId);
    try {
      const data = await api.machine.get(machineId);
      const url = data?.qrCodeUrl ?? data?.result?.qrCodeUrl;
      const name = data?.nameId ?? data?.result?.nameId ?? machineId;
      if (url) {
        addToast('Preparing QR download...');
        await saveQrImage(url, name, price);
        addToast('QR code downloaded');
        // Cache on the local machine object so next click is instant
        if (machine) machine.qrCodeUrl = url;
      } else {
        addToast('No QR code found for this machine.');
      }
    } catch (err: any) {
      addToast(err?.message || 'Failed to download QR code.');
    } finally {
      setQrLoadingId(null);
    }
  };

  const refreshData = async () => {
    try {
      const [machinePayload, txPayload, alertPayload] = await Promise.all([
        api.dashboard.machines({ page: 0, size: 200 }),
        api.dashboard.transactions({ page: 0, size: 200 }),
        api.machine.notificationAlerts().catch(() => null),
      ]);

      const mappedTransactions = getItems<any>(txPayload).map((item) => ({
        txId: item.easebuzzTransactionId ?? item.id ?? "",
        machineId: item.name ?? item.machineId ?? "",
        machineName: item.machineName ?? item.machineId ?? "",
        failureReason: item.failureReason ?? "N/A",
        reference: item.reference ?? "",
        amountPaid: Number(item.amountPaid ?? 0),
        paymentMode: item.paymentMode ?? "",
        status: (item.status === "Refunded"
          ? "Refunded"
          : item.status === "RefundFailed" || item.status === "Failed"
            ? "Failed"
            : "Success") as "Success" | "Refunded" | "Failed",
        remitterName: item.remitterName ?? "",
        remitterPhone: item.remitterPhoneNumber ?? "",
        remitterAccount: item.remitterAccountNumber ?? "",
        createdDate: formatDateTime(item.createdTime ?? item.createdDate),
      }));

      const todayStr = new Date().toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });

      setMachines(
        getItems<any>(machinePayload).map((item) => {
          const machineSales = mappedTransactions
            .filter(
              (t) =>
                t.machineId === item.id &&
                t.status === "Success" &&
                t.createdDate.includes(todayStr)
            )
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
            machinePhoneNumber: item.machinePhoneNumber ?? "",
            qrCodeUrl: item.qrCodeUrl ?? "",
          };
        })
      );

      setTransactions(mappedTransactions);
      setNotificationAlerts(getItems<NotificationLimitAlert>(alertPayload));
    } catch (err: any) {
      addToast(err?.message || "Unable to load API data.");
    }
  };

  /* ─── Parameters Modal State ─── */
  const [selectedMachine, setSelectedMachine] = useState<VendingMachine | null>(
    null
  );
  const [editLocation, setEditLocation] = useState("");
  const [editMaintainerEmail, setEditMaintainerEmail] = useState("");
  const [editMaintainerPhone, setEditMaintainerPhone] = useState("");

  const openUpdateModal = (m: VendingMachine) => {
    setSelectedMachine(m);
    setEditLocation(m.location);
    setEditMaintainerEmail(m.maintainerEmail || "");
    setEditMaintainerPhone(m.maintainerPhone || "");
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
      fetchResellerLogo();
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
  const [revPeriod, setRevPeriod] = useState<"Daily" | "Weekly" | "Monthly">(
    "Daily"
  );

  const assignedMachines = machines.filter(
    (m) => m.clientName && m.clientName !== "—" && m.clientName !== "N/A" && m.clientName.trim() !== ""
  );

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
  const totalTodayRevenue = machines.reduce((sum, m) => sum + m.todaySales, 0);

  const filteredMachines = machines.filter(
    (m) =>
      resellerFilter === "All Resellers" || m.resellerName === resellerFilter
  );
  const filteredReportMachines = assignedMachines.filter(
    (m) =>
      resellerFilter === "All Resellers" || m.resellerName === resellerFilter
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

  const displayName = profileFirstName || profileLastName
    ? `${profileFirstName} ${profileLastName}`.trim()
    : (userEmail || "Client");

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
            {resellerLogo ? (
              <div className="w-14 h-14 rounded-xl border border-gray-200 bg-white flex items-center justify-center overflow-hidden flex-shrink-0 shadow-sm">
                <img src={resellerLogo} alt="Reseller Logo" className="w-full h-full object-contain p-1" />
              </div>
            ) : (
              <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-blue-600 text-white shrink-0 shadow-md">
                <Cpu className="w-7 h-7" />
              </div>
            )}
            <div className="leading-tight">
              <p className="text-lg font-black tracking-tight text-gray-900">VENDMONITOR</p>
              <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">Client</p>
            </div>
          </div>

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

      {/* ─── PAGE HEADER STRIP ─── */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-lg font-bold text-gray-900">
            {NAV_ITEMS.find((n) => n.id === activeTab)?.label}
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Real-time data from your vending network
          </p>
        </div>
      </div>

      {/* ─── MAIN CONTENT BODY ─── */}
      <main className="max-w-7xl mx-auto px-6 py-6 space-y-4 flex-1">
        {activeTab === "alerts" && (
          <div className="space-y-6">
            {/* Alert Sub-tab Toggle buttons */}
            <div className="flex bg-white p-1 rounded-xl border border-gray-200 shadow-sm max-w-xs sm:max-w-md">
              <button
                type="button"
                onClick={() => setAlertSubTab("stock")}
                className={`flex-1 py-2 px-4 text-xs font-bold rounded-lg transition-all active:scale-[0.98] cursor-pointer ${
                  alertSubTab === "stock"
                    ? "bg-orange-50 text-orange-700 border border-orange-200 shadow-sm animate-fade-in"
                    : "text-gray-500 hover:text-gray-900"
                }`}
              >
                Stock Alerts
              </button>
              <button
                type="button"
                onClick={() => setAlertSubTab("quota")}
                className={`flex-1 py-2 px-4 text-xs font-bold rounded-lg transition-all active:scale-[0.98] cursor-pointer ${
                  alertSubTab === "quota"
                    ? "bg-orange-50 text-orange-700 border border-orange-200 shadow-sm animate-fade-in"
                    : "text-gray-500 hover:text-gray-900"
                }`}
              >
                Quota Alerts
              </button>
            </div>

            {/* Render selected tab */}
            {alertSubTab === "stock" ? (
              <StockAlertsTab
                machines={machines.map((machine) => ({
                  id: machine.id,
                  nameId: machine.nameId ?? machine.id,
                  location: machine.location,
                  availableStock: machine.availableStock,
                  totalCapacity: machine.totalCapacity,
                  maintainerEmail: machine.maintainerEmail,
                  maintainerPhone: machine.maintainerPhone,
                }))}
              />
            ) : (
              <QuotaAlertsTab
                quotaAlerts={notificationAlerts}
              />
            )}
          </div>
        )}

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
            totalTodayRevenue={totalTodayRevenue}
            revPeriod={revPeriod}
            setRevPeriod={setRevPeriod}
            totalVolume={totalVolume}
          />
        )}

        {activeTab === "inventory" && (
          <InventoryTab
            machines={machines}
            openUpdateModal={openUpdateModal}
            profileKey={profileKey}
            profileSalt={profileSalt}
            handleDownloadQr={handleDownloadQr}
            qrLoadingId={qrLoadingId}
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

      {/* ─── UPDATE PARAMETERS MODAL ─── */}
      <UpdateParamsModal
        selectedMachine={selectedMachine}
        setSelectedMachine={setSelectedMachine}
        editLocation={editLocation}
        setEditLocation={setEditLocation}
        editMaintainerEmail={editMaintainerEmail}
        setEditMaintainerEmail={setEditMaintainerEmail}
        editMaintainerPhone={editMaintainerPhone}
        setEditMaintainerPhone={setEditMaintainerPhone}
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
          <p>Vendmonitor &copy; 2026 — Client Console</p>
        </div>
      </footer>
    </div>
  );
}
