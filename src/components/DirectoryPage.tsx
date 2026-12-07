import React, { useState } from 'react';
import type { Profile } from '../types';
import { Award, Briefcase, Edit3, GraduationCap, MessageCircle, Search, Trash2, X } from 'lucide-react';

interface DirectoryPageProps {
  profiles: Profile[];
  isAdmin: boolean;
  onEditProfile: (profile: Profile) => void;
  onDeleteProfile: (id: string) => Promise<void>;
}

export const DirectoryPage: React.FC<DirectoryPageProps> = ({ profiles, isAdmin, onEditProfile, onDeleteProfile }) => {
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<Profile | null>(null);

  const filtered = profiles.filter((p) =>
    p.full_name.toLowerCase().includes(query.toLowerCase()) ||
    p.status_now.toLowerCase().includes(query.toLowerCase()) ||
    p.skills.some((s) => s.toLowerCase().includes(query.toLowerCase()))
  );

  const whatsappLink = (num: string) => {
    const clean = num.replace(/[^0-9]/g, '');
    return `https://wa.me/${clean}`;
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Swabah Directory</h1>
          <p className="text-sm text-slate-500">29th Batch • {profiles.length} Members</p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            placeholder="Search by name, role, or skill..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
          />
        </div>
      </div>

      {/* Photo + Name Only Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {filtered.map((person) => (
          <button
            key={person.id}
            onClick={() => setSelected(person)}
            className="group flex flex-col items-center rounded-2xl bg-white p-4 shadow-sm border border-slate-200/80 hover:border-emerald-600 hover:shadow-md transition text-center cursor-pointer"
          >
            <img
              src={person.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(person.full_name || 'S')}&background=065f46&color=fff`}
              alt={person.full_name}
              className="w-20 h-20 rounded-full object-cover border-2 border-emerald-100 group-hover:border-emerald-500 transition mb-3"
            />
            <span className="font-semibold text-sm text-slate-900 line-clamp-2">{person.full_name || 'Unnamed Member'}</span>
          </button>
        ))}
      </div>

      {/* Full Profile Detail Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-6 shadow-xl border border-slate-200 space-y-5">
            <button
              onClick={() => setSelected(null)}
              className="absolute right-4 top-4 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-4">
              <img
                src={selected.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(selected.full_name)}&background=065f46&color=fff`}
                alt={selected.full_name}
                className="w-16 h-16 rounded-full object-cover border-2 border-emerald-200"
              />
              <div>
                <h2 className="text-xl font-bold text-slate-900">{selected.full_name}</h2>
                {selected.external_education && (
                  <p className="text-sm text-slate-600 flex items-center gap-1.5 mt-0.5">
                    <GraduationCap className="w-4 h-4 text-emerald-700 shrink-0" />
                    {selected.external_education}
                  </p>
                )}
              </div>
            </div>

            {isAdmin && (
              <div className="flex flex-wrap gap-2">
                <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-800">
                  DH Status: {selected.dh_education_status}
                </span>
                <span className="rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-xs font-semibold text-amber-800">
                  Convocation: {selected.dh_convocation_status}
                </span>
              </div>
            )}

            {selected.status_now && (
              <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-200/70">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Status Now</p>
                <p className="text-sm font-medium text-slate-800">{selected.status_now}</p>
              </div>
            )}

            {selected.major_achievements && (
              <div className="rounded-xl bg-amber-50/60 p-3.5 border border-amber-200/70">
                <p className="text-xs font-bold uppercase tracking-wider text-amber-700 flex items-center gap-1 mb-1">
                  <Award className="w-3.5 h-3.5" /> Major Achievements
                </p>
                <p className="text-sm text-slate-800">{selected.major_achievements}</p>
              </div>
            )}

            {selected.skills.length > 0 && (
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Skills</p>
                <div className="flex flex-wrap gap-1.5">
                  {selected.skills.map((s) => (
                    <span key={s} className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-800">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {selected.interests.length > 0 && (
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Interests</p>
                <div className="flex flex-wrap gap-1.5">
                  {selected.interests.map((i) => (
                    <span key={i} className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                      {i}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {selected.history.length > 0 && (
              <div className="border-t border-slate-100 pt-4">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5">Educational & Professional History</p>
                <div className="space-y-2.5">
                  {selected.history.map((h) => (
                    <div key={h.id} className="flex items-start gap-2.5 text-sm">
                      {h.type === 'education' ? (
                        <GraduationCap className="w-4 h-4 text-emerald-700 mt-0.5 shrink-0" />
                      ) : (
                        <Briefcase className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
                      )}
                      <div>
                        <p className="font-semibold text-slate-800">{h.title}</p>
                        <p className="text-xs text-slate-500">
                          {h.organization} {h.period ? `• ${h.period}` : ''}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
              {selected.whatsapp_number && (
                <a
                  href={whatsappLink(selected.whatsapp_number)}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 transition"
                >
                  <MessageCircle className="w-4 h-4" /> Message on WhatsApp
                </a>
              )}
              {isAdmin && (
                <>
                  <button
                    onClick={() => {
                      const p = selected;
                      setSelected(null);
                      onEditProfile(p);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    <Edit3 className="w-4 h-4" /> Admin Edit
                  </button>
                  <button
                    onClick={() => {
                      if (confirm(`Delete ${selected.full_name || 'this member'}?`)) {
                        const id = selected.id;
                        setSelected(null);
                        onDeleteProfile(id);
                      }
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-100 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" /> Delete
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
