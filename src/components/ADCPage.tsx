import React, { useState } from 'react';
import type { ADCPost } from '../types';
import { BellRing, Briefcase, ExternalLink, GraduationCap, MapPin, Plus, Search, Trash2, UserCheck } from 'lucide-react';

interface ADCPageProps {
  posts: ADCPost[];
  isAdmin: boolean;
  currentUserId: string;
  onCreatePost: (post: Omit<ADCPost, 'id' | 'author_id' | 'created_at'>) => Promise<void>;
  onDeletePost: (id: string) => Promise<void>;
}

export const ADCPage: React.FC<ADCPageProps> = ({ posts, isAdmin, currentUserId, onCreatePost, onDeletePost }) => {
  const [filter, setFilter] = useState<'all' | ADCPost['category']>('all');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    category: 'job_vacancy' as ADCPost['category'],
    title: '',
    organization: '',
    location: '',
    description: '',
    link: '',
  });

  const filtered = filter === 'all' ? posts : posts.filter((p) => p.category === filter);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onCreatePost(form);
    setForm({ category: 'job_vacancy', title: '', organization: '', location: '', description: '', link: '' });
    setShowForm(false);
  };

  const badge = (cat: ADCPost['category']) => {
    if (cat === 'job_vacancy') return { label: 'Job Vacancy', cls: 'bg-emerald-50 text-emerald-800 border-emerald-200', icon: Briefcase };
    if (cat === 'academic_opportunity') return { label: 'Academic Opportunity', cls: 'bg-blue-50 text-blue-800 border-blue-200', icon: GraduationCap };
    return { label: 'Seeking New Job', cls: 'bg-amber-50 text-amber-800 border-amber-200', icon: UserCheck };
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Academic Development Cell (ADC)</h1>
          <p className="text-sm text-slate-500">Job vacancies, paper presentations, seminars &amp; job-switch requests</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-900 transition cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Post Opportunity / Need
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="rounded-2xl bg-white p-6 border border-emerald-200 shadow-sm space-y-4">
          <h2 className="text-base font-bold text-emerald-900">Share with Swabah Batch</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value as ADCPost['category'] })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
              >
                <option value="job_vacancy">Job Vacancy</option>
                <option value="academic_opportunity">Academic Opportunity (Seminar / Paper)</option>
                <option value="seeking_job">Seeking New Job (Notify Batch)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Title *</label>
              <input
                required
                placeholder="e.g. Arabic Lecturer / Call for Papers"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
              />
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <input
              placeholder="Organization / University"
              value={form.organization}
              onChange={(e) => setForm({ ...form, organization: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
            />
            <input
              placeholder="Location (e.g. Kozhikode / Remote)"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
            />
          </div>
          <textarea
            required
            rows={3}
            placeholder="Details, eligibility, or what kind of role you are looking for..."
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
          />
          <input
            placeholder="Application / Info Link (optional)"
            value={form.link}
            onChange={(e) => setForm({ ...form, link: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
          />
          {form.category === 'seeking_job' && (
            <p className="flex items-center gap-2 text-xs text-amber-800 bg-amber-50 p-2.5 rounded-lg border border-amber-200">
              <BellRing className="w-4 h-4 shrink-0" /> Posting this will notify batchmates so they can refer or assist you.
            </p>
          )}
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowForm(false)} className="rounded-lg px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 cursor-pointer">
              Cancel
            </button>
            <button type="submit" className="rounded-lg bg-emerald-800 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-900 cursor-pointer">
              Publish
            </button>
          </div>
        </form>
      )}

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'all', label: 'All' },
          { id: 'job_vacancy', label: 'Job Vacancies' },
          { id: 'academic_opportunity', label: 'Academic' },
          { id: 'seeking_job', label: 'Seeking Job' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setFilter(t.id as typeof filter)}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
              filter === t.id ? 'bg-emerald-800 text-white' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Posts */}
      <div className="space-y-4">
        {filtered.length === 0 ? (
          <div className="rounded-2xl bg-white p-8 text-center border border-slate-200 text-slate-500 text-sm">
            <Search className="w-6 h-6 mx-auto mb-2 text-slate-300" /> No posts in this category yet.
          </div>
        ) : (
          filtered.map((post) => {
            const b = badge(post.category);
            const Icon = b.icon;
            return (
              <div key={post.id} className="rounded-2xl bg-white p-5 shadow-sm border border-slate-200/80 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${b.cls}`}>
                    <Icon className="w-3.5 h-3.5" /> {b.label}
                  </span>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-slate-400">
                      Posted by <strong className="text-slate-600">{post.author_name || 'Batchmate'}</strong>
                    </span>
                    {(isAdmin || post.author_id === currentUserId) && (
                      <button
                        onClick={() => onDeletePost(post.id)}
                        title="Delete post"
                        className="text-slate-300 hover:text-red-600 transition cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
                <h3 className="text-lg font-bold text-slate-900">{post.title}</h3>
                {(post.organization || post.location) && (
                  <p className="text-xs font-medium text-slate-500 flex items-center gap-2">
                    {post.organization && <span>{post.organization}</span>}
                    {post.location && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" /> {post.location}
                      </span>
                    )}
                  </p>
                )}
                <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">{post.description}</p>
                {post.link && (
                  <a
                    href={post.link}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:underline pt-1"
                  >
                    View Details / Apply <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
