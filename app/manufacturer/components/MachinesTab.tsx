import React, { useState } from "react";
import { Plus, Trash2, Upload, Edit3, Download } from "lucide-react";
import { StatusBadge, Spinner } from "../../components/UI";
import { Machine, Product } from "../page";

interface UserDropdownItem {
  id: string;
  name: string;
  role: string;
}

interface MachinesTabProps {
  machines: Machine[];
  products: Product[];
  usersDropdownList: UserDropdownItem[];
  loading: boolean;
  profileKey: string;
  profileSalt: string;
  qrLoadingId: string | null;
  handleDownloadQr: (machineId: string, price: number) => Promise<void>;
  handleDeleteMachine: (machine: Machine) => Promise<void>;
  handleCreateMachines: (
    qty: number,
    userId: string,
    prodId: string
  ) => Promise<void>;
  handleCSVImport: (file: File) => Promise<void>;
  saveMachineEdits: (
    machineId: string,
    price: number,
    capacity: number,
    location: string,
    machinePhoneNumber: string
  ) => Promise<void>;
  addToast: (msg: string) => void;
}

export default function MachinesTab({
  machines,
  products,
  usersDropdownList,
  loading,
  profileKey,
  profileSalt,
  qrLoadingId,
  handleDownloadQr,
  handleDeleteMachine,
  handleCreateMachines,
  handleCSVImport,
  saveMachineEdits,
  addToast,
}: MachinesTabProps) {
  const assignedToResellerCount = machines.filter(
    (m) => m.resellerName && m.resellerName !== "—" && m.resellerName !== "N/A" && m.resellerName.trim() !== ""
  ).length;

  const assignedToClientMachines = machines.filter(
    (m) => m.clientName && m.clientName !== "—" && m.clientName !== "N/A" && m.clientName.trim() !== ""
  );

  const onlineMachinesCount = machines.filter((m) => m.status === "ONLINE").length;

  const [showMachineModal, setShowMachineModal] = useState(false);
  const [machineModalTab, setMachineModalTab] = useState<"manual" | "csv">(
    "manual"
  );
  const [newMachineQuantity, setNewMachineQuantity] = useState(1);
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [csvDragActive, setCsvDragActive] = useState(false);
  const [csvFileName, setCsvFileName] = useState("");

  const [selectedRegUserId, setSelectedRegUserId] = useState<string>("");
  const [selectedRegProductId, setSelectedRegProductId] = useState<string>("");

  /* Machine edit states */
  const [selectedMachine, setSelectedMachine] = useState<Machine | null>(null);
  const [editPrice, setEditPrice] = useState(0);
  const [editCapacity, setEditCapacity] = useState(0);
  const [editLocation, setEditLocation] = useState("");
  const [editMachinePhoneNumber, setEditMachinePhoneNumber] = useState("");

  const csvTemplate =
    "Product,Quantity,Partner Role,Partner Name,Price,Capacity\nNapkin,1,reseller,John Reseller,10.00,25\n";

  const inp =
    "w-full bg-white border border-gray-300 rounded px-3 py-2 text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition font-medium";
  const sel =
    "w-full bg-white border border-gray-300 rounded px-3 py-2 text-sm text-gray-700 font-medium focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 cursor-pointer transition";

  const onCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newMachineQuantity < 1) return;
    await handleCreateMachines(
      newMachineQuantity,
      selectedRegUserId,
      selectedRegProductId
    );
    setShowMachineModal(false);
    setNewMachineQuantity(1);
    setSelectedRegUserId("");
    setSelectedRegProductId("");
  };

  const onCSVImportClick = async () => {
    if (!csvFile) {
      addToast("Please select a CSV file.");
      return;
    }
    await handleCSVImport(csvFile);
    setShowMachineModal(false);
    setCsvFile(null);
    setCsvFileName("");
  };

  const startEditMachine = (m: Machine) => {
    setSelectedMachine(m);
    setEditPrice(m.price);
    setEditCapacity(m.totalCapacity);
    setEditLocation(m.location ?? "");
    setEditMachinePhoneNumber(m.machinePhoneNumber ?? "");
  };

  const onSaveEditsClick = async () => {
    if (!selectedMachine) return;
    await saveMachineEdits(
      selectedMachine.id ?? selectedMachine.nameId,
      editPrice,
      editCapacity,
      editLocation,
      editMachinePhoneNumber
    );
    setSelectedMachine(null);
  };

  return (
    <>
      {/* Metrics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
          <p className="text-xs font-semibold text-gray-500 uppercase">
            Total Machines
          </p>
          <p className="text-2xl font-bold text-gray-900 mt-1">
            {machines.length}
          </p>
          <p className="text-xs text-gray-600 mt-1">{onlineMachinesCount} online</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
          <p className="text-xs font-semibold text-gray-500 uppercase">
            Assigned to Resellers
          </p>
          <p className="text-2xl font-bold text-blue-600 mt-1">
            {assignedToResellerCount}
          </p>
          <p className="text-xs text-gray-600 mt-1">In reseller stock</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
          <p className="text-xs font-semibold text-gray-500 uppercase">
            Assigned to Clients
          </p>
          <p className="text-2xl font-bold text-emerald-600 mt-1">
            {assignedToClientMachines.length}
          </p>
          <p className="text-xs text-gray-600 mt-1">Dispensing in client sites</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
          <p className="text-xs font-semibold text-gray-500 uppercase">
            Online Status
          </p>
          <p className="text-2xl font-bold text-indigo-600 mt-1">
            {onlineMachinesCount}
          </p>
          <p className="text-xs text-gray-600 mt-1">Active heartbeats</p>
        </div>
      </div>

      <div className="flex items-center justify-between mb-4">
        <p className="text-sm text-gray-600 font-medium">
          Machine inventory ({assignedToClientMachines.length} units)
        </p>
        <button
          onClick={() => {
            setMachineModalTab("manual");
            setShowMachineModal(true);
          }}
          className="flex items-center gap-2 px-4 py-2 rounded bg-blue-600 text-white text-xs font-medium hover:bg-blue-700 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Register Machine
        </button>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        {loading ? (
          <Spinner />
        ) : (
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
                {assignedToClientMachines.length > 0 ? (
                  assignedToClientMachines.map((m) => (
                    <tr key={m.id ?? m.nameId} className="hover:bg-gray-50">
                      <td className="px-4 py-3 font-semibold text-blue-600">
                        {m.nameId}
                      </td>
                      <td className="px-4 py-3 font-semibold text-orange-600">
                        ₹{m.price.toFixed(2)}
                      </td>
                      <td className="px-4 py-3 text-center text-gray-700">
                        {m.totalCapacity}
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-700">
                        <div>{m.location || "N/A"}</div>
                        {m.machinePhoneNumber && (
                          <div className="text-[10px] text-gray-400 mt-0.5 font-mono">{m.machinePhoneNumber}</div>
                        )}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <StatusBadge status={m.status} />
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-600">
                        {m.resellerName}
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-600">
                        {m.clientName}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            onClick={() => startEditMachine(m)}
                            className="text-blue-600 hover:text-blue-800 text-xs font-semibold cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5 inline mr-1" />
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteMachine(m)}
                            className="text-red-600 hover:text-red-800 text-xs font-semibold cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5 inline mr-1" />
                            Delete
                          </button>
                           <button
                             onClick={() =>
                               handleDownloadQr(m.id ?? m.nameId, m.price)
                             }
                             disabled={qrLoadingId === (m.id ?? m.nameId)}
                             className="text-amber-600 hover:text-amber-800 text-xs font-semibold disabled:opacity-50 inline-flex items-center gap-1 cursor-pointer active:scale-95 transition"
                           >
                             {qrLoadingId === (m.id ?? m.nameId) ? (
                               <div className="w-3.5 h-3.5 border-2 border-amber-600 border-t-transparent rounded-full animate-spin" />
                             ) : (
                               <>
                                 <Download className="w-3.5 h-3.5" />
                                 <span>QR</span>
                               </>
                             )}
                           </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={8}
                      className="px-4 py-10 text-center text-gray-400"
                    >
                      No assigned machines found
                    </td>
                  </tr>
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
            <p className="text-sm font-semibold text-gray-900">
              Edit Machine: {selectedMachine.nameId}
            </p>
            <button
              onClick={() => setSelectedMachine(null)}
              className="text-gray-500 text-xs font-semibold hover:text-gray-700 cursor-pointer"
            >
              Cancel
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="text-xs font-semibold text-gray-700">Price (₹)</label>
              <input
                type="number"
                value={editPrice}
                onChange={(e) => setEditPrice(Number(e.target.value))}
                className={inp}
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-700">Capacity</label>
              <input
                type="number"
                value={editCapacity}
                onChange={(e) => setEditCapacity(Number(e.target.value))}
                className={inp}
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-700">Location</label>
              <input
                type="text"
                placeholder="e.g. Office, Mall, Campus"
                value={editLocation}
                onChange={(e) => setEditLocation(e.target.value)}
                className={inp}
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-700">Phone Number</label>
              <input
                type="text"
                placeholder="e.g. +919999999999"
                value={editMachinePhoneNumber}
                onChange={(e) => setEditMachinePhoneNumber(e.target.value)}
                className={inp}
              />
            </div>
          </div>
          <div className="mt-4 flex justify-end gap-2">
            <button
              onClick={() => setSelectedMachine(null)}
              className="px-4 py-2 rounded border border-gray-200 bg-white text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={onSaveEditsClick}
              className="px-4 py-2 rounded bg-blue-600 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
            >
              Save Changes
            </button>
          </div>
        </div>
      )}

      {/* Register machine modal */}
      {showMachineModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-start justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-2xl rounded-2xl bg-white shadow-2xl ring-1 ring-black/10 overflow-hidden my-8">
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
              <div>
                <p className="text-lg font-semibold text-gray-900">
                  Register Machines
                </p>
                <p className="text-sm text-gray-500">
                  Create machines manually or import via CSV.
                </p>
              </div>
              <button
                onClick={() => setShowMachineModal(false)}
                className="text-gray-500 hover:text-gray-900 text-xs font-semibold cursor-pointer"
              >
                Close
              </button>
            </div>

            <div className="flex border-b border-gray-200">
              {(["manual", "csv"] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setMachineModalTab(tab)}
                  className={`flex-1 py-3 text-sm font-semibold transition cursor-pointer ${
                    machineModalTab === tab
                      ? "border-b-2 border-blue-600 text-blue-600"
                      : "text-gray-500 hover:text-gray-700"
                  }`}
                >
                  {tab === "manual" ? "Manual Entry" : "CSV Bulk Import"}
                </button>
              ))}
            </div>

            <div className="p-6">
              {machineModalTab === "manual" ? (
                <form onSubmit={onCreateSubmit} className="space-y-4">
                  <label className="block space-y-2 text-sm text-gray-600">
                    <span className="font-medium">Quantity</span>
                    <input
                      type="number"
                      min={1}
                      value={newMachineQuantity}
                      onChange={(e) => setNewMachineQuantity(Number(e.target.value))}
                      className={inp}
                    />
                  </label>
                  <label className="block space-y-2 text-sm text-gray-600">
                    <span className="font-medium">Assign to User</span>
                    <select
                      value={selectedRegUserId}
                      onChange={(e) => setSelectedRegUserId(e.target.value)}
                      className={sel}
                    >
                      <option value="">
                        Select User (Optional - Assigns to Self)
                      </option>
                      {usersDropdownList.map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.name}
                        </option>
                      ))}
                    </select>
                    <p className="text-xs text-gray-400">
                      Select the Reseller or Client to assign these machines to.
                    </p>
                  </label>
                  <label className="block space-y-2 text-sm text-gray-600">
                    <span className="font-medium">Select Product</span>
                    <select
                      value={selectedRegProductId}
                      onChange={(e) => setSelectedRegProductId(e.target.value)}
                      className={sel}
                    >
                      <option value="">Select Product (Optional)</option>
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                    <p className="text-xs text-gray-400">
                      Select the product this machine will dispense.
                    </p>
                  </label>
                  <div className="flex gap-2 justify-end">
                    <button
                      type="button"
                      onClick={() => setShowMachineModal(false)}
                      className="px-4 py-2 border border-gray-300 rounded text-sm font-medium text-gray-700 hover:bg-gray-50 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-blue-600 rounded text-sm font-semibold text-white hover:bg-blue-700 cursor-pointer"
                    >
                      Create Machines
                    </button>
                  </div>
                </form>
              ) : (
                <div className="space-y-4">
                  <div
                    className={`border-2 border-dashed rounded-xl p-8 text-center transition ${
                      csvDragActive
                        ? "border-blue-500 bg-blue-50"
                        : "border-gray-300 bg-white"
                    }`}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setCsvDragActive(true);
                    }}
                    onDragLeave={() => setCsvDragActive(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setCsvDragActive(false);
                      const f = e.dataTransfer.files[0];
                      if (f) {
                        setCsvFile(f);
                        setCsvFileName(f.name);
                      }
                    }}
                  >
                    <Upload className="mx-auto h-9 w-9 text-blue-500" />
                    <p className="mt-3 text-sm font-semibold text-gray-800">
                      Drag and drop a CSV file
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      or browse to upload
                    </p>
                    <label className="mt-3 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-600 text-white text-xs font-semibold cursor-pointer hover:bg-blue-700">
                      Browse
                      <input
                        type="file"
                        accept=".csv,text/csv"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) {
                            setCsvFile(f);
                            setCsvFileName(f.name);
                          }
                        }}
                      />
                    </label>
                    {csvFileName && (
                      <p className="mt-2 text-xs text-gray-500">
                        Selected: <strong>{csvFileName}</strong>
                      </p>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2 items-center text-xs text-gray-500">
                    <a
                      href={`data:text/csv;charset=utf-8,${encodeURIComponent(
                        csvTemplate
                      )}`}
                      download="machine-import-template.csv"
                      className="inline-flex items-center gap-2 px-3 py-2 rounded-full bg-gray-100 hover:bg-gray-200"
                    >
                      Download template
                    </a>
                    <button
                      type="button"
                      onClick={() =>
                        navigator.clipboard
                          .writeText(csvTemplate)
                          .then(() => addToast("Template copied!"))
                      }
                      className="inline-flex items-center gap-2 px-3 py-2 rounded-full bg-gray-100 hover:bg-gray-200 cursor-pointer"
                    >
                      Copy template
                    </button>
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowMachineModal(false)}
                      className="px-4 py-2 rounded border border-gray-300 text-sm text-gray-700 hover:bg-gray-50 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={onCSVImportClick}
                      className="px-4 py-2 rounded bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 cursor-pointer"
                    >
                      Import CSV
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
