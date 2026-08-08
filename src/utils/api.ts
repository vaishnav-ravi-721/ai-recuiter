import { EmailMessage } from '../types';

const parseResponse = async (res: Response) => {
  const text = await res.text();
  try {
    const json = JSON.parse(text);
    if (!res.ok) {
      throw new Error(json.error || text || 'API Error');
    }
    return json;
  } catch (e) {
    if (!res.ok) {
      throw new Error(text || res.statusText || 'API Error');
    }
    // If it was OK but not JSON, we might just return the text, or throw
    if (e instanceof Error && e.message.includes('API Error')) throw e;
    throw new Error('Invalid JSON response: ' + text);
  }
};

export const fetchEmailsApi = async (): Promise<EmailMessage[]> => {
  const res = await fetch('/api/emails');
  const json = await parseResponse(res);
  if (json.success) return json.data;
  throw new Error(json.error || 'Failed to fetch emails');
};

export const processEmailApi = async (emailSubject: string, emailBody: string, clientEmail: string, attachments?: any[]) => {
  const difficulty = localStorage.getItem('interview_difficulty') || 'medium';
  const res = await fetch('/api/gemini/process-email', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ emailSubject, emailBody, clientEmail, attachments, difficulty })
  });
  const json = await parseResponse(res);
  if (json.success) return json.data;
  throw new Error(json.error || 'Failed to process email');
};

export const fetchJobsApi = async () => {
  const res = await fetch('/api/jobs');
  const json = await parseResponse(res);
  if (json.success) return json.data;
  throw new Error(json.error || 'Failed to fetch jobs');
};

export const createJobApi = async (jobData: any) => {
  const res = await fetch('/api/jobs', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(jobData)
  });
  const json = await parseResponse(res);
  if (json.success) return json.data;
  throw new Error(json.error || 'Failed to create job');
};

export const updateJobApi = async (id: string, jobData: any) => {
  const res = await fetch(`/api/jobs/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(jobData)
  });
  const json = await parseResponse(res);
  if (json.success) return json.data;
  throw new Error(json.error || 'Failed to update job');
};

export const updateJobStatusApi = async (id: string, status: string) => {
  const res = await fetch(`/api/jobs/${id}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status })
  });
  const json = await parseResponse(res);
  if (json.success) return json.data;
  throw new Error(json.error || 'Failed to update job status');
};

export const deleteJobApi = async (id: string) => {
  const res = await fetch(`/api/jobs/${id}`, { method: 'DELETE' });
  const json = await parseResponse(res);
  if (json.success) return true;
  throw new Error(json.error || 'Failed to delete job');
};

export const fetchCandidatesApi = async () => {
  const res = await fetch('/api/candidates');
  return parseResponse(res);
};

export const extractCandidateApi = async (attachment: any, emailContext?: any) => {
  const res = await fetch('/api/candidates/extract-and-save', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ attachment, emailContext })
  });
  return parseResponse(res);
};

export const updateCandidateApi = async (id: string, candidateData: any) => {
  const res = await fetch(`/api/candidates/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(candidateData)
  });
  return parseResponse(res);
};

export const deleteCandidateApi = async (id: string) => {
  const res = await fetch(`/api/candidates/${id}`, { method: 'DELETE' });
  return parseResponse(res);
};
