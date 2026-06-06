import React from "react";

interface ProfileTabProps {
  profileEmail: string;
  profileFirstName: string;
  setProfileFirstName: (val: string) => void;
  profileLastName: string;
  setProfileLastName: (val: string) => void;
  profileRole: string;
  profilePhone: string;
  setProfilePhone: (val: string) => void;
  profileKey: string;
  setProfileKey: (val: string) => void;
  profileSalt: string;
  setProfileSalt: (val: string) => void;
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
  profileKey,
  setProfileKey,
  profileSalt,
  setProfileSalt,
  isSavingProfile,
  handleUpdateProfile,
}: ProfileTabProps) {
  return (
    <div className="bg-white rounded-3xl p-8 shadow-2xl border-2 border-blue-50 relative overflow-hidden backdrop-blur-sm max-w-5xl mx-auto my-6">
      {/* Top accent bar */}
      <div
        className="absolute top-0 inset-x-0 h-1.5 rounded-t-3xl"
        style={{ background: "linear-gradient(90deg, #f97316, #3b82f6)" }}
      />

      <div className="mb-6">
        <h2 className="text-2xl font-black text-slate-900">Profile</h2>
        <p className="text-sm text-slate-500 mt-1 font-medium">
          Update your account credentials and keys
        </p>
      </div>

      <form onSubmit={handleUpdateProfile} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Email Address */}
          <div className="space-y-1.5">
            <label className="text-xs font-black text-slate-500 uppercase tracking-wider block">
              Email Address
            </label>
            <input
              type="email"
              disabled
              value={profileEmail}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-sm text-slate-500 font-semibold cursor-not-allowed focus:outline-none"
            />
          </div>

          {/* First Name */}
          <div className="space-y-1.5">
            <label className="text-xs font-black text-slate-700 uppercase tracking-wider block">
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
            <label className="text-xs font-black text-slate-700 uppercase tracking-wider block">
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

          {/* Role */}
          <div className="space-y-1.5">
            <label className="text-xs font-black text-slate-500 uppercase tracking-wider block">
              Role
            </label>
            <input
              type="text"
              disabled
              value={profileRole}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-sm text-slate-500 font-semibold cursor-not-allowed focus:outline-none"
            />
          </div>

          {/* Phone Number */}
          <div className="space-y-1.5">
            <label className="text-xs font-black text-slate-700 uppercase tracking-wider block">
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

          {/* Key */}
          <div className="space-y-1.5">
            <label className="text-xs font-black text-slate-700 uppercase tracking-wider block">
              Key
            </label>
            <input
              type="text"
              value={profileKey}
              onChange={(e) => setProfileKey(e.target.value)}
              placeholder="Easebuzz Merchant Key"
              className="w-full bg-blue-50 border-2 border-blue-100 rounded-xl py-3 px-4 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-orange-400 focus:ring-4 focus:ring-orange-200 transition-all font-semibold"
            />
          </div>

          {/* Salt */}
          <div className="space-y-1.5">
            <label className="text-xs font-black text-slate-700 uppercase tracking-wider block">
              Salt
            </label>
            <input
              type="text"
              value={profileSalt}
              onChange={(e) => setProfileSalt(e.target.value)}
              placeholder="Easebuzz Merchant Salt"
              className="w-full bg-blue-50 border-2 border-blue-100 rounded-xl py-3 px-4 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-orange-400 focus:ring-4 focus:ring-orange-200 transition-all font-semibold"
            />
          </div>
        </div>

        {/* Submit */}
        <div className="flex justify-end pt-4">
          <button
            type="submit"
            disabled={isSavingProfile}
            className="px-8 py-3 rounded-xl font-black text-sm text-white tracking-wide shadow-lg active:scale-[0.98] transition-all disabled:opacity-60 disabled:scale-100 disabled:pointer-events-none cursor-pointer flex items-center justify-center gap-2"
            style={{
              background:
                "linear-gradient(135deg, #ce935f 0%, #cb8d55 100%)",
            }}
          >
            {isSavingProfile ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              "Update Profile"
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
