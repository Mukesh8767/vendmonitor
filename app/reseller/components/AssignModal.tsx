"use client";
import React, { useEffect, useState } from "react";
import { api, getItems } from "../../lib/api";
import { Client } from "../page";

interface AssignModalProps {
  showAssignModal: boolean;
  setShowAssignModal: (show: boolean) => void;
  assignClientId: string;
  setAssignClientId: (val: string) => void;
  assignQuantity: number;
  setAssignQuantity: (val: number) => void;
  assignPrice: number;
  setAssignPrice: (val: number) => void;
  assignStockCapacity: number;
  setAssignStockCapacity: (val: number) => void;
  // New product selection props
  assignProductId: string;
  setAssignProductId: (val: string) => void;
  clients: Client[];
  availableCount: number;
  handleAssignToClient: () => Promise<void>;
}

export default function AssignModal({
  showAssignModal,
  setShowAssignModal,
  assignClientId,
  setAssignClientId,
  assignQuantity,
  setAssignQuantity,
  assignPrice,
  setAssignPrice,
  assignStockCapacity,
  setAssignStockCapacity,
  // New product selection props
  assignProductId,
  setAssignProductId,
  clients,
  availableCount,
  handleAssignToClient,
}: AssignModalProps) {
  if (!showAssignModal) return null;

  const selectStyles =
    "bg-white border border-gray-300 rounded px-3 py-1.5 text-xs text-gray-700 font-medium focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 cursor-pointer transition-all";
  const inputStyles =
    "bg-white border border-gray-300 rounded px-3 py-1.5 text-xs text-gray-700 font-medium placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-all";

  // New state for product selection
  const [productList, setProductList] = useState<any[]>([]);

  // Load products when modal opens
  useEffect(() => {
    if (!showAssignModal) return;
    api.product
      .list()
      .then((res) => {
        const items = getItems<any>(res);
        setProductList(items);
      })
      .catch(() => {
        // ignore errors silently
      });
  }, [showAssignModal]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-white rounded-lg max-w-md w-full border border-gray-200 shadow-lg p-6">
        <div className="mb-4">
          <h3 className="text-base font-bold text-gray-900">
            Assign Machines to Client
          </h3>
          <p className="text-xs text-gray-500 mt-1">
            Select a client and quantity to assign available machines.
          </p>
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-gray-700 uppercase block mb-2">
              Select Client
            </label>
            <select
              value={assignClientId}
              onChange={(e) => setAssignClientId(e.target.value)}
              className={selectStyles + " w-full"}
            >
              <option value="">Choose a client...</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.firstName} {c.lastName} — {c.company}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-700 uppercase block mb-2">
              Select Product
            </label>
            <select
              value={assignProductId}
              onChange={(e) => setAssignProductId(e.target.value)}
              className={selectStyles + " w-full"}
            >
              <option value="">Choose a product...</option>
              {productList.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-700 uppercase block mb-2">
              Total Quantity
            </label>
            <input
              type="number"
              min={1}
              max={availableCount}
              value={assignQuantity}
              onChange={(e) =>
                setAssignQuantity(
                  Math.max(
                    1,
                    Math.min(availableCount, parseInt(e.target.value) || 1)
                  )
                )
              }
              className={inputStyles + " w-full"}
            />
            <p className="text-[10px] text-gray-500 mt-1">
              {availableCount} machine(s) available to assign
            </p>
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-700 uppercase block mb-2">
              Price per Machine
            </label>
            <input
              type="number"
              min={0.1}
              step={0.1}
              value={assignPrice}
              onChange={(e) =>
                setAssignPrice(Math.max(0.1, parseFloat(e.target.value) || 0.1))
              }
              className={inputStyles + " w-full"}
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-700 uppercase block mb-2">
              Stock Capacity
            </label>
            <input
              type="number"
              min={1}
              value={assignStockCapacity}
              onChange={(e) =>
                setAssignStockCapacity(Math.max(1, parseInt(e.target.value) || 1))
              }
              className={inputStyles + " w-full"}
            />
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button
            type="button"
            onClick={() => setShowAssignModal(false)}
            className="flex-1 py-2 rounded border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 text-xs font-semibold transition cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleAssignToClient}
            className="flex-1 py-2 rounded bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition cursor-pointer"
          >
            Assign Now
          </button>
        </div>
      </div>
    </div>
  );
}
