import React, { useState } from 'react';
import type { AboutContent, CommitteeMember, Profile } from '../types';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { Award, BookOpen, Edit3, Plus, Save, Trash2, Upload, Users, X } from 'lucide-react';

interface AboutPageProps {
  about: AboutContent;
  committee: CommitteeMember[];
  profiles?: Profile[];
  isAdmin: boolean;
  onSaveAbout: (updated: AboutContent) => Promise<void>;
  onAddCommittee: (member: Omit<CommitteeMember, 'id'>) => Promise<void>;
  onDeleteCommittee: (id: string) => Promise<void>;
  onOpenAuth?: () => void;
  isAuthenticated: boolean;
}

export const AboutPage: React.FC<AboutPageProps> = ({
  about,
  committee,
  profiles = [],
  isAdmin,
  onSaveAbout,
  onAddCommittee,
  onDeleteCommittee,
  onOpenAuth,
  isAuthenticated,
}) => {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<AboutContent>(about);
  const [saving, setSaving] = useState(false);

  const [showAddMember, setShowAddMember] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [newMember, setNewMember] = useState({
    name: '',
    role: '',
    photo_url: '',
    bio: '',
    sort_order: committee.length + 1,
  });

  const handleSelectBatchmate = (profileId: string) => {
    const p = profiles.find((m) => m.id === profileId);
    if (!p) return;
    setNewMember((prev) => ({
      ...prev,
      name: p.full_name || p.email,
      photo_url: p.avatar_url || '',
    }));
  };

  const handleCommitteePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!isSupabaseConfigured || !supabase) {
      const reader = new FileReader();
      reader.onload = () => setNewMember((prev) => ({ ...prev, photo_url: String(reader.result || '') }));
      reader.readAsDataURL(file);
      return;
    }
    setUploadingPhoto(true);
    try {
      const ext = file.name.split('.').pop() || 'jpg';
      const path = `committee-${Date.now()}.${ext}`;
      const { error } = await supabase.storage.from('avatars').upload(path, file, { upsert: true });
      if (error) throw error;
      const { data } = supabase.storage.from('avatars').getPublicUrl(path);
      setNewMember((prev) => ({ ...prev, photo_url: data.publicUrl }));
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSaveAbout(form);
      setEditing(false);
    } finally {
      setSaving(false);
    }
  };

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMember.name.trim() || !newMember.role.trim()) return;
    await onAddCommittee(newMember);
    setNewMember({ name: '', role: '', photo_url: '', bio: '', sort_order: committee.length + 2 });
    setShowAddMember(false);
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-900 p-6 sm:p-10 text-white shadow-lg">
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 px-3 py-1 text-xs font-semibold text-amber-200 border border-amber-300/30 mb-3">
              <Award className="w-3.5 h-3.5" /> Official Batch Portal
            </span>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">{about.portal_title}</h1>
            <p className="mt-1 text-emerald-100 text-sm sm:text-base font-medium">{about.portal_subtitle}</p>
          </div>
          <div className="flex items-center gap-2">
            {!isAuthenticated && onOpenAuth && (
              <button
                onClick={onOpenAuth}
                className="rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-semibold text-emerald-950 shadow hover:bg-amber-300 transition cursor-pointer"
              >
                Member Sign In
              </button>
            )}
            {isAdmin && !editing && (
              <button
                onClick={() => {
                  setForm(about);
                  setEditing(true);
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-4 py-2.5 text-sm font-medium text-white hover:bg-white/25 transition cursor-pointer"
              >
                <Edit3 className="w-4 h-4" /> Edit About Page
              </button>
            )}
          </div>
        </div>
      </div>

      {/* In-site Admin Editor */}
      {isAdmin && editing && (
        <div className="rounded-2xl border-2 border-emerald-600 bg-white p-6 shadow-md space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-lg font-bold text-emerald-900">Edit About Page Content (Admin)</h2>
            <button onClick={() => setEditing(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Portal Title</label>
              <input
                value={form.portal_title}
                onChange={(e) => setForm({ ...form, portal_title: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Subtitle</label>
              <input
                value={form.portal_subtitle}
                onChange={(e) => setForm({ ...form, portal_subtitle: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">About Swabah Portal</label>
            <textarea
              rows={3}
              value={form.portal_description}
              onChange={(e) => setForm({ ...form, portal_description: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Swabah Missions</label>
            <textarea
              rows={3}
              value={form.missions}
              onChange={(e) => setForm({ ...form, missions: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">About Swabah Batch (29th Batch)</label>
            <textarea
              rows={3}
              value={form.batch_story}
              onChange={(e) => setForm({ ...form, batch_story: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              onClick={() => setEditing(false)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-50 cursor-pointer"
            >
              <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>
      )}

      {/* Content Cards */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-200/80">
          <div className="flex items-center gap-2.5 text-emerald-800 mb-3">
            <BookOpen className="w-5 h-5" />
            <h2 className="text-lg font-bold">About Swabah Portal</h2>
          </div>
          <p className="text-slate-600 text-sm leading-relaxed whitespace-pre-line">{about.portal_description}</p>
        </div>

        <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-200/80">
          <div className="flex items-center gap-2.5 text-emerald-800 mb-3">
            <Award className="w-5 h-5" />
            <h2 className="text-lg font-bold">Swabah Missions</h2>
          </div>
          <p className="text-slate-600 text-sm leading-relaxed whitespace-pre-line">{about.missions}</p>
        </div>
      </div>

      <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-200/80">
        <h2 className="text-lg font-bold text-emerald-900 mb-2">About the 29th Batch — Swabah</h2>
        <p className="text-slate-600 text-sm leading-relaxed whitespace-pre-line">{about.batch_story}</p>
      </div>

      {/* Batch Committee */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Users className="w-5 h-5 text-emerald-800" />
            <h2 className="text-xl font-bold text-slate-900">Batch Committee Members</h2>
          </div>
          {isAdmin && (
            <button
              onClick={() => setShowAddMember(!showAddMember)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800 transition cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Add Member
            </button>
          )}
        </div>

        {isAdmin && showAddMember && (
          <form onSubmit={handleAddMember} className="rounded-2xl bg-white p-5 border border-emerald-200 shadow-sm space-y-3">
            <h3 className="text-sm font-bold text-emerald-900">Add Committee Member</h3>
            {profiles.length > 0 && (
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Select from Batch Members (Auto-fills Name &amp; Photo)</label>
                <select
                  defaultValue=""
                  onChange={(e) => handleSelectBatchmate(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                >
                  <option value="" disabled>-- Choose a batchmate --</option>
                  {profiles.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.full_name || p.email}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div className="grid sm:grid-cols-2 gap-3">
              <input
                required
                placeholder="Full Name"
                value={newMember.name}
                onChange={(e) => setNewMember({ ...newMember, name: e.target.value })}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
              />
              <input
                required
                placeholder="Role (e.g. Batch President)"
                value={newMember.role}
                onChange={(e) => setNewMember({ ...newMember, role: e.target.value })}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
              />
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                {uploadingPhoto ? 'Uploading...' : 'Upload Photo'}
                <input type="file" accept="image/*" onChange={handleCommitteePhotoUpload} className="hidden" />
              </label>
              {newMember.photo_url && (
                <img src={newMember.photo_url} alt="Preview" className="w-9 h-9 rounded-full object-cover border border-slate-200" />
              )}
            </div>
            <input
              placeholder="Short bio / responsibility"
              value={newMember.bio}
              onChange={(e) => setNewMember({ ...newMember, bio: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddMember(false)}
                className="rounded-lg px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-emerald-700 px-4 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer"
              >
                Save Member
              </button>
            </div>
          </form>
        )}

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {committee.map((member) => (
            <div
              key={member.id}
              className="relative flex items-start gap-4 rounded-2xl bg-white p-5 shadow-sm border border-slate-200/80"
            >
              <img
                src={member.photo_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(member.name)}&background=065f46&color=fff`}
                alt={member.name}
                className="w-14 h-14 rounded-full object-cover border-2 border-emerald-100 shrink-0"
              />
              <div className="min-w-0 flex-1">
                <h3 className="font-bold text-slate-900 truncate">{member.name}</h3>
                <p className="text-xs font-semibold text-emerald-700">{member.role}</p>
                {member.bio && <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">{member.bio}</p>}
              </div>
              {isAdmin && (
                <button
                  onClick={() => onDeleteCommittee(member.id)}
                  title="Remove member"
                  className="text-slate-300 hover:text-red-500 transition cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
