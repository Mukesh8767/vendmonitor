"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Cpu, LogOut } from "lucide-react";
import {
  api,
  clearSession,
  formatDateTime,
  getItems,
  getStoredSession,
  NotificationLimitAlert,
} from "../lib/api";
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

type TabType = "report" | "transactions" | "revenue" | "inventory" | "profile" | "stockAlerts" | "quotaAlerts";

const NAV_ITEMS: { id: TabType; label: string }[] = [
  { id: "report", label: "Machine Report" },
  { id: "transactions", label: "Transactions" },
  { id: "revenue", label: "Revenue" },
  { id: "inventory", label: "Inventory" },
  { id: "profile", label: "Profile" },
  { id: "stockAlerts", label: "Stock Alerts" },
  { id: "quotaAlerts", label: "Quota Alerts" },
];

export default function ClientDashboard() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userEmail, setUserEmail] = useState("");
  const [activeTab, setActiveTab] = useState<TabType>("report");
  const [notificationAlerts, setNotificationAlerts] = useState<NotificationLimitAlert[]>([]);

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
    if (machine && machine.qrCodeUrl) {
      setQrCodeUrl(machine.qrCodeUrl);
      setQrMachineId(machineId);
      setQrPrice(price);
      setQrModalOpen(true);
      return;
    }

    setQrLoadingId(machineId);
    try {
      const data = await api.machine.generateQr(machineId);
      const url = data?.qrCodeUrl ?? data?.result?.qrCodeUrl ?? data;
      if (url) {
        setQrCodeUrl(url);
        setQrMachineId(machineId);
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
          "Failed to generate QR code. Make sure profile Phone, Key and Salt are updated."
      );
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

  const onlineMachinesCount = machines.filter(
    (m) => m.status === "ONLINE"
  ).length;
  const offlineMachinesCount = machines.filter(
    (m) => m.status === "OFFLINE"
  ).length;
  const totalVolume = transactions.reduce((sum, t) => sum + t.amountPaid, 0);
  const totalTodayRevenue = machines.reduce((sum, m) => sum + m.todaySales, 0);

  const filteredMachines = machines.filter(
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
            {NAV_ITEMS.map((item) => {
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
            <p className="hidden sm:block text-xs font-medium text-gray-600 truncate">
              {userEmail}
            </p>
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
            {NAV_ITEMS.find((n) => n.id === activeTab)?.label}
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Real-time data from your vending network
          </p>
        </div>
      </div>

      {/* ─── MAIN CONTENT BODY ─── */}
      <main className="max-w-7xl mx-auto px-6 py-6 space-y-4 flex-1">
        {activeTab === "stockAlerts" && (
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
        )}

        {activeTab === "quotaAlerts" && (
          <QuotaAlertsTab
            quotaAlerts={notificationAlerts}
          />
        )}

        {activeTab === "report" && (
          <ReportTab
            machines={machines}
            onlineMachinesCount={onlineMachinesCount}
            offlineMachinesCount={offlineMachinesCount}
            totalVolume={totalVolume}
            resellerFilter={resellerFilter}
            setResellerFilter={setResellerFilter}
            filteredMachines={filteredMachines}
            profileKey={profileKey}
            profileSalt={profileSalt}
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
