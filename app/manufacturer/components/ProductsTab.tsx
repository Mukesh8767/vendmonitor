import React, { useState } from "react";
import { Plus } from "lucide-react";
import { Spinner } from "../../components/UI";
import { Product, Machine } from "../page";

interface ProductsTabProps {
  products: Product[];
  machines: Machine[];
  loading: boolean;
  handleAddProduct: (name: string, description: string) => Promise<void>;
  handleDeleteProduct: (product: Product) => Promise<void>;
  addToast: (msg: string) => void;
}

export default function ProductsTab({
  products,
  machines,
  loading,
  handleAddProduct,
  handleDeleteProduct,
  addToast,
}: ProductsTabProps) {
  const [newProductName, setNewProductName] = useState("");
  const [newProductDesc, setNewProductDesc] = useState("");
  const [showProductModal, setShowProductModal] = useState(false);

  const inp =
    "w-full bg-white border border-gray-300 rounded px-3 py-2 text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition font-medium";

  const onAddSubmit = async () => {
    if (!newProductName.trim()) {
      addToast("Product name cannot be empty.");
      return;
    }
    await handleAddProduct(newProductName.trim(), newProductDesc.trim());
    setNewProductName("");
    setNewProductDesc("");
    setShowProductModal(false);
  };

  return (
    <>
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm text-gray-600 font-medium">Product inventory</p>
        <button
          onClick={() => setShowProductModal(true)}
          className="flex items-center gap-2 px-4 py-2 rounded bg-blue-600 text-white text-xs font-medium hover:bg-blue-700 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add Product
        </button>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        {loading ? (
          <Spinner />
        ) : (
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
              {products.length > 0 ? (
                products.map((p) => (
                  <tr key={p.id ?? p.name} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-semibold text-gray-900">
                      {p.name}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {p.description}
                    </td>
                    <td className="px-4 py-3 text-center font-medium text-gray-700">
                      {machines.filter((m) => m.product === p.name).length}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() => handleDeleteProduct(p)}
                        className="text-red-600 hover:text-red-700 text-xs font-medium cursor-pointer"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={4}
                    className="px-4 py-10 text-center text-gray-400"
                  >
                    No products found
                  </td>
                </tr>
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
              <input
                type="text"
                placeholder="Product name"
                value={newProductName}
                onChange={(e) => setNewProductName(e.target.value)}
                className={inp}
              />
              <textarea
                placeholder="Description"
                value={newProductDesc}
                onChange={(e) => setNewProductDesc(e.target.value)}
                className={inp + " resize-none"}
                rows={3}
              />
              <div className="flex gap-2">
                <button
                  onClick={() => setShowProductModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded text-gray-700 text-sm font-medium hover:bg-gray-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={onAddSubmit}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded text-sm font-medium hover:bg-blue-700 cursor-pointer"
                >
                  Add
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
