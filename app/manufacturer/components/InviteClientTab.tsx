import React, { useState } from "react";
import { 
  User, Mail, Key, ShieldCheck, Cpu, 
  Coins, Phone, MapPin, ArrowRight, ArrowLeft, 
  CheckCircle, AlertCircle, Sparkles, Loader2 
} from "lucide-react";
import { api } from "../../lib/api";
import { Product } from "../page";

interface InviteClientTabProps {
  products: Product[];
  addToast: (message: string) => void;
  setActiveTab: (tab: any) => void;
}

interface MachineConfig {
  totalCapacity: number;
  productPrice: number;
  location: string;
  machinePhoneNumber: string;
}

export default function InviteClientTab({ products, addToast, setActiveTab }: InviteClientTabProps) {
  const [step, setStep] = useState<1 | 2>(1);
  
  // Step 1: Client Info
  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [easebuzzKey, setEasebuzzKey] = useState("");
  const [easebuzzSalt, setEasebuzzSalt] = useState("");
  
  const [isValidating, setIsValidating] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [verificationError, setVerificationError] = useState("");

  // Step 2: Shared & Machine Configuration
  const [selectedProduct, setSelectedProduct] = useState("");
  const [numMachines, setNumMachines] = useState<number>(1);
  const [machines, setMachines] = useState<MachineConfig[]>([
    { totalCapacity: 100, productPrice: 0, location: "", machinePhoneNumber: "" }
  ]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Set default product if available
  React.useEffect(() => {
    if (products.length > 0 && !selectedProduct) {
      setSelectedProduct(products[0].id || "");
    }
  }, [products, selectedProduct]);

  // handle proceed / verify key & salt
  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim() || !clientEmail.trim() || !easebuzzKey.trim() || !easebuzzSalt.trim()) {
      setVerificationError("All client and Easebuzz fields are required.");
      return;
    }

    setIsValidating(true);
    setVerificationError("");
    setIsVerified(false);

    try {
      const res = await api.easebuzz.verifyCredentials({ key: easebuzzKey.trim(), salt: easebuzzSalt.trim() });
      if (res?.success) {
        setIsVerified(true);
        addToast("Easebuzz credentials verified successfully!");
      } else {
        setVerificationError(res?.message || "Verification failed. Please check your credentials.");
      }
    } catch (err: any) {
      setVerificationError(err?.message || "Invalid Easebuzz Key or Salt.");
    } finally {
      setIsValidating(false);
    }
  };

  // handle machine count change
  const handleNumMachinesChange = (val: number) => {
    const count = Math.max(1, Math.min(20, val)); // limit between 1 and 20
    setNumMachines(count);
    
    setMachines((prev) => {
      const next = [...prev];
      if (count > prev.length) {
        // add items
        for (let i = prev.length; i < count; i++) {
          next.push({
            totalCapacity: 100,
            productPrice: 0,
            location: "",
            machinePhoneNumber: ""
          });
        }
      } else if (count < prev.length) {
        // truncate items
        next.splice(count);
      }
      return next;
    });
  };

  const handleMachineChange = (index: number, field: keyof MachineConfig, value: any) => {
    setMachines((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], [field]: value };
      return next;
    });
  };

  const handleFinalSubmit = async () => {
    // validation
    if (!selectedProduct) {
      addToast("Please select a product.");
      return;
    }

    for (let i = 0; i < machines.length; i++) {
      const m = machines[i];
      if (m.totalCapacity <= 0) {
        addToast(`Machine ${i + 1} Capacity must be greater than 0.`);
        return;
      }
      if (m.productPrice <= 0) {
        addToast(`Machine ${i + 1} Price must be greater than 0.`);
        return;
      }
    }

    setIsSubmitting(true);
    try {
      await api.user.inviteClient({
        clientName: clientName.trim(),
        clientEmail: clientEmail.trim().toLowerCase(),
        easebuzzKey: easebuzzKey.trim(),
        easebuzzSalt: easebuzzSalt.trim(),
        productId: selectedProduct,
        machines: machines.map(m => ({
          totalCapacity: Number(m.totalCapacity),
          productPrice: Number(m.productPrice),
          location: m.location.trim(),
          machinePhoneNumber: m.machinePhoneNumber.trim()
        }))
      });

      addToast("Client invited and machines configured successfully!");
      // Reset
      setStep(1);
      setClientName("");
      setClientEmail("");
      setEasebuzzKey("");
      setEasebuzzSalt("");
      setIsVerified(false);
      setSelectedProduct(products[0]?.id || "");
      setNumMachines(1);
      setMachines([{ totalCapacity: 100, productPrice: 0, location: "", machinePhoneNumber: "" }]);
      
      // Go back to KYC status
      setActiveTab("kyc");
    } catch (err: any) {
      addToast(err?.message || "Failed to invite client and register machines.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Step Progress Tracker */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
        <div className="flex items-center justify-between max-w-lg mx-auto">
          {/* Step 1 Indicator */}
          <div className="flex flex-col items-center space-y-2">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold text-sm transition-all duration-300 ${
              step === 1 
                ? "bg-blue-600 text-white ring-4 ring-blue-100 shadow-md"
                : "bg-emerald-100 text-emerald-700"
            }`}>
              {isVerified ? <CheckCircle className="w-5 h-5" /> : "1"}
            </div>
            <span className={`text-xs font-semibold ${step === 1 ? "text-blue-600" : "text-gray-500"}`}>
              Client & Easebuzz Info
            </span>
          </div>

          {/* Connection Line */}
          <div className={`flex-1 h-0.5 mx-4 transition-all duration-300 ${
            isVerified ? "bg-emerald-500" : "bg-gray-200"
          }`} />

          {/* Step 2 Indicator */}
          <div className="flex flex-col items-center space-y-2">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold text-sm transition-all duration-300 ${
              step === 2 
                ? "bg-blue-600 text-white ring-4 ring-blue-100 shadow-md"
                : "bg-gray-100 text-gray-400"
            }`}>
              2
            </div>
            <span className={`text-xs font-semibold ${step === 2 ? "text-blue-600" : "text-gray-400"}`}>
              Vending Machine Setup
            </span>
          </div>
        </div>
      </div>

      {/* Step 1 Form */}
      {step === 1 && (
        <div className="bg-white rounded-2xl border border-gray-200 p-6 lg:p-8 shadow-sm space-y-6 animate-slide-in">
          <div>
            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-blue-600" />
              Client Information & Easebuzz Verification
            </h2>
            <p className="text-xs text-gray-500 mt-1">
              Provide client details and verify their Easebuzz submerchant credentials to proceed.
            </p>
          </div>

          <form onSubmit={handleVerify} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="relative">
                <label className="text-[10px] uppercase font-bold tracking-wider text-gray-400 mb-1.5 block">
                  Client Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    className="w-full bg-white border border-gray-300 rounded-xl pl-10 pr-3 py-2.5 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                    placeholder="Enter Client Name"
                    required
                  />
                </div>
              </div>

              <div className="relative">
                <label className="text-[10px] uppercase font-bold tracking-wider text-gray-400 mb-1.5 block">
                  Client Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="email"
                    value={clientEmail}
                    onChange={(e) => setClientEmail(e.target.value)}
                    className="w-full bg-white border border-gray-300 rounded-xl pl-10 pr-3 py-2.5 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                    placeholder="roshan@gmail.com"
                    required
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="relative">
                <label className="text-[10px] uppercase font-bold tracking-wider text-gray-400 mb-1.5 block">
                  Easebuzz Submerchant Key
                </label>
                <div className="relative">
                  <Key className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    value={easebuzzKey}
                    onChange={(e) => setEasebuzzKey(e.target.value)}
                    className="w-full bg-white border border-gray-300 rounded-xl pl-10 pr-3 py-2.5 text-sm font-mono text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                    placeholder="E.g., D9C36535FB"
                    required
                  />
                </div>
              </div>

              <div className="relative">
                <label className="text-[10px] uppercase font-bold tracking-wider text-gray-400 mb-1.5 block">
                  Easebuzz Submerchant Salt
                </label>
                <div className="relative">
                  <ShieldCheck className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="password"
                    value={easebuzzSalt}
                    onChange={(e) => setEasebuzzSalt(e.target.value)}
                    className="w-full bg-white border border-gray-300 rounded-xl pl-10 pr-3 py-2.5 text-sm font-mono text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                    placeholder="Enter Easebuzz Salt"
                    required
                  />
                </div>
              </div>
            </div>

            {verificationError && (
              <div className="flex items-center gap-2 text-xs text-red-600 bg-red-50 border border-red-100 rounded-xl p-3.5">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{verificationError}</span>
              </div>
            )}

            {isVerified && (
              <div className="flex items-center gap-2 text-xs text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-xl p-3.5">
                <CheckCircle className="w-4 h-4 shrink-0" />
                <span>Easebuzz credentials successfully validated! You can proceed to the next step.</span>
              </div>
            )}

            <div className="flex items-center justify-between border-t border-gray-150 pt-5 mt-6">
              <button
                type="button"
                onClick={() => setActiveTab("kyc")}
                className="px-4 py-2 border border-gray-300 hover:bg-gray-50 text-gray-700 text-xs font-semibold rounded-xl transition cursor-pointer"
              >
                Cancel
              </button>

              <div className="flex items-center gap-3">
                <button
                  type="submit"
                  disabled={isValidating}
                  className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold rounded-xl text-xs transition shadow active:scale-95 cursor-pointer"
                >
                  {isValidating && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  {isValidating ? "Validating..." : "Proceed & Verify"}
                </button>

                <button
                  type="button"
                  onClick={() => setStep(2)}
                  disabled={!isVerified}
                  className="flex items-center gap-1.5 px-5 py-2.5 bg-gray-900 hover:bg-black disabled:bg-gray-200 disabled:text-gray-400 text-white font-semibold rounded-xl text-xs transition shadow active:scale-95 cursor-pointer"
                >
                  Next <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Step 2 Form */}
      {step === 2 && (
        <div className="bg-white rounded-2xl border border-gray-200 p-6 lg:p-8 shadow-sm space-y-6 animate-slide-in">
          <div>
            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <Cpu className="w-5 h-5 text-blue-600" />
              Machine Configuration & Assignment
            </h2>
            <p className="text-xs text-gray-500 mt-1">
              Select product, specify machine count, and configure individual machine parameters.
            </p>
          </div>

          {/* Shared Settings Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 bg-gray-50 border border-gray-150 rounded-xl p-5 max-w-xl">
            <div>
              <label className="text-[10px] uppercase font-bold tracking-wider text-gray-500 mb-1.5 block">
                Assign Product (Shared)
              </label>
              <select
                value={selectedProduct}
                onChange={(e) => setSelectedProduct(e.target.value)}
                className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                required
              >
                <option value="">Select Product</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[10px] uppercase font-bold tracking-wider text-gray-500 mb-1.5 block">
                Number of Machines
              </label>
              <input
                type="number"
                min={1}
                max={20}
                value={numMachines}
                onChange={(e) => handleNumMachinesChange(parseInt(e.target.value) || 1)}
                className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-sm font-bold text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 text-center"
              />
            </div>
          </div>

          {/* Dynamic Machines Rows */}
          <div className="space-y-4">
            <p className="text-xs font-bold text-gray-700">Enter Details for Vending Machines:</p>
            
            <div className="space-y-4 max-h-[400px] overflow-y-auto pr-1">
              {machines.map((machine, idx) => (
                <div key={idx} className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm hover:border-blue-200 transition">
                  <div className="flex items-center gap-1.5 border-b border-gray-100 pb-2 mb-3">
                    <span className="w-5 h-5 rounded-full bg-blue-50 text-blue-600 text-[10px] font-black flex items-center justify-center">
                      {idx + 1}
                    </span>
                    <span className="text-xs font-bold text-gray-800">Machine {idx + 1} Details</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                      <label className="text-[9px] uppercase font-bold tracking-wider text-gray-400 mb-1 block">
                        Total Capacity
                      </label>
                      <input
                        type="number"
                        min={1}
                        value={machine.totalCapacity}
                        onChange={(e) => handleMachineChange(idx, "totalCapacity", parseInt(e.target.value) || 0)}
                        className="w-full bg-white border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs text-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
                        placeholder="E.g., 100"
                        required
                      />
                    </div>

                    <div>
                      <label className="text-[9px] uppercase font-bold tracking-wider text-gray-400 mb-1 block">
                        Product Price (₹)
                      </label>
                      <div className="relative">
                        <Coins className="w-3.5 h-3.5 absolute left-2 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                          type="number"
                          min={0.01}
                          step="0.01"
                          value={machine.productPrice || ""}
                          onChange={(e) => handleMachineChange(idx, "productPrice", parseFloat(e.target.value) || 0)}
                          className="w-full bg-white border border-gray-200 rounded-lg pl-7 pr-2.5 py-1.5 text-xs text-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
                          placeholder="Price in ₹"
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-[9px] uppercase font-bold tracking-wider text-gray-400 mb-1 block">
                        Machine Phone Number (Optional)
                      </label>
                      <div className="relative">
                        <Phone className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                          value={machine.machinePhoneNumber}
                          onChange={(e) => handleMachineChange(idx, "machinePhoneNumber", e.target.value)}
                          className="w-full bg-white border border-gray-200 rounded-lg pl-8 pr-2.5 py-1.5 text-xs text-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
                          placeholder="E.g., 9730704537"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-[9px] uppercase font-bold tracking-wider text-gray-400 mb-1 block">
                        Machine Location (Optional)
                      </label>
                      <div className="relative">
                        <MapPin className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                          value={machine.location}
                          onChange={(e) => handleMachineChange(idx, "location", e.target.value)}
                          className="w-full bg-white border border-gray-200 rounded-lg pl-8 pr-2.5 py-1.5 text-xs text-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
                          placeholder="E.g., Nagpur"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-between border-t border-gray-150 pt-5 mt-6">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="flex items-center gap-1.5 px-4 py-2 border border-gray-300 hover:bg-gray-50 text-gray-700 text-xs font-semibold rounded-xl transition cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back
            </button>

            <button
              type="button"
              onClick={handleFinalSubmit}
              disabled={isSubmitting}
              className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold rounded-xl text-xs transition shadow active:scale-95 cursor-pointer"
            >
              {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              {isSubmitting ? "Inviting & Configuring..." : "Invite Client & Assign Machines"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
