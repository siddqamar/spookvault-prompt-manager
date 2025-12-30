export interface Prompt {
  id: string;
  user_id?: string;
  title: string;
  content: string;
  tags: string[];
  is_pinned: boolean; // Changed from isPinned to match DB
  created_at: string; // Changed from number to string (ISO date)
}

export type PromptAction = 'create' | 'edit' | 'delete' | 'copy' | 'pin';