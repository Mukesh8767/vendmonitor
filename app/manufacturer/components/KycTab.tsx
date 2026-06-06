import React, { useState } from "react";
import { StatusBadge, Spinner } from "../../components/UI";
import { KYCUser } from "../page";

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
}

export default function KycTab({
  kycUsers,
  loading,
  handleCreateUser,
  setActiveTab,
}: KycTabProps) {
  const [regEmail, setRegEmail] = useState("");
  const [regFirstName, setRegFirstName] = useState("");
  const [regLastName, setRegLastName] = useState("");
  const [regRole, setRegRole] = useState<"Client" | "Reseller">("Client");

  const inp =
    "w-full bg-white border border-gray-300 rounded px-3 py-2 text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition font-medium";
  const sel =
    "w-full bg-white border border-gray-300 rounded px-3 py-2 text-sm text-gray-700 font-medium focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 cursor-pointer transition";

  const isKycCompleted = (status: string) =>
    /complete|verified|success/i.test(status);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regEmail.trim() || !regFirstName.trim() || !regLastName.trim()) {
      return;
    }
    await handleCreateUser(
      regFirstName.trim(),
      regLastName.trim(),
      regEmail.trim(),
      regRole
    );
    setRegEmail("");
    setRegFirstName("");
    setRegLastName("");
    setRegRole("Client");
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-xs font-semibold text-gray-500 uppercase">
            Total Profiles
          </p>
          <p className="text-2xl font-bold text-gray-900 mt-1">
            {kycUsers.length}
          </p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-xs font-semibold text-gray-500 uppercase">
            Completed
          </p>
          <p className="text-2xl font-bold text-emerald-600 mt-1">
            {kycUsers.filter((u) => isKycCompleted(u.kycProfileStatus)).length}
          </p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-xs font-semibold text-gray-500 uppercase">
            Not Completed
          </p>
          <p className="text-2xl font-bold text-red-600 mt-1">
            {kycUsers.filter((u) => !isKycCompleted(u.kycProfileStatus)).length}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_1.5fr] gap-6">
        <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm h-fit">
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100 rounded-xl p-4 mb-5 flex flex-col gap-2">
            <p className="text-xs font-bold text-blue-800">Looking for a guided setup?</p>
            <p className="text-[11px] leading-relaxed text-blue-600">
              Invite a new client, verify their Easebuzz credentials, and configure/assign multiple vending machines in a guided workflow.
            </p>
            <button
              type="button"
              onClick={() => setActiveTab("inviteClient")}
              className="mt-1.5 w-full py-2 bg-blue-600 hover:bg-blue-750 text-white font-bold rounded-lg text-[11px] transition shadow cursor-pointer text-center active:scale-95"
            >
              Start Invite Client Wizard
            </button>
          </div>

          <h2 className="text-base font-bold text-gray-900 border-b border-gray-150 pb-2 mb-4">
            Register a New User
          </h2>

          <form onSubmit={onSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] uppercase font-black tracking-widest text-gray-400 mb-1.5 block">
                  First Name
                </label>
                <input
                  value={regFirstName}
                  onChange={(e) => setRegFirstName(e.target.value)}
                  className={inp}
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
                  className={inp}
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
                className={inp}
                placeholder="user@domain.com"
                required
              />
            </div>
            <div>
              <label className="text-[10px] uppercase font-black tracking-widest text-gray-400 mb-1.5 block">
                Assigned Role
              </label>
              <select
                value={regRole}
                onChange={(e) => setRegRole(e.target.value as any)}
                className={sel}
              >
                <option value="Client">Client</option>
                <option value="Reseller">Reseller</option>
              </select>
            </div>
            <button
              type="submit"
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded text-xs transition shadow active:scale-95 cursor-pointer"
            >
              Register User
            </button>
          </form>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-sm h-fit">
          <div className="px-4 py-3 bg-gray-50 border-b border-gray-200">
            <h3 className="text-sm font-semibold text-gray-700">
              KYC Status Profiles
            </h3>
          </div>
          {loading ? (
            <Spinner />
          ) : (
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
                  {kycUsers.length > 0 ? (
                    kycUsers.map((u) => (
                      <tr key={u.email} className="hover:bg-gray-50">
                        <td className="px-4 py-3 font-semibold text-gray-900">
                          {u.firstName} {u.lastName}
                        </td>
                        <td className="px-4 py-3 text-sm text-blue-600">
                          {u.email}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600">
                          {u.role}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <StatusBadge status={u.kycProfileStatus || "Unknown"} />
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan={4}
                        className="px-4 py-10 text-center text-gray-400"
                      >
                        No users found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
