import React, { useState } from 'react';
import type { HistoryItem, Profile } from '../types';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { Plus, Save, Trash2, Upload, X } from 'lucide-react';

interface ProfileFormModalProps {
  profile: Profile;
  onClose: () => void;
  onSave: (updated: Profile) => Promise<void>;
}

export const ProfileFormModal: React.FC<ProfileFormModalProps> = ({ profile, onClose, onSave }) => {
  const [form, setForm] = useState<Profile>({ ...profile });
  const [skillsText, setSkillsText] = useState(profile.skills.join(', '));
  const [interestsText, setInterestsText] = useState(profile.interests.join(', '));
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!isSupabaseConfigured || !supabase) {
      const reader = new FileReader();
      reader.onload = () => setForm((prev) => ({ ...prev, avatar_url: String(reader.result || '') }));
      reader.readAsDataURL(file);
      return;
    }
    setUploading(true);
    try {
      const ext = file.name.split('.').pop() || 'jpg';
      const path = `${profile.id}-${Date.now()}.${ext}`;
      const { error } = await supabase.storage.from('avatars').upload(path, file, { upsert: true });
      if (error) throw error;
      const { data } = supabase.storage.from('avatars').getPublicUrl(path);
      setForm((prev) => ({ ...prev, avatar_url: data.publicUrl }));
    } finally {
      setUploading(false);
    }
  };

  const addHistoryItem = (type: 'education' | 'work') => {
    const item: HistoryItem = {
      id: crypto.randomUUID(),
      type,
      title: '',
      organization: '',
      period: '',
    };
    setForm({ ...form, history: [...form.history, item] });
  };

  const updateHistory = (id: string, field: keyof HistoryItem, value: string) => {
    setForm({
      ...form,
      history: form.history.map((h) => (h.id === id ? { ...h, [field]: value } : h)),
    });
  };

  const removeHistory = (id: string) => {
    setForm({ ...form, history: form.history.filter((h) => h.id !== id) });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave({
        ...form,
        skills: skillsText.split(',').map((s) => s.trim()).filter(Boolean),
        interests: interestsText.split(',').map((s) => s.trim()).filter(Boolean),
        profile_completed: true,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-6 shadow-xl border border-slate-200">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
          <h2 className="text-lg font-bold text-slate-900">Edit Profile</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Full Name *</label>
              <input
                required
                value={form.full_name}
                onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">WhatsApp / Phone Number *</label>
              <input
                required
                placeholder="+91 9876543210"
                value={form.whatsapp_number}
                onChange={(e) => setForm({ ...form, whatsapp_number: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Profile Photo *</label>
            <div className="flex flex-wrap items-center gap-3">
              <img
                src={form.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(form.full_name || 'S')}&background=065f46&color=fff`}
                alt="Preview"
                className="w-12 h-12 rounded-full object-cover border border-slate-200"
              />
              <label className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                {uploading ? 'Uploading...' : 'Upload Photo'}
                <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
              </label>
              <input
                required
                placeholder="Or paste Photo URL (https://...)"
                value={form.avatar_url}
                onChange={(e) => setForm({ ...form, avatar_url: e.target.value })}
                className="flex-1 min-w-[180px] rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">DH Education Status *</label>
              <select
                required
                value={form.dh_education_status}
                onChange={(e) => setForm({ ...form, dh_education_status: e.target.value as Profile['dh_education_status'] })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
              >
                <option value="Completed">Completed</option>
                <option value="Pursuing">Pursuing</option>
                <option value="Dropped">Dropped</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">DH Convocation Details *</label>
              <select
                required
                value={form.dh_convocation_status}
                onChange={(e) => setForm({ ...form, dh_convocation_status: e.target.value as Profile['dh_convocation_status'] })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
              >
                <option value="Convocated">Convocated</option>
                <option value="Next Year Convocation">Next Year Convocation</option>
                <option value="Pending">Pending</option>
                <option value="Not Applicable">Not Applicable</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Education (External) — Degree & University *</label>
            <input
              required
              placeholder="e.g. MA English, IGNOU"
              value={form.external_education}
              onChange={(e) => setForm({ ...form, external_education: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Status Now — Current Role & Workplace / Course *</label>
            <input
              required
              placeholder="e.g. PhD Research Scholar at JNU, New Delhi"
              value={form.status_now}
              onChange={(e) => setForm({ ...form, status_now: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Major Achievements (Optional — hidden if blank)</label>
            <input
              placeholder="e.g. UGC-NET JRF Qualified; Published 2 papers"
              value={form.major_achievements}
              onChange={(e) => setForm({ ...form, major_achievements: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Skills (comma-separated)</label>
              <input
                placeholder="Translation, Public Speaking, Writing"
                value={skillsText}
                onChange={(e) => setSkillsText(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Interests (comma-separated)</label>
              <input
                placeholder="Literature, EdTech, Football"
                value={interestsText}
                onChange={(e) => setInterestsText(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
              />
            </div>
          </div>

          {/* Educational & Professional History */}
          <div className="border-t border-slate-100 pt-4 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Educational & Professional History</label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => addHistoryItem('education')}
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Education
                </button>
                <button
                  type="button"
                  onClick={() => addHistoryItem('work')}
                  className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800 hover:bg-amber-100 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Work
                </button>
              </div>
            </div>

            {form.history.map((item) => (
              <div key={item.id} className="rounded-xl border border-slate-200 p-3 space-y-2 bg-slate-50/50">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase text-emerald-700">{item.type}</span>
                  <button type="button" onClick={() => removeHistory(item.id)} className="text-slate-400 hover:text-red-500 cursor-pointer">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="grid sm:grid-cols-3 gap-2">
                  <input
                    placeholder="Title / Degree / Role"
                    value={item.title}
                    onChange={(e) => updateHistory(item.id, 'title', e.target.value)}
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs focus:outline-none"
                  />
                  <input
                    placeholder="Institution / Organization"
                    value={item.organization}
                    onChange={(e) => updateHistory(item.id, 'organization', e.target.value)}
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs focus:outline-none"
                  />
                  <input
                    placeholder="Period (e.g. 2023–2025)"
                    value={item.period}
                    onChange={(e) => updateHistory(item.id, 'period', e.target.value)}
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs focus:outline-none"
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-800 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-900 disabled:opacity-50 cursor-pointer"
            >
              <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save Profile'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
