export interface User {
  id: number;
  name: string;
  email: string;
  is_admin: boolean;
  created_at: string;
}

export interface Document {
  id: number;
  user_id: number;
  title: string;
  type: string;
  input_notes: string;
  generated_output: string | null;
  score: number | null;
  revisions: number;
  critic_feedback: string[] | null;
  created_at: string;
}

export interface AuthToken {
  access_token: string;
  token_type: string;
  user: User;
}

export interface AdminStats {
  total_users: number;
  total_documents: number;
  average_score: number;
}
