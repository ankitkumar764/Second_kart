"use client";

import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { UserSession } from "@/types/auth";

function ProfileForm({ user }: { user: UserSession }) {
  const [location, setLocation] = useState(user.location || "");
  const [bio, setBio] = useState(user.bio || "");
  const [profileImage, setProfileImage] = useState(user.profileImage || "");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!user) return;
    setSaving(true);
    setMessage("");
    try {
      const res = await fetch(`/api/users/${user.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ location, bio, profileImage }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message || "Failed to update profile.");
      setMessage("Profile updated successfully.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#F7F8F7] px-4 py-10">
      <form onSubmit={save} className="mx-auto max-w-xl space-y-5 rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8">
        <div>
          <h1 className="text-2xl font-bold text-[#171717]">Edit profile</h1>
          <p className="mt-1 text-sm text-[#777]">This information is shown on your public seller profile.</p>
        </div>
        {message && <div className="rounded-md border border-[#E5E5E5] bg-[#F7F8F7] px-4 py-3 text-sm">{message}</div>}
        <div>
          <label className="mb-2 block text-xs font-semibold uppercase tracking-wide">Name</label>
          <input value={user.name} disabled className="w-full rounded-md border border-[#E5E5E5] bg-[#F5F5F5] px-3 py-2.5 text-sm" />
        </div>
        <div>
          <label className="mb-2 block text-xs font-semibold uppercase tracking-wide">Location</label>
          <input value={location} onChange={(event) => setLocation(event.target.value)} maxLength={120} className="w-full rounded-md border border-[#D5D5D5] px-3 py-2.5 text-sm" placeholder="Campus or city" />
        </div>
        <div>
          <label className="mb-2 block text-xs font-semibold uppercase tracking-wide">About</label>
          <textarea value={bio} onChange={(event) => setBio(event.target.value)} maxLength={500} rows={5} className="w-full resize-y rounded-md border border-[#D5D5D5] px-3 py-2.5 text-sm" placeholder="Tell buyers about yourself" />
        </div>
        <div>
          <label className="mb-2 block text-xs font-semibold uppercase tracking-wide">Profile image URL</label>
          <input value={profileImage} onChange={(event) => setProfileImage(event.target.value)} type="url" className="w-full rounded-md border border-[#D5D5D5] px-3 py-2.5 text-sm" placeholder="https://..." />
        </div>
        <button type="submit" disabled={saving} className="rounded-md bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-50">
          {saving ? "Saving..." : "Save profile"}
        </button>
      </form>
    </main>
  );
}

export default function ProfilePage() {
  const { user, loading } = useAuth();
  if (loading) return <main className="min-h-screen bg-[#F7F8F7] p-8 text-sm text-[#777]">Loading profile...</main>;
  if (!user) return null;
  return <ProfileForm user={user} />;
}
