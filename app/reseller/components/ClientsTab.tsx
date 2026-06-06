import React, { useState, useEffect } from "react";
import { StatusBadge } from "../../components/UI";
import { Client } from "../page";

interface ClientsTabProps {
  clients: Client[];
  handleRegisterClient: (
    firstName: string,
    lastName: string,
    email: string,
    phone: string,
    company: string,
    location: string,
    status: "Active" | "Pending"
  ) => Promise<void>;
  startEditClient: (client: Client) => void;
  handleDeleteClient: (clientId: string) => Promise<void>;
  editingClientId: string | null;
  cancelClientEdit: () => void;
  // Form fields set from parent if editing
  initialClientData?: Client | null;
}

export default function ClientsTab({
  clients,
  handleRegisterClient,
  startEditClient,
  handleDeleteClient,
  editingClientId,
  cancelClientEdit,
  initialClientData,
}: ClientsTabProps) {
  const [newFirstName, setNewFirstName] = useState("");
  const [newLastName, setNewLastName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newCompany, setNewCompany] = useState("");
  const [newLocation, setNewLocation] = useState("");
  const [newStatus, setNewStatus] = useState<"Active" | "Pending">("Pending");

  const inputStyles =
    "bg-white border border-gray-300 rounded px-3 py-1.5 text-xs text-gray-700 font-medium placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-all";

  useEffect(() => {
    if (editingClientId && initialClientData) {
      setNewFirstName(initialClientData.firstName);
      setNewLastName(initialClientData.lastName);
      setNewEmail(initialClientData.email);
      setNewPhone(initialClientData.phone);
      setNewCompany(
        initialClientData.company === "—" ? "" : initialClientData.company
      );
      setNewLocation(
        initialClientData.location === "—" ? "" : initialClientData.location
      );
      setNewStatus(initialClientData.status);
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
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-[1.1fr_1fr] gap-6">
      {/* Form */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm space-y-4">
        <h2 className="text-base font-bold text-gray-900 border-b border-gray-150 pb-2">
          {editingClientId ? "Edit Client Profile" : "Register a New Client"}
        </h2>
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] uppercase font-black tracking-widest text-gray-400 mb-1.5 block">
                First Name
              </label>
              <input
                value={newFirstName}
                onChange={(e) => setNewFirstName(e.target.value)}
                className={inputStyles + " w-full"}
                placeholder="John"
              />
            </div>
            <div>
              <label className="text-[10px] uppercase font-black tracking-widest text-gray-400 mb-1.5 block">
                Last Name
              </label>
              <input
                value={newLastName}
                onChange={(e) => setNewLastName(e.target.value)}
                className={inputStyles + " w-full"}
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
              className={inputStyles + " w-full"}
              placeholder="john@client.com"
            />
          </div>
          <div>
            <label className="text-[10px] uppercase font-black tracking-widest text-gray-400 mb-1.5 block">
              Phone
            </label>
            <input
              value={newPhone}
              onChange={(e) => setNewPhone(e.target.value)}
              className={inputStyles + " w-full"}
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
                className={inputStyles + " w-full"}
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
                className={inputStyles + " w-full"}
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
              className={inputStyles + " w-full cursor-pointer"}
            >
              <option value="Active">Active</option>
              <option value="Pending">Pending</option>
            </select>
          </div>
          <div className="flex gap-3 flex-col sm:flex-row">
            {editingClientId && (
              <button
                type="button"
                onClick={handleCancelClick}
                className="w-full sm:w-auto px-4 py-2 border border-gray-300 rounded text-gray-700 text-xs font-semibold hover:bg-gray-50 transition cursor-pointer"
              >
                Cancel Edit
              </button>
            )}
            <button
              type="submit"
              className="w-full sm:w-auto py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded text-xs transition shadow active:scale-95 cursor-pointer"
            >
              {editingClientId ? "Save Changes" : "Register Client"}
            </button>
          </div>
        </form>
      </div>

      {/* List */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm space-y-4">
        <h2 className="text-base font-bold text-gray-900 border-b border-gray-150 pb-2 flex justify-between items-center">
          <span>Registered Clients</span>
          <span className="text-[11px] font-black text-blue-600 bg-blue-50 border border-blue-100 rounded px-2.5 py-0.5">
            Active
          </span>
        </h2>
        <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1 no-scrollbar">
          {clients.map((c) => (
            <div
              key={c.id}
              className="p-4 bg-gray-50 border border-gray-200 rounded-lg flex items-center justify-between gap-4"
            >
              <div>
                <p className="text-xs font-extrabold text-gray-900">
                  {c.firstName} {c.lastName}
                </p>
                <p className="text-[11px] font-medium text-gray-500 mt-1">
                  {c.company} — {c.location}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => startEditClient(c)}
                  className="px-3 py-1 bg-blue-100 hover:bg-blue-200 text-blue-700 font-semibold rounded text-xs transition cursor-pointer"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDeleteClient(c.id)}
                  className="px-3 py-1 bg-red-100 hover:bg-red-200 text-red-700 font-semibold rounded text-xs transition cursor-pointer"
                >
                  Delete
                </button>
              </div>
              <div className="text-right">
                <StatusBadge status={c.status} />
                <p className="text-[10px] text-gray-400 mt-1.5 font-bold uppercase">
                  {c.machinesAssigned} assigned
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
