export interface HistoryItem {
  id: string;
  type: 'education' | 'work';
  title: string;
  organization: string;
  period: string;
  description?: string;
}

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  avatar_url: string;
  whatsapp_number: string;
  dh_education_status: 'Completed' | 'Pursuing' | 'Dropped' | 'Other';
  dh_convocation_status: 'Convocated' | 'Next Year Convocation' | 'Pending' | 'Not Applicable';
  external_education: string;
  status_now: string;
  major_achievements: string;
  skills: string[];
  interests: string[];
  history: HistoryItem[];
  is_admin: boolean;
  profile_completed: boolean;
}

export interface AboutContent {
  id: number;
  portal_title: string;
  portal_subtitle: string;
  portal_description: string;
  missions: string;
  batch_story: string;
}

export interface CommitteeMember {
  id: string;
  name: string;
  role: string;
  photo_url: string;
  bio: string;
  sort_order: number;
}

export interface ADCPost {
  id: string;
  author_id: string;
  author_name?: string;
  author_avatar?: string;
  category: 'job_vacancy' | 'academic_opportunity' | 'seeking_job';
  title: string;
  organization: string;
  location: string;
  description: string;
  link: string;
  created_at: string;
}

export interface BatchUpdate {
  id: string;
  author_id: string;
  author_name?: string;
  author_avatar?: string;
  title: string;
  content: string;
  tag: 'General' | 'Academic' | 'Instruction' | 'Urgent';
  created_at: string;
}
