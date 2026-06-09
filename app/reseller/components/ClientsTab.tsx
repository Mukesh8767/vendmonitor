import React, { useState, useEffect } from "react";
import { Plus, Trash2, X, ChevronLeft, ChevronRight } from "lucide-react";
import { StatusBadge } from "../../components/UI";
import { Client } from "../page";

interface ClientsTabProps {
  clients: Client[];
  totalClientsCount: number;
  clientPage: number;
  setClientPage: (page: number) => void;
  clientPageSize: number;
  setClientPageSize: (size: number) => void;
  handleRegisterClient: (
    firstName: string,
    lastName: string,
    email: string,
    phone: string,
    company: string,
    location: string,
    status: "Active" | "Pending"
  ) => Promise<void>;
  handleDeleteClient: (clientId: string) => Promise<void>;
  editingClientId: string | null;
  cancelClientEdit: () => void;
  // Form fields set from parent if editing
  initialClientData?: Client | null;
}

export default function ClientsTab({
  clients,
  totalClientsCount,
  clientPage,
  setClientPage,
  clientPageSize,
  setClientPageSize,
  handleRegisterClient,
  handleDeleteClient,
  editingClientId,
  cancelClientEdit,
  initialClientData,
}: ClientsTabProps) {
  const [showModal, setShowModal] = useState(false);

  const [newFirstName, setNewFirstName] = useState("");
  const [newLastName, setNewLastName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newCompany, setNewCompany] = useState("");
  const [newLocation, setNewLocation] = useState("");
  const [newStatus, setNewStatus] = useState<"Active" | "Pending">("Pending");

  const inputStyles =
    "bg-white border border-gray-300 rounded px-3 py-1.5 text-xs text-gray-700 font-medium placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-all w-full";
  const selectStyles =
    "bg-white border border-gray-300 rounded px-3 py-1.5 text-xs text-gray-700 font-medium focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 cursor-pointer transition-all w-full";

  useEffect(() => {
    if (editingClientId && initialClientData) {
      setNewFirstName(initialClientData.firstName);
      setNewLastName(initialClientData.lastName);
      setNewEmail(initialClientData.email);
      setNewPhone(initialClientData.phone);
      setNewCompany(
        initialClientData.company === "—" || initialClientData.company === "N/A" ? "" : initialClientData.company
      );
      setNewLocation(
        initialClientData.location === "—" || initialClientData.location === "N/A" ? "" : initialClientData.location
      );
      setNewStatus(initialClientData.status);
      setShowModal(true);
    } else {
      setNewFirstName("");
      setNewLastName("");
      setNewEmail("");
      setNewPhone("");
      setNewCompany("");
      setNewLocation("");
      setNewStatus("Pending");
    }
  }, [editingClientId, initialClientData]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFirstName.trim() || !newEmail.trim()) return;

    await handleRegisterClient(
      newFirstName.trim(),
      newLastName.trim(),
      newEmail.trim(),
      newPhone.trim(),
      newCompany.trim(),
      newLocation.trim(),
      newStatus
    );

    setShowModal(false);
    if (!editingClientId) {
      setNewFirstName("");
      setNewLastName("");
      setNewEmail("");
      setNewPhone("");
      setNewCompany("");
      setNewLocation("");
      setNewStatus("Pending");
    }
  };

  const handleCancelClick = () => {
    cancelClientEdit();
    setNewFirstName("");
    setNewLastName("");
    setNewEmail("");
    setNewPhone("");
    setNewCompany("");
    setNewLocation("");
    setNewStatus("Pending");
    setShowModal(false);
  };

  const totalPages = Math.max(1, Math.ceil(totalClientsCount / clientPageSize));

  return (
    <div className="space-y-4">
      {/* Header bar with total and Register Button */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-600 font-semibold">
            Registered Clients ({totalClientsCount} total)
          </p>
        </div>
        <button
          onClick={() => {
            cancelClientEdit();
            setShowModal(true);
          }}
          className="flex items-center gap-2 px-4 py-2 rounded bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow transition active:scale-95 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Register Client
        </button>
      </div>

      {/* Client List Table */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-100 border-b border-gray-200">
              <tr className="text-[11px] font-semibold text-gray-700 uppercase tracking-wide">
                <th className="px-4 py-3 text-left">Client Name</th>
                <th className="px-4 py-3 text-left">Company &amp; Location</th>
                <th className="px-4 py-3 text-left">Contact Info</th>
                <th className="px-4 py-3 text-center">Status</th>
                <th className="px-4 py-3 text-center">Machines Assigned</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {clients.length > 0 ? (
                clients.map((c) => (
                  <tr key={c.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 font-semibold text-gray-900">
                      {c.firstName} {c.lastName}
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-600">
                      <div className="font-semibold text-gray-800">{c.company || "N/A"}</div>
                      <div className="text-gray-400 mt-0.5">{c.location || "N/A"}</div>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-600">
                      <div className="font-mono text-gray-800">{c.email}</div>
                      {c.phone && <div className="text-gray-400 mt-0.5 font-mono">{c.phone}</div>}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <StatusBadge status={c.status} />
                    </td>
                    <td className="px-4 py-3 text-center font-bold text-blue-600">
                      {c.machinesAssigned}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          onClick={() => {
                            if (window.confirm(`Are you sure you want to delete client ${c.firstName}?`)) {
                              handleDeleteClient(c.id);
                            }
                          }}
                          className="px-2.5 py-1 bg-red-50 hover:bg-red-100 text-red-600 font-semibold rounded text-xs transition cursor-pointer flex items-center gap-1"
                        >
                          <Trash2 className="w-3 h-3" />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-gray-400">
                    No clients registered
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
        <div className="px-4 py-3 bg-gray-50 border-t border-gray-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-gray-500">
          <div className="flex items-center gap-2">
            <span>Show</span>
            <select
              value={clientPageSize}
              onChange={(e) => {
                setClientPageSize(Number(e.target.value));
                setClientPage(0); // reset page to 0
              }}
              className="border border-gray-300 rounded px-1.5 py-1 text-xs bg-white cursor-pointer font-semibold text-gray-700"
            >
              {[5, 10, 20, 50].map((size) => (
                <option key={size} value={size}>{size}</option>
              ))}
            </select>
            <span>entries</span>
          </div>

          <div className="flex items-center gap-4 self-center">
            <button
              disabled={clientPage === 0}
              onClick={() => setClientPage(clientPage - 1)}
              className="p-1 rounded border border-gray-300 bg-white hover:bg-gray-100 text-gray-600 disabled:opacity-40 disabled:hover:bg-white cursor-pointer transition flex items-center justify-center"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="font-medium">
              Page {clientPage + 1} of {totalPages}
            </span>
            <button
              disabled={clientPage >= totalPages - 1}
              onClick={() => setClientPage(clientPage + 1)}
              className="p-1 rounded border border-gray-300 bg-white hover:bg-gray-100 text-gray-600 disabled:opacity-40 disabled:hover:bg-white cursor-pointer transition flex items-center justify-center"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* PopUp Registration Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-center justify-center p-4">
          {/* Backdrop click to close */}
          <div className="fixed inset-0 animate-fade-in" onClick={handleCancelClick} />

          <div className="relative bg-white rounded-xl max-w-lg w-full shadow-2xl border border-gray-100 overflow-hidden z-10 animate-scale-in">
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
              <h2 className="text-base font-bold text-gray-900">
                {editingClientId ? "Edit Client Profile" : "Register a New Client"}
              </h2>
              <button
                onClick={handleCancelClick}
                className="text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={onSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] uppercase font-black tracking-widest text-gray-400 mb-1.5 block">
                    First Name
                  </label>
                  <input
                    value={newFirstName}
                    onChange={(e) => setNewFirstName(e.target.value)}
                    className={inputStyles}
                    placeholder="John"
                    required
                  />
                </div>
                <div>
                  <label className="text-[10px] uppercase font-black tracking-widest text-gray-400 mb-1.5 block">
                    Last Name
                  </label>
                  <input
                    value={newLastName}
                    onChange={(e) => setNewLastName(e.target.value)}
                    className={inputStyles}
                    placeholder="Doe"
                  />
                </div>
              </div>
              <div>
                <label className="text-[10px] uppercase font-black tracking-widest text-gray-400 mb-1.5 block">
                  Email
                </label>
                <input
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  type="email"
                  className={inputStyles}
                  placeholder="john@client.com"
                  required
                />
              </div>
              <div>
                <label className="text-[10px] uppercase font-black tracking-widest text-gray-400 mb-1.5 block">
                  Phone
                </label>
                <input
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  className={inputStyles}
                  placeholder="+91 XXXXX XXXXX"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] uppercase font-black tracking-widest text-gray-400 mb-1.5 block">
                    Company
                  </label>
                  <input
                    value={newCompany}
                    onChange={(e) => setNewCompany(e.target.value)}
                    className={inputStyles}
                    placeholder="Merchant Inc."
                  />
                </div>
                <div>
                  <label className="text-[10px] uppercase font-black tracking-widest text-gray-400 mb-1.5 block">
                    Location
                  </label>
                  <input
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    className={inputStyles}
                    placeholder="Nagpur"
                  />
                </div>
              </div>
              <div>
                <label className="text-[10px] uppercase font-black tracking-widest text-gray-400 mb-1.5 block">
                  Status
                </label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value as any)}
                  className={selectStyles}
                >
                  <option value="Active">Active</option>
                  <option value="Pending">Pending</option>
                </select>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  type="button"
                  onClick={handleCancelClick}
                  className="flex-1 py-2 border border-gray-300 rounded text-gray-700 text-xs font-semibold hover:bg-gray-50 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded text-xs transition shadow active:scale-95 cursor-pointer"
                >
                  {editingClientId ? "Save Changes" : "Register Client"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
