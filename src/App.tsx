import { useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from './lib/supabase';
import { initOneSignal, sendBatchPushNotification } from './lib/onesignal';
import type { AboutContent, ADCPost, BatchUpdate, CommitteeMember, Profile } from './types';
import { DEMO_ABOUT, DEMO_ADC_POSTS, DEMO_COMMITTEE, DEMO_PROFILES, DEMO_UPDATES } from './data/demoData';
import { AboutPage } from './components/AboutPage';
import { AuthModal } from './components/AuthModal';
import { DashboardPage } from './components/DashboardPage';
import { DirectoryPage } from './components/DirectoryPage';
import { ADCPage } from './components/ADCPage';
import { UpdatesPage } from './components/UpdatesPage';
import { ProfileFormModal } from './components/ProfileFormModal';
import { Bell, Briefcase, GraduationCap, Home, Info, LogIn, LogOut, Users } from 'lucide-react';

type Tab = 'about' | 'home' | 'swabah' | 'adc' | 'updates';

export function App() {
  const [activeTab, setActiveTab] = useState<Tab>('about');
  const [showAuth, setShowAuth] = useState(false);
  const [editingProfile, setEditingProfile] = useState<Profile | null>(null);

  // App Data State
  const [currentUser, setCurrentUser] = useState<Profile | null>(null);
  const [profiles, setProfiles] = useState<Profile[]>(DEMO_PROFILES);
  const [about, setAbout] = useState<AboutContent>(DEMO_ABOUT);
  const [committee, setCommittee] = useState<CommitteeMember[]>(DEMO_COMMITTEE);
  const [adcPosts, setAdcPosts] = useState<ADCPost[]>(DEMO_ADC_POSTS);
  const [updates, setUpdates] = useState<BatchUpdate[]>(DEMO_UPDATES);

  // Initialize OneSignal & Load Supabase session
  useEffect(() => {
    initOneSignal();
    if (!isSupabaseConfigured || !supabase) return;

    const loadPublicData = async () => {
      const { data: aboutData } = await supabase!.from('about_content').select('*').eq('id', 1).single();
      if (aboutData) setAbout(aboutData);
      const { data: commData } = await supabase!.from('committee_members').select('*').order('sort_order');
      if (commData) setCommittee(commData);
    };

    const loadPrivateData = async (user: { id: string; email?: string; user_metadata?: Record<string, string> }) => {
      const { data: profData } = await supabase!.from('profiles').select('*').order('full_name');
      const list = profData || [];
      let me = list.find((p) => p.id === user.id) || null;
      if (!me) {
        me = {
          id: user.id,
          email: user.email || '',
          full_name: user.user_metadata?.full_name || '',
          avatar_url: user.user_metadata?.avatar_url || '',
          whatsapp_number: '',
          dh_education_status: 'Completed',
          dh_convocation_status: 'Convocated',
          external_education: '',
          status_now: '',
          major_achievements: '',
          skills: [],
          interests: [],
          history: [],
          is_admin: false,
          profile_completed: false,
        };
        await supabase!.from('profiles').upsert({ id: me.id, email: me.email, full_name: me.full_name, avatar_url: me.avatar_url });
      }
      setProfiles(list.some((p) => p.id === me!.id) ? list : [me, ...list]);
      setCurrentUser(me);
      if (!me.profile_completed) {
        setEditingProfile(me);
      }
      const { data: adcData } = await supabase!.from('adc_posts').select('*').order('created_at', { ascending: false });
      if (adcData) setAdcPosts(adcData);
      const { data: updData } = await supabase!.from('updates').select('*').order('created_at', { ascending: false });
      if (updData) setUpdates(updData);
    };

    loadPublicData();

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        loadPrivateData(session.user);
        setActiveTab('home');
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        loadPrivateData(session.user);
        setActiveTab('home');
      } else {
        setCurrentUser(null);
        setActiveTab('about');
      }
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  const handleDemoLogin = (asAdmin: boolean) => {
    const user = asAdmin ? DEMO_PROFILES[0] : DEMO_PROFILES[1];
    setCurrentUser(user);
    setActiveTab('home');
  };

  const handleSignOut = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    setCurrentUser(null);
    setActiveTab('about');
  };

  const handleSaveAbout = async (updated: AboutContent) => {
    setAbout(updated);
    if (isSupabaseConfigured && supabase) {
      await supabase.from('about_content').update(updated).eq('id', 1);
    }
  };

  const handleAddCommittee = async (member: Omit<CommitteeMember, 'id'>) => {
    const newMember: CommitteeMember = { ...member, id: crypto.randomUUID() };
    setCommittee([...committee, newMember]);
    if (isSupabaseConfigured && supabase) {
      await supabase.from('committee_members').insert(member);
    }
  };

  const handleDeleteCommittee = async (id: string) => {
    setCommittee(committee.filter((c) => c.id !== id));
    if (isSupabaseConfigured && supabase) {
      await supabase.from('committee_members').delete().eq('id', id);
    }
  };

  const handleSaveProfile = async (updated: Profile) => {
    setProfiles(profiles.map((p) => (p.id === updated.id ? updated : p)));
    if (currentUser?.id === updated.id) setCurrentUser(updated);
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: updated.full_name,
          avatar_url: updated.avatar_url,
          whatsapp_number: updated.whatsapp_number,
          dh_education_status: updated.dh_education_status,
          dh_convocation_status: updated.dh_convocation_status,
          external_education: updated.external_education,
          status_now: updated.status_now,
          major_achievements: updated.major_achievements,
          skills: updated.skills,
          interests: updated.interests,
          history: updated.history,
          profile_completed: true,
          updated_at: new Date().toISOString(),
        })
        .eq('id', updated.id);
      if (error) {
        alert('Error saving profile: ' + error.message);
      }
    }
  };

  const handleCreateADCPost = async (post: Omit<ADCPost, 'id' | 'author_id' | 'created_at'>) => {
    if (!currentUser) return;
    const newPost: ADCPost = {
      ...post,
      id: crypto.randomUUID(),
      author_id: currentUser.id,
      author_name: currentUser.full_name,
      created_at: new Date().toISOString(),
    };
    setAdcPosts([newPost, ...adcPosts]);
    if (isSupabaseConfigured && supabase) {
      await supabase.from('adc_posts').insert({ ...post, author_id: currentUser.id });
    }
    const prefix = post.category === 'seeking_job' ? 'Job Switch Request' : 'New ADC Opportunity';
    await sendBatchPushNotification(`${prefix}: ${post.title}`, `${currentUser.full_name || 'A batchmate'} posted in ADC.`);
  };

  const handleCreateUpdate = async (update: Omit<BatchUpdate, 'id' | 'author_id' | 'created_at'>) => {
    if (!currentUser) return;
    const newUpdate: BatchUpdate = {
      ...update,
      id: crypto.randomUUID(),
      author_id: currentUser.id,
      author_name: currentUser.full_name,
      created_at: new Date().toISOString(),
    };
    setUpdates([newUpdate, ...updates]);
    if (isSupabaseConfigured && supabase) {
      await supabase.from('updates').insert({ ...update, author_id: currentUser.id });
    }
    await sendBatchPushNotification(`Swabah Update: ${update.title}`, `${currentUser.full_name || 'A batchmate'} posted a ${update.tag} update.`);
  };

  const handleDeleteProfile = async (id: string) => {
    setProfiles(profiles.filter((p) => p.id !== id));
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('profiles').delete().eq('id', id);
      if (error) alert('Error deleting member: ' + error.message);
    }
  };

  const handleDeleteADCPost = async (id: string) => {
    setAdcPosts(adcPosts.filter((p) => p.id !== id));
    if (isSupabaseConfigured && supabase) {
      await supabase.from('adc_posts').delete().eq('id', id);
    }
  };

  const handleDeleteUpdate = async (id: string) => {
    setUpdates(updates.filter((u) => u.id !== id));
    if (isSupabaseConfigured && supabase) {
      await supabase.from('updates').delete().eq('id', id);
    }
  };

  const navItems: { id: Tab; label: string; icon: typeof Home; private: boolean }[] = [
    { id: 'home', label: 'Home', icon: Home, private: true },
    { id: 'swabah', label: 'Swabah', icon: Users, private: true },
    { id: 'adc', label: 'ADC', icon: Briefcase, private: true },
    { id: 'updates', label: 'Updates', icon: Bell, private: true },
    { id: 'about', label: 'About', icon: Info, private: false },
  ];

  const visibleNav = navItems.filter((item) => !item.private || Boolean(currentUser));

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-20 sm:pb-0">
      {/* Top Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-900 text-amber-300">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-slate-900 text-sm sm:text-base block leading-tight">Swabah Portal</span>
              <span className="text-[11px] text-slate-500 block">29th Batch • DHIU</span>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden sm:flex items-center gap-1">
            {visibleNav.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold transition cursor-pointer ${
                    active ? 'bg-emerald-50 text-emerald-900' : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <Icon className="w-4 h-4" /> {item.label}
                </button>
              );
            })}
          </nav>

          <div>
            {currentUser ? (
              <button
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" /> Sign Out
              </button>
            ) : (
              <button
                onClick={() => setShowAuth(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-800 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-900 cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" /> Sign In
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-4 pt-6">
        {activeTab === 'about' && (
          <AboutPage
            about={about}
            committee={committee}
            profiles={profiles}
            isAdmin={Boolean(currentUser?.is_admin)}
            onSaveAbout={handleSaveAbout}
            onAddCommittee={handleAddCommittee}
            onDeleteCommittee={handleDeleteCommittee}
            onOpenAuth={() => setShowAuth(true)}
            isAuthenticated={Boolean(currentUser)}
          />
        )}
        {activeTab === 'home' && currentUser && (
          <DashboardPage
            profile={currentUser}
            onEdit={() => setEditingProfile(currentUser)}
            totalMembers={profiles.length}
            totalOpportunities={adcPosts.length}
          />
        )}
        {activeTab === 'swabah' && currentUser && (
          <DirectoryPage
            profiles={profiles}
            isAdmin={currentUser.is_admin}
            onEditProfile={(p) => setEditingProfile(p)}
            onDeleteProfile={handleDeleteProfile}
          />
        )}
        {activeTab === 'adc' && currentUser && (
          <ADCPage
            posts={adcPosts}
            isAdmin={currentUser.is_admin}
            currentUserId={currentUser.id}
            onCreatePost={handleCreateADCPost}
            onDeletePost={handleDeleteADCPost}
          />
        )}
        {activeTab === 'updates' && currentUser && (
          <UpdatesPage
            updates={updates}
            isAdmin={currentUser.is_admin}
            currentUserId={currentUser.id}
            onCreateUpdate={handleCreateUpdate}
            onDeleteUpdate={handleDeleteUpdate}
          />
        )}
      </main>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="sm:hidden fixed bottom-0 inset-x-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur-md flex justify-around py-2">
        {visibleNav.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center gap-0.5 px-3 py-1 text-[11px] font-semibold cursor-pointer ${
                active ? 'text-emerald-800' : 'text-slate-400'
              }`}
            >
              <Icon className="w-5 h-5" />
              {item.label}
            </button>
          );
        })}
      </nav>

      {showAuth && <AuthModal onClose={() => setShowAuth(false)} onDemoLogin={handleDemoLogin} />}
      {editingProfile && (
        <ProfileFormModal
          profile={editingProfile}
          onClose={() => setEditingProfile(null)}
          onSave={handleSaveProfile}
        />
      )}
    </div>
  );
}

export default App;
