// أنواع الصفوف كما في قاعدة البيانات.
// لاحقًا: استبدليها بالأنواع المولّدة:  supabase gen types typescript --linked > src/database.ts
import type { ApplicationStatus, MessageKind, Role, SubmissionStatus } from "./constants";

export interface Profile {
  id: string;
  role: Role;
  full_name: string;
  username: string | null;
  avatar_path: string | null;
  grade: 8 | 9 | null;
  area: string | null;
  group_id: string | null;
  bio: string | null;
  public_portfolio: boolean;
  created_at: string;
  updated_at: string;
}

export interface Group {
  id: string;
  name: string;
  mentor_id: string | null;
  created_at: string;
}

export interface Week {
  id: string;
  number: number;
  title: string;
  summary: string | null;
  task: string | null;
  video_url: string | null;
  published: boolean;
  created_at: string;
}

export interface Submission {
  id: string;
  student_id: string;
  week_id: string;
  title: string;
  game_url: string | null;
  description: string | null;
  cover_path: string | null;
  status: SubmissionStatus;
  mentor_feedback: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Application {
  id: string;
  student_name: string;
  grade: 8 | 9;
  area: string;
  guardian_name: string;
  guardian_phone: string;
  has_phone_at_home: boolean;
  notes: string | null;
  guardian_consent: boolean;
  status: ApplicationStatus;
  student_id: string | null;
  handled_by: string | null;
  created_at: string;
}

export interface Message {
  id: string;
  kind: MessageKind;
  name: string;
  email: string | null;
  phone: string | null;
  organization: string | null;
  role_interest: string | null;
  body: string;
  is_read: boolean;
  created_at: string;
}

export interface PortfolioItem {
  week_number: number;
  week_title: string;
  title: string;
  game_url: string | null;
  description: string | null;
  cover_path: string | null;
  mentor_feedback: string | null;
  reviewed_at: string | null;
}

export interface Portfolio {
  username: string;
  first_name: string;
  full_name: string | null; // يظهر فقط للطالب نفسه ومرشده والإدارة
  avatar_path: string | null;
  bio: string | null;
  grade: 8 | 9 | null;
  items: PortfolioItem[];
}

export interface Task {
  id: string;
  kind: import("./constants").TaskKind;
  status: import("./constants").TaskStatus;
  priority: import("./constants").TaskPriority;
  title: string;
  description: string | null;
  assignee_id: string;
  created_by: string | null;
  due_date: string | null;
  position: number;
  group_id: string | null;
  week_id: string | null;
  session_date: string | null;
  present_ids: string[];
  covered: string | null;
  challenges: string | null;
  next_steps: string | null;
  photos: string[];
  rating: number | null;
  admin_note: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface TaskComment {
  id: string;
  task_id: string;
  author_id: string | null;
  body: string;
  system: boolean;
  created_at: string;
}

export interface Certificate {
  id: string;
  code: string;
  student_id: string;
  program: string;
  weeks_done: number;
  issued_by: string | null;
  issued_at: string;
  revoked: boolean;
}

export interface CertificateCheck {
  code: string;
  full_name: string;
  program: string;
  weeks_done: number;
  issued_at: string;
  revoked: boolean;
}
