import { DeepgramClient } from "@deepgram/sdk";
import Candidate from '../models/Candidate';

import { Router, raw } from 'express';
import { extractAndGenerateJD, generateQuestions, evaluateInterview, analyzeTranscriptBlock, transliterateHinglish } from '../services/aiService';
import { createClient } from '@supabase/supabase-js';
import nodemailer from 'nodemailer';

const router = Router();

router.post('/transliterate', async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ error: 'text is required' });
    const result = await transliterateHinglish(text);
    res.json({ success: true, text: result });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to transliterate' });
  }
});

// Configure nodemailer transporter using env variables
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.EMAIL_PORT || '587'), // Note: Usually SMTP port is 587 or 465. 993 is IMAP (for receiving).
  secure: process.env.EMAIL_PORT === '465',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD
  }
});

let supabaseClient = null;
const getSupabase = () => {
  if (supabaseClient) return supabaseClient;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_KEY;
  if (url && key) {
    supabaseClient = createClient(url, key);
  }
  return supabaseClient;
};

router.get('/deepgram-token', (req, res) => {
  if (!process.env.DEEPGRAM_API_KEY) {
    return res.status(500).json({ error: 'DEEPGRAM_API_KEY is not set' });
  }
  res.json({ success: true, key: process.env.DEEPGRAM_API_KEY });
});

router.post('/send-interview-link', async (req, res) => {
  try {
    const { candidateEmail, interviewUrl } = req.body;
    
    if (!candidateEmail || !interviewUrl) {
      return res.status(400).json({ error: 'candidateEmail and interviewUrl are required' });
    }
    
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASSWORD) {
      console.warn('Email configuration is missing on the server. Simulated sending email.');
      return res.json({ success: true, simulated: true });
    }
    
    // We should probably force smtp.gmail.com since IMAP port was provided for host
    const actualTransporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD
      }
    });

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: candidateEmail,
      subject: 'Interview Link - Please Join',
      text: `Hello,

Please join your interview using the following link:
${interviewUrl}

Best regards,
Recruitment Team`,
      html: `<p>Hello,</p><p>Please join your interview using the following link:</p><p><a href="${interviewUrl}">Join Interview</a></p><p>Best regards,<br/>Recruitment Team</p>`
    };

    await actualTransporter.sendMail(mailOptions);
    
    res.json({ success: true });
  } catch (error: any) {
    console.error('Send interview link error:', error);
    res.status(500).json({ error: error.message || 'Failed to send email' });
  }
});

router.post('/upload-recording/:roomId', raw({ type: 'audio/webm', limit: '100mb' }), async (req, res) => {
  try {
    const { roomId } = req.params;
    const buffer = req.body;
    
    const supabase = getSupabase();
    if (!supabase) {
      return res.status(500).json({ error: 'Supabase credentials not configured' });
    }
    
    if (!buffer || !Buffer.isBuffer(buffer) || buffer.length === 0) {
      return res.status(400).json({ error: 'No audio data provided' });
    }
    
    const fileName = `interview-${roomId}-${Date.now()}.webm`;
    
    const bucket = 'interviews';
    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(fileName, buffer, {
        contentType: 'audio/webm',
        upsert: true
      });
      
    if (error) {
      console.error('Supabase upload error:', error);
      const { data: buckets } = await supabase.storage.listBuckets();
      if (!buckets?.find((b: any) => b.name === bucket)) {
         await supabase.storage.createBucket(bucket, { public: true });
         await supabase.storage.from(bucket).upload(fileName, buffer, {
           contentType: 'audio/webm',
           upsert: true
         });
      } else {
         return res.status(500).json({ error: error.message });
      }
    }
    
    const { data: publicUrlData } = supabase.storage.from('interviews').getPublicUrl(fileName);
    const recordingUrl = publicUrlData.publicUrl;
    
    try {
      // Find candidate and update recordingUrl
      const candidate = await Candidate.findById(roomId);
      if (candidate) {
        candidate.recordingUrl = recordingUrl;
        const interviewTitle = `Interview ${(candidate.interviews?.length || 0) + 1}`;
        candidate.interviews = candidate.interviews || [];
        candidate.interviews.push({
          title: interviewTitle,
          recordingUrl: recordingUrl,
          createdAt: new Date()
        });
        await candidate.save();
        const interviewIndex = candidate.interviews.length - 1;
        
        // Trigger Deepgram pre-recorded transcription in background
        const dgKey = process.env.DEEPGRAM_API_KEY;
        if (dgKey) {
          const dgClient = new DeepgramClient({ apiKey: dgKey });
          // Run asynchronously
          dgClient.listen.v1.media.transcribeUrl(
            { url: recordingUrl, model: 'nova-3', language: 'multi', smart_format: true, punctuate: true, diarize: true, utterances: true }
          ).then(async (response) => {
            const transcriptData = response;
            if (transcriptData) {
              const freshCandidate = await Candidate.findById(roomId);
              if (freshCandidate) {
                  freshCandidate.transcription = transcriptData;
                  if (freshCandidate.interviews && freshCandidate.interviews[interviewIndex]) {
                      freshCandidate.interviews[interviewIndex].transcription = transcriptData;
                  }
                  await freshCandidate.save();
                  console.log('Saved transcription for candidate', roomId);
              }
            }
          }).catch(err => {
            console.error('Deepgram prerecorded error:', err);
          });
        }
      }
    } catch (dbErr) {
      console.error('Error updating candidate recording:', dbErr);
    }
    
    res.json({ success: true, path: data.path, recordingUrl });
  } catch (err: any) {
    console.error('Upload route error:', err);
    res.status(500).json({ error: err.message || 'Internal server error' });
  }
});

router.post('/process-email', async (req, res) => {
  try {
    const { emailSubject, emailBody, clientName, clientEmail, attachments, difficulty } = req.body;
    console.log('API received email from:', clientEmail, 'Attachments count:', attachments?.length);
    if(attachments && attachments.length > 0) {
      attachments.forEach(a => console.log('Attachment:', a.filename, 'Content length:', a.content ? a.content.length : 0));
    }
    
    if (!emailBody) {
      return res.status(400).json({ error: 'Email content is required.' });
    }
    
    console.log('Extracting requirements and JD...');
    const jd = await extractAndGenerateJD(emailSubject, emailBody, clientName, clientEmail, attachments);
    
    console.log('Generating questions...');
    const questions = await generateQuestions(jd, difficulty);
    
    return res.json({ success: true, data: { requirements: jd, jd, questions } });
  } catch (error: any) {
    console.error('Error in process-email:', error);
    return res.status(500).json({ error: error.message || 'Failed to process email.' });
  }
});

router.post('/generate-questions', async (req, res) => {
  try {
    const { jobDescription, difficulty } = req.body;
    if (!jobDescription) {
      return res.status(400).json({ error: 'Job description required.' });
    }
    const data = await generateQuestions(jobDescription, difficulty);
    return res.json({ success: true, data });
  } catch (error: any) {
    console.error('Error generating questions:', error);
    return res.status(500).json({ error: error.message || 'Failed to generate screening questions.' });
  }
});

router.post('/evaluate-interview', async (req, res) => {
  try {
    const { jobDescription, candidate, interviewTranscript } = req.body;
    if (!interviewTranscript || !jobDescription || !candidate) {
      return res.status(400).json({ error: 'Interview transcript, candidate, and job description are required.' });
    }
    const data = await evaluateInterview(jobDescription, candidate, interviewTranscript);
    return res.json({ success: true, data });
  } catch (error: any) {
    console.error('Error evaluating interview:', error);
    return res.status(500).json({ error: error.message || 'Failed to evaluate interview.' });
  }
});



router.post('/analyze-transcript-block', async (req, res) => {
  try {
    const { transcriptBlock } = req.body;
    if (!transcriptBlock) {
      return res.status(400).json({ error: 'transcriptBlock is required' });
    }
    const analysis = await analyzeTranscriptBlock(transcriptBlock);
    res.json({ success: true, analysis });
  } catch (error: any) {
    console.error('Analyze transcript block error:', error);
    res.status(500).json({ error: error.message || 'Failed to analyze transcript' });
  }
});

export default router;
