"use client";

import React, { useState, useRef } from "react";
import { Upload, Trash2, Image, User, Phone, Mail, Shield } from "lucide-react";

interface ProfileTabProps {
  profileEmail: string;
  profileFirstName: string;
  setProfileFirstName: (val: string) => void;
  profileLastName: string;
  setProfileLastName: (val: string) => void;
  profileRole: string;
  profilePhone: string;
  setProfilePhone: (val: string) => void;
  profileLogo: string;
  setProfileLogo: (val: string) => void;
  isSavingProfile: boolean;
  handleUpdateProfile: (e: React.FormEvent) => Promise<void>;
}

export default function ProfileTab({
  profileEmail,
  profileFirstName,
  setProfileFirstName,
  profileLastName,
  setProfileLastName,
  profileRole,
  profilePhone,
  setProfilePhone,
  profileLogo,
  setProfileLogo,
  isSavingProfile,
  handleUpdateProfile,
}: ProfileTabProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setUploadError("Image size must be less than 5MB");
      return;
    }

    // Validate file type
    if (!file.type.startsWith("image/")) {
      setUploadError("Please select a valid image file");
      return;
    }

    setIsUploading(true);
    setUploadError(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Upload failed");
      }

      const data = await res.json();
      if (data.url) {
        setProfileLogo(data.url);
      } else {
        throw new Error("No URL returned from upload");
      }
    } catch (err: any) {
      setUploadError(err.message || "Failed to upload image.");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const removeLogo = () => {
    setProfileLogo("");
    setUploadError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="bg-white rounded-3xl p-8 shadow-2xl border-2 border-blue-50 relative overflow-hidden backdrop-blur-sm max-w-4xl mx-auto my-6">
      {/* Top accent bar */}
      <div
        className="absolute top-0 inset-x-0 h-1.5 rounded-t-3xl"
        style={{ background: "linear-gradient(90deg, #f97316, #3b82f6)" }}
      />

      <div className="mb-8">
        <h2 className="text-2xl font-black text-slate-900">Profile Settings</h2>
        <p className="text-sm text-slate-500 mt-1 font-medium">
          Manage your personal details and business branding.
        </p>
      </div>

      <form onSubmit={handleUpdateProfile} className="space-y-8">
        {/* Logo Section */}
        <div className="flex flex-col sm:flex-row items-center gap-6 p-6 bg-slate-50 rounded-2xl border border-slate-100 transition-all hover:shadow-inner">
          <div className="relative group w-28 h-28 rounded-2xl bg-white border border-slate-200 shadow-md flex items-center justify-center overflow-hidden flex-shrink-0">
            {profileLogo ? (
              <img
                src={profileLogo}
                alt="Logo Preview"
                className="w-full h-full object-contain p-2 transition-transform duration-300 group-hover:scale-105"
              />
            ) : (
              <div className="flex flex-col items-center justify-center text-slate-400">
                <Image className="w-10 h-10 stroke-[1.5]" />
                <span className="text-[10px] font-bold mt-1.5 uppercase tracking-wider text-slate-400">No Logo</span>
              </div>
            )}
            
            {isUploading && (
              <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-[2px] flex items-center justify-center">
                <div className="w-8 h-8 border-3 border-white border-t-transparent rounded-full animate-spin" />
              </div>
            )}
          </div>

          <div className="flex-1 text-center sm:text-left space-y-2">
            <h3 className="text-sm font-black text-slate-800">Business Logo</h3>
            <p className="text-xs text-slate-500 max-w-md font-medium leading-relaxed">
              Upload your company logo. This logo will be displayed on client dashboards, receipts, and generated materials. Recommended size: square, PNG/JPEG.
            </p>
            
            <div className="flex flex-wrap justify-center sm:justify-start gap-3 pt-2">
              <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-orange-50 border-2 border-orange-100 text-orange-600 text-xs font-black hover:bg-orange-100 active:scale-95 transition-all shadow-sm">
                <Upload className="w-3.5 h-3.5" />
                {profileLogo ? "Change Logo" : "Upload Logo"}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleFileChange}
                  disabled={isUploading}
                />
              </label>

              {profileLogo && (
                <button
                  type="button"
                  onClick={removeLogo}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-red-50 border-2 border-red-100 text-red-600 text-xs font-black hover:bg-red-100 active:scale-95 transition-all shadow-sm cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Remove
                </button>
              )}
            </div>

            {uploadError && (
              <p className="text-xs font-bold text-red-500 mt-1">{uploadError}</p>
            )}
          </div>
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Email Address */}
          <div className="space-y-1.5">
            <label className="text-xs font-black text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5" />
              Email Address
            </label>
            <input
              type="email"
              disabled
              value={profileEmail}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-sm text-slate-500 font-semibold cursor-not-allowed focus:outline-none"
            />
          </div>

          {/* Role */}
          <div className="space-y-1.5">
            <label className="text-xs font-black text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5" />
              Role
            </label>
            <input
              type="text"
              disabled
              value={profileRole}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-sm text-slate-500 font-semibold cursor-not-allowed focus:outline-none"
            />
          </div>

          {/* First Name */}
          <div className="space-y-1.5">
            <label className="text-xs font-black text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-blue-500" />
              First Name
            </label>
            <input
              type="text"
              required
              value={profileFirstName}
              onChange={(e) => setProfileFirstName(e.target.value)}
              placeholder="First Name"
              className="w-full bg-blue-50 border-2 border-blue-100 rounded-xl py-3 px-4 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-orange-400 focus:ring-4 focus:ring-orange-200 transition-all font-semibold"
            />
          </div>

          {/* Last Name */}
          <div className="space-y-1.5">
            <label className="text-xs font-black text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-blue-500" />
              Last Name
            </label>
            <input
              type="text"
              required
              value={profileLastName}
              onChange={(e) => setProfileLastName(e.target.value)}
              placeholder="Last Name"
              className="w-full bg-blue-50 border-2 border-blue-100 rounded-xl py-3 px-4 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-orange-400 focus:ring-4 focus:ring-orange-200 transition-all font-semibold"
            />
          </div>

          {/* Phone Number */}
          <div className="space-y-1.5 md:col-span-2">
            <label className="text-xs font-black text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-blue-500" />
              Phone Number
            </label>
            <input
              type="tel"
              value={profilePhone}
              onChange={(e) => setProfilePhone(e.target.value)}
              placeholder="e.g. 9890455177"
              className="w-full bg-blue-50 border-2 border-blue-100 rounded-xl py-3 px-4 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-orange-400 focus:ring-4 focus:ring-orange-200 transition-all font-semibold"
            />
          </div>
        </div>

        {/* Submit */}
        <div className="flex justify-end pt-4">
          <button
            type="submit"
            disabled={isSavingProfile || isUploading}
            className="px-8 py-3 rounded-xl font-black text-sm text-white tracking-wide shadow-lg active:scale-[0.98] transition-all disabled:opacity-60 disabled:scale-100 disabled:pointer-events-none cursor-pointer flex items-center justify-center gap-2"
            style={{
              background:
                "linear-gradient(135deg, #ce935f 0%, #cb8d55 100%)",
            }}
          >
            {isSavingProfile ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              "Save Changes"
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
