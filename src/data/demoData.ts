import type { AboutContent, ADCPost, BatchUpdate, CommitteeMember, Profile } from '../types';

export const DEMO_ABOUT: AboutContent = {
  id: 1,
  portal_title: 'Swabah Portal',
  portal_subtitle: '29th Batch • Darul Huda Islamic University',
  portal_description:
    'Swabah Portal is the official alumni & batch network of the 29th Batch (Swabah) of Darul Huda Islamic University. Built to keep every batchmate connected, share career & academic milestones, and support one another through the Academic Development Cell.',
  missions:
    '• Foster lifelong brotherhood and academic collaboration among Swabah batchmates.\n• Track and celebrate our collective educational and professional journeys.\n• Empower members with job referrals, research opportunities, and mentorship.',
  batch_story:
    'The 29th Batch of Darul Huda Islamic University—proudly named Swabah—has completed its foundational journey at Darul Huda, with most members having celebrated their Convocation Ceremony and stepped into diverse academic, research, and professional roles worldwide.',
};

export const DEMO_COMMITTEE: CommitteeMember[] = [
  {
    id: 'c1',
    name: 'Muhammed Ameen',
    role: 'Batch President',
    photo_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&h=300&fit=crop&crop=face',
    bio: 'PhD Research Scholar at JNU, New Delhi. Coordinating batch initiatives and alumni relations.',
    sort_order: 1,
  },
  {
    id: 'c2',
    name: 'Ahmad Salman',
    role: 'Academic Development Cell Lead',
    photo_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300&h=300&fit=crop&crop=face',
    bio: 'Curating job vacancies, research fellowships, and seminar opportunities for Swabah.',
    sort_order: 2,
  },
];

export const DEMO_PROFILES: Profile[] = [
  {
    id: 'u1',
    email: 'ameen@swabah.org',
    full_name: 'Muhammed Ameen',
    avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&h=300&fit=crop&crop=face',
    whatsapp_number: '+919876543210',
    dh_education_status: 'Completed',
    dh_convocation_status: 'Convocated',
    external_education: 'MA English, IGNOU',
    status_now: 'PhD Research Scholar at JNU, New Delhi',
    major_achievements: 'UGC-NET JRF Qualified; Published 2 research papers on Modern Arabic Literature',
    skills: ['Translation', 'Public Speaking', 'Academic Writing'],
    interests: ['Literature', 'EdTech', 'Football'],
    history: [
      {
        id: 'h1',
        type: 'education',
        title: 'PhD in Comparative Literature',
        organization: 'Jawaharlal Nehru University (JNU), New Delhi',
        period: '2025 – Present',
      },
      {
        id: 'h2',
        type: 'education',
        title: 'MA English',
        organization: 'IGNOU',
        period: '2023 – 2025',
      },
      {
        id: 'h3',
        type: 'education',
        title: 'Degree in Islamic & Modern Studies (Hudawi)',
        organization: 'Darul Huda Islamic University',
        period: '2016 – 2024',
      },
    ],
    is_admin: true,
    profile_completed: true,
  },
  {
    id: 'u2',
    email: 'salman@swabah.org',
    full_name: 'Ahmad Salman',
    avatar_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300&h=300&fit=crop&crop=face',
    whatsapp_number: '+919876543211',
    dh_education_status: 'Completed',
    dh_convocation_status: 'Convocated',
    external_education: 'MA History, University of Calicut',
    status_now: 'Assistant Professor at Malabar Arts & Science College',
    major_achievements: '',
    skills: ['Curriculum Design', 'Research', 'Arabic-English Translation'],
    interests: ['History', 'Mentorship', 'Reading'],
    history: [
      {
        id: 'h4',
        type: 'work',
        title: 'Assistant Professor',
        organization: 'Malabar Arts & Science College',
        period: '2025 – Present',
      },
    ],
    is_admin: false,
    profile_completed: true,
  },
  {
    id: 'u3',
    email: 'rashid@swabah.org',
    full_name: 'Rashid Kareem',
    avatar_url: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=300&h=300&fit=crop&crop=face',
    whatsapp_number: '+919876543212',
    dh_education_status: 'Completed',
    dh_convocation_status: 'Next Year Convocation',
    external_education: 'B.Ed, Kannur University',
    status_now: 'Senior Arabic Educator at Al-Falah International School, Dubai',
    major_achievements: 'Best Educator Award 2025',
    skills: ['Teaching', 'EdTech', 'Content Creation'],
    interests: ['Calligraphy', 'Travel', 'Youth Work'],
    history: [],
    is_admin: false,
    profile_completed: true,
  },
];

export const DEMO_ADC_POSTS: ADCPost[] = [
  {
    id: 'a1',
    author_id: 'u2',
    author_name: 'Ahmad Salman',
    category: 'job_vacancy',
    title: 'Arabic & Islamic Studies Lecturer',
    organization: 'Crescent Academy, Kozhikode',
    location: 'Kozhikode, Kerala',
    description: 'Looking for a Hudawi graduate with strong communication skills and MA in Arabic/Islamic Studies. Immediate joining.',
    link: '',
    created_at: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: 'a2',
    author_id: 'u1',
    author_name: 'Muhammed Ameen',
    category: 'academic_opportunity',
    title: 'Call for Papers: International Seminar on Indo-Arab Heritage',
    organization: 'JNU Centre for Arabic & African Studies',
    location: 'New Delhi / Hybrid',
    description: 'Abstract submission deadline is next month. Great opportunity for Swabah researchers to present papers.',
    link: 'https://example.com/seminar',
    created_at: new Date(Date.now() - 172800000).toISOString(),
  },
  {
    id: 'a3',
    author_id: 'u3',
    author_name: 'Rashid Kareem',
    category: 'seeking_job',
    title: 'Seeking Transition to Academic Research / Translation Role',
    organization: 'Currently at Al-Falah School',
    location: 'Kerala / Remote',
    description: 'Planning to relocate back to Kerala next quarter. Looking for research assistantships, translation, or college-level teaching openings.',
    link: '',
    created_at: new Date(Date.now() - 3600000 * 5).toISOString(),
  },
];

export const DEMO_UPDATES: BatchUpdate[] = [
  {
    id: 'up1',
    author_id: 'u1',
    author_name: 'Muhammed Ameen',
    title: 'Welcome to Swabah Portal!',
    content: 'Please complete your profile with your current status, DH Convocation details, and educational/professional history so every batchmate can stay connected.',
    tag: 'Instruction',
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
  {
    id: 'up2',
    author_id: 'u2',
    author_name: 'Ahmad Salman',
    title: 'Monthly Academic Circle — This Saturday',
    content: 'We are hosting an online paper-review & career guidance session for all Swabah members this Saturday at 8:30 PM IST.',
    tag: 'Academic',
    created_at: new Date(Date.now() - 3600000 * 12).toISOString(),
  },
];
