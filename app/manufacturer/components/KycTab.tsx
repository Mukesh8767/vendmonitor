import React, { useState, useEffect } from "react";
import { Plus, X, ChevronLeft, ChevronRight, Trash2 } from "lucide-react";
import { Spinner } from "../../components/UI";
import { KYCUser, Machine } from "../page";

interface KycTabProps {
  kycUsers: KYCUser[];
  loading: boolean;
  handleCreateUser: (
    firstName: string,
    lastName: string,
    email: string,
    role: "Client" | "Reseller"
  ) => Promise<void>;
  setActiveTab: (tab: any) => void;
  machines: Machine[];
  handleDeleteReseller: (resellerId: string) => Promise<void>;
}

export default function KycTab({
  kycUsers,
  loading,
  handleCreateUser,
  setActiveTab,
  machines,
  handleDeleteReseller,
}: KycTabProps) {
  // ── Register Modal
  const [showModal, setShowModal] = useState(false);
  const [regFirstName, setRegFirstName] = useState("");
  const [regLastName, setRegLastName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // ── Pagination
  const [pageSize, setPageSize] = useState(10);
  const [pageIndex, setPageIndex] = useState(0);

  const inpStyles =
    "w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition font-medium";

  // Filter users to only resellers
  const resellers = kycUsers.filter(
    (u) => u.role?.toLowerCase() === "reseller"
  );

  // ── Stats
  const totalResellers = resellers.length;

  const totalAssignedToResellers = machines.filter(
    (m) =>
      m.resellerName &&
      m.resellerName !== "—" &&
      m.resellerName !== "N/A" &&
      m.resellerName.trim() !== ""
  ).length;

  const totalAssignedToClients = machines.filter(
    (m) =>
      m.resellerName &&
      m.resellerName !== "—" &&
      m.resellerName !== "N/A" &&
      m.resellerName.trim() !== "" &&
      m.clientName &&
      m.clientName !== "—" &&
      m.clientName !== "N/A" &&
      m.clientName.trim() !== ""
  ).length;

  // ── Register submit
  const onRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regEmail.trim() || !regFirstName.trim() || !regLastName.trim()) return;
    setIsSubmitting(true);
    try {
      await handleCreateUser(
        regFirstName.trim(),
        regLastName.trim(),
        regEmail.trim(),
        "Reseller"
      );
      setRegEmail("");
      setRegFirstName("");
      setRegLastName("");
      setShowModal(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRegisterCancel = () => {
    setRegEmail("");
    setRegFirstName("");
    setRegLastName("");
    setShowModal(false);
  };

  // ── Pagination
  const totalPages = Math.max(1, Math.ceil(totalResellers / pageSize));

  useEffect(() => {
    if (pageIndex >= totalPages) setPageIndex(0);
  }, [totalPages, pageIndex]);

  const displayedResellers = resellers.slice(
    pageIndex * pageSize,
    (pageIndex + 1) * pageSize
  );

  return (
    <div className="space-y-6">
      {/* ─── STATISTICS CARDS ─── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm hover:shadow-md transition-all">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
            Total Resellers
          </p>
          <p className="text-3xl font-extrabold text-gray-900 mt-2">
            {totalResellers}
          </p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm hover:shadow-md transition-all">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
            Total Machines Assigned
          </p>
          <p className="text-3xl font-extrabold text-blue-600 mt-2">
            {totalAssignedToResellers}
          </p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm hover:shadow-md transition-all">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
            Assigned to Clients
          </p>
          <p className="text-3xl font-extrabold text-emerald-600 mt-2">
            {totalAssignedToClients}
          </p>
        </div>
      </div>

      {/* ─── HEADER BAR ─── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
        <div>
          <h2 className="text-base font-bold text-gray-900">Resellers List</h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Manage resellers and view their machine assignments.
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow transition active:scale-95 cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" /> Invite Reseller
        </button>
      </div>

      {/* ─── RESELLERS TABLE ─── */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
        {loading ? (
          <div className="py-12">
            <Spinner />
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr className="text-[11px] font-semibold text-gray-700 uppercase tracking-wider">
                    <th className="px-5 py-4 text-left">Reseller Name</th>
                    <th className="px-5 py-4 text-left">Email</th>
                    <th className="px-5 py-4 text-center">Assigned by Manufacturer</th>
                    <th className="px-5 py-4 text-center">Assigned to Clients</th>
                    <th className="px-5 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {displayedResellers.length > 0 ? (
                    displayedResellers.map((u) => {
                      const resellerFullName = `${u.firstName} ${u.lastName}`.trim().toLowerCase();

                      const assignedByMan = machines.filter(
                        (m) =>
                          m.resellerName &&
                          m.resellerName.trim().toLowerCase() === resellerFullName
                      ).length;

                      const assignedToCli = machines.filter(
                        (m) =>
                          m.resellerName &&
                          m.resellerName.trim().toLowerCase() === resellerFullName &&
                          m.clientName &&
                          m.clientName !== "—" &&
                          m.clientName !== "N/A" &&
                          m.clientName.trim() !== ""
                      ).length;

                      return (
                        <tr key={u.email} className="hover:bg-gray-50 transition-colors">
                          <td className="px-5 py-4 font-semibold text-gray-900">
                            {u.firstName} {u.lastName}
                          </td>
                          <td className="px-5 py-4 text-xs font-mono text-gray-600">
                            {u.email}
                          </td>
                          <td className="px-5 py-4 text-center font-bold text-blue-600 text-sm">
                            {assignedByMan}
                          </td>
                          <td className="px-5 py-4 text-center font-bold text-emerald-600 text-sm">
                            {assignedToCli}
                          </td>
                          <td className="px-5 py-4 text-right">
                            <div className="inline-flex items-center gap-2">
                              <button
                                onClick={() => {
                                  if (
                                    window.confirm(
                                      `Are you sure you want to delete reseller ${u.firstName} ${u.lastName}?`
                                    )
                                  ) {
                                    handleDeleteReseller(u.id);
                                  }
                                }}
                                className="px-2.5 py-1 bg-red-50 hover:bg-red-100 text-red-600 font-semibold rounded text-xs transition cursor-pointer flex items-center gap-1"
                              >
                                <Trash2 className="w-3 h-3" /> Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={5} className="px-5 py-12 text-center text-gray-400">
                        No resellers registered
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="px-5 py-4 bg-gray-50 border-t border-gray-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-gray-500">
              <div className="flex items-center gap-2">
                <span>Show</span>
                <select
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value));
                    setPageIndex(0);
                  }}
                  className="border border-gray-300 rounded px-1.5 py-1 text-xs bg-white cursor-pointer font-semibold text-gray-700 focus:outline-none"
                >
                  {[5, 10, 20, 50].map((size) => (
                    <option key={size} value={size}>
                      {size}
                    </option>
                  ))}
                </select>
                <span>entries</span>
              </div>
              <div className="flex items-center gap-4 self-center">
                <button
                  disabled={pageIndex === 0}
                  onClick={() => setPageIndex(pageIndex - 1)}
                  className="p-1 rounded border border-gray-300 bg-white hover:bg-gray-100 text-gray-600 disabled:opacity-40 cursor-pointer transition flex items-center justify-center"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="font-medium">
                  Page {pageIndex + 1} of {totalPages}
                </span>
                <button
                  disabled={pageIndex >= totalPages - 1}
                  onClick={() => setPageIndex(pageIndex + 1)}
                  className="p-1 rounded border border-gray-300 bg-white hover:bg-gray-100 text-gray-600 disabled:opacity-40 cursor-pointer transition flex items-center justify-center"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* ─── INVITE RESELLER MODAL ─── */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="fixed inset-0" onClick={handleRegisterCancel} />
          <div className="relative bg-white rounded-2xl max-w-md w-full shadow-2xl border border-gray-100 overflow-hidden z-10">
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
              <h2 className="text-base font-bold text-gray-900">
                Register / Invite Reseller
              </h2>
              <button
                onClick={handleRegisterCancel}
                className="text-gray-400 hover:text-gray-600 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={onRegisterSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] uppercase font-black tracking-widest text-gray-400 mb-1.5 block">
                    First Name
                  </label>
                  <input
                    value={regFirstName}
                    onChange={(e) => setRegFirstName(e.target.value)}
                    className={inpStyles}
                    placeholder="First name"
                    required
                  />
                </div>
                <div>
                  <label className="text-[10px] uppercase font-black tracking-widest text-gray-400 mb-1.5 block">
                    Last Name
                  </label>
                  <input
                    value={regLastName}
                    onChange={(e) => setRegLastName(e.target.value)}
                    className={inpStyles}
                    placeholder="Last name"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="text-[10px] uppercase font-black tracking-widest text-gray-400 mb-1.5 block">
                  Email Address
                </label>
                <input
                  type="email"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  className={inpStyles}
                  placeholder="user@domain.com"
                  required
                />
              </div>
              <div className="flex gap-3 mt-6">
                <button
                  type="button"
                  onClick={handleRegisterCancel}
                  className="flex-1 py-2 border border-gray-300 rounded-lg text-gray-700 text-xs font-semibold hover:bg-gray-50 transition cursor-pointer"
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg text-xs transition shadow active:scale-95 cursor-pointer disabled:opacity-50"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Inviting..." : "Register Reseller"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>

  );
}
