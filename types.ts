export interface User {
  id: string;
  name: string;
  device: string;
  avatar: string;
  status: 'idle' | 'receiving' | 'sent';
}

export interface ShareData {
  file: File | null;
  caption: string;
  previewUrl: string | null;
}

export interface GeminiAnalysis {
  caption: string;
  hashtags: string[];
}
