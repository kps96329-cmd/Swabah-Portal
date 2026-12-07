import React, { useState } from 'react';
import type { BatchUpdate } from '../types';
import { Bell, Plus, Trash2 } from 'lucide-react';

interface UpdatesPageProps {
  updates: BatchUpdate[];
  isAdmin: boolean;
  currentUserId: string;
  onCreateUpdate: (update: Omit<BatchUpdate, 'id' | 'author_id' | 'created_at'>) => Promise<void>;
  onDeleteUpdate: (id: string) => Promise<void>;
}

export const UpdatesPage: React.FC<UpdatesPageProps> = ({ updates, isAdmin, currentUserId, onCreateUpdate, onDeleteUpdate }) => {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    title: '',
    content: '',
    tag: 'General' as BatchUpdate['tag'],
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onCreateUpdate(form);
    setForm({ title: '', content: '', tag: 'General' });
    setShowForm(false);
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Updates &amp; Notifications</h1>
          <p className="text-sm text-slate-500">Batch announcements, instructions, and academic updates</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-900 transition cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add Update
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="rounded-2xl bg-white p-6 border border-emerald-200 shadow-sm space-y-4">
          <h2 className="text-base font-bold text-emerald-900">Post New Update</h2>
          <div className="grid sm:grid-cols-3 gap-3">
            <input
              required
              placeholder="Update Title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="sm:col-span-2 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
            />
            <select
              value={form.tag}
              onChange={(e) => setForm({ ...form, tag: e.target.value as BatchUpdate['tag'] })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
            >
              <option value="General">General</option>
              <option value="Academic">Academic</option>
              <option value="Instruction">Instruction</option>
              <option value="Urgent">Urgent</option>
            </select>
          </div>
          <textarea
            required
            rows={3}
            placeholder="Write your update or instruction..."
            value={form.content}
            onChange={(e) => setForm({ ...form, content: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowForm(false)} className="rounded-lg px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 cursor-pointer">
              Cancel
            </button>
            <button type="submit" className="rounded-lg bg-emerald-800 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-900 cursor-pointer">
              Post Update
            </button>
          </div>
        </form>
      )}

      <div className="space-y-4">
        {updates.map((u) => (
          <div key={u.id} className="rounded-2xl bg-white p-5 shadow-sm border border-slate-200/80 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                <Bell className="w-3 h-3" /> {u.tag}
              </span>
              <div className="flex items-center gap-3">
                <span className="text-xs text-slate-400">
                  {u.author_name || 'Batchmate'} • {new Date(u.created_at).toLocaleDateString()}
                </span>
                {(isAdmin || u.author_id === currentUserId) && (
                  <button
                    onClick={() => onDeleteUpdate(u.id)}
                    title="Delete update"
                    className="text-slate-300 hover:text-red-600 transition cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
            <h3 className="text-base font-bold text-slate-900">{u.title}</h3>
            <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">{u.content}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
