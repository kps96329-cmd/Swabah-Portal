import React, { useState } from 'react';
import type { Profile } from '../types';
import { isOneSignalConfigured, promptOneSignalPush } from '../lib/onesignal';
import { Award, BellRing, Edit3, GraduationCap, ShieldCheck } from 'lucide-react';

interface DashboardPageProps {
  profile: Profile;
  onEdit: () => void;
  totalMembers: number;
  totalOpportunities: number;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  profile,
  onEdit,
  totalMembers,
  totalOpportunities,
}) => {
  const [notifStatus, setNotifStatus] = useState<string>(
    typeof Notification !== 'undefined' ? Notification.permission : 'unsupported'
  );

  const requestNotifications = async () => {
    if (isOneSignalConfigured) {
      await promptOneSignalPush();
    }
    if (typeof Notification !== 'undefined') {
      const perm = await Notification.requestPermission();
      setNotifStatus(perm);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Welcome & Stats */}
      <div className="rounded-2xl bg-gradient-to-r from-emerald-900 to-teal-800 p-6 text-white shadow-md">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-4">
            <img
              src={profile.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(profile.full_name || 'S')}&background=f59e0b&color=064e3b`}
              alt={profile.full_name}
              className="w-16 h-16 rounded-full object-cover border-2 border-amber-300"
            />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold">{profile.full_name || 'Complete Your Profile'}</h1>
                {profile.is_admin && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-2.5 py-0.5 text-[11px] font-semibold text-amber-200 border border-amber-300/30">
                    <ShieldCheck className="w-3 h-3" /> Admin
                  </span>
                )}
              </div>
              <p className="text-sm text-emerald-100 mt-0.5">{profile.status_now || 'Add your current role or course'}</p>
            </div>
          </div>
          <button
            onClick={onEdit}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-semibold text-emerald-950 hover:bg-amber-300 transition cursor-pointer"
          >
            <Edit3 className="w-4 h-4" /> Edit My Profile
          </button>
        </div>
      </div>

      {/* Push Notification Prompt */}
      {notifStatus === 'default' && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl bg-amber-50 border border-amber-200 p-4">
          <div className="flex items-center gap-3">
            <BellRing className="w-5 h-5 text-amber-700 shrink-0" />
            <p className="text-xs sm:text-sm text-amber-900">
              <strong>Enable Phone Notifications</strong> to get instant alerts when batchmates post job vacancies, academic seminars, or job-switch requests.
            </p>
          </div>
          <button
            onClick={requestNotifications}
            className="rounded-xl bg-amber-600 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-700 shrink-0 cursor-pointer"
          >
            Enable Notifications
          </button>
        </div>
      )}

      {/* Quick Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-white p-4 border border-slate-200/80 shadow-sm">
          <p className="text-xs font-semibold text-slate-400 uppercase">Batch Members</p>
          <p className="text-2xl font-bold text-emerald-900 mt-1">{totalMembers}</p>
        </div>
        <div className="rounded-2xl bg-white p-4 border border-slate-200/80 shadow-sm">
          <p className="text-xs font-semibold text-slate-400 uppercase">ADC Opportunities</p>
          <p className="text-2xl font-bold text-emerald-900 mt-1">{totalOpportunities}</p>
        </div>
        <div className="col-span-2 sm:col-span-1 rounded-2xl bg-white p-4 border border-slate-200/80 shadow-sm">
          <p className="text-xs font-semibold text-slate-400 uppercase">DH Status</p>
          <p className="text-sm font-bold text-emerald-800 mt-1.5">{profile.dh_education_status} • {profile.dh_convocation_status}</p>
        </div>
      </div>

      {/* My Profile Summary */}
      <div className="rounded-2xl bg-white p-6 border border-slate-200/80 shadow-sm space-y-4">
        <h2 className="text-base font-bold text-slate-900">My Profile Summary</h2>
        <div className="grid sm:grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-xs font-semibold text-slate-400">External Education</p>
            <p className="text-slate-800 font-medium flex items-center gap-1.5 mt-0.5">
              <GraduationCap className="w-4 h-4 text-emerald-700" />
              {profile.external_education || 'Not added yet'}
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400">WhatsApp / Phone</p>
            <p className="text-slate-800 font-medium mt-0.5">{profile.whatsapp_number || 'Not added yet'}</p>
          </div>
        </div>
        {profile.major_achievements && (
          <div>
            <p className="text-xs font-semibold text-slate-400 flex items-center gap-1">
              <Award className="w-3.5 h-3.5 text-amber-600" /> Major Achievements
            </p>
            <p className="text-sm text-slate-800 mt-0.5">{profile.major_achievements}</p>
          </div>
        )}
      </div>
    </div>
  );
};
