export type Tab = 'dashboard' | 'emails' | 'jobs' | 'candidates' | 'interview' | 'settings' | 'recruiters';

export interface EmailAttachment {
  filename: string;
  contentType: string;
  size: number;
  content: string; // base64 string
}

export interface EmailMessage {
  id: number | string;
  from: string;
  fromName: string;
  subject: string;
  date: string;
  snippet: string;
  body: string;
  attachments?: EmailAttachment[];
}
