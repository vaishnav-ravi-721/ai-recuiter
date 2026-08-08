import { generateContentWithFallback } from '../services/aiService';
import express from 'express';
import Candidate from '../models/Candidate';
import { JobModel } from '../models/Job';
import { createClient } from '@supabase/supabase-js';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';
dotenv.config();

const router = express.Router();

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

// Get all candidates
router.get('/', async (req, res) => {
  try {
    const candidates = await Candidate.find().sort({ createdAt: -1 });
    
    // Migrate legacy candidates
    let migratedAny = false;
    for (let c of candidates) {
      if (c.recordingUrl && (!c.interviews || c.interviews.length === 0)) {
        c.interviews = [{
          title: 'Initial Interview',
          recordingUrl: c.recordingUrl,
          transcription: c.transcription
        }];
        c.recordingUrl = undefined;
        c.transcription = undefined;
        await c.save();
        migratedAny = true;
      }
    }
    
    if (migratedAny) {
      const updatedCandidates = await Candidate.find().sort({ createdAt: -1 });
      return res.json(updatedCandidates);
    }

    res.json(candidates);
  } catch (error) {
    console.error('Error fetching candidates:', error);
    res.status(500).json({ error: 'Failed to fetch candidates' });
  }
});

// Extract data from attachment and create candidate
router.post('/extract-and-save', async (req, res) => {
  try {
    const { attachment, emailContext } = req.body;
    
    const fileExt = attachment.filename.split('.').pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
    
    let fileBuffer;
    if (attachment.content.includes('base64,')) {
      fileBuffer = Buffer.from(attachment.content.split('base64,')[1], 'base64');
    } else {
      fileBuffer = Buffer.from(attachment.content, 'base64');
    }

    
    
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    
    const activeJobs = await JobModel.find({ status: 'Active' });
    const jobOptions = activeJobs.map(j => ({ id: j.id, title: j.title, jd: j.jdContent }));
    
    const prompt = `You are an AI recruiter. You are given a resume. Extract the following information and return it in strictly JSON format. If no resume text is found, infer as unknown. Here is the context from the email body: ${emailContext?.body || ''}. 
    IMPORTANT: You must evaluate the resume against the following active jobs and pick the BEST matching job title. 
    Active Jobs: ${JSON.stringify(jobOptions)}.
    If the resume is a strong match for one of these active jobs, set "role" to that job's title, and set "matchesJD" to true.
    If the resume does NOT match any of these active jobs, set "role" to "Not Selected" and set "matchesJD" to false.`;
    
    const contents = [
      { text: prompt },
      { 
        inlineData: { 
          mimeType: attachment.contentType || 'application/pdf', 
          data: attachment.content.replace(/^data:.*?;base64,/, '') 
        } 
      }
    ];

    const response = await generateContentWithFallback(ai, contents, {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING, description: "Candidate Full Name" },
            email: { type: Type.STRING, description: "candidate@email.com" },
            role: { type: Type.STRING, description: "Inferred applied role or primary title" },
            score: { type: Type.INTEGER, description: "A number from 1 to 100 based on the resume quality and standard requirements for the role" },
            status: { type: Type.STRING, enum: ["Recommended", "Pending", "Rejected"] },
            strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
            weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
            matchesJD: { type: Type.BOOLEAN, description: "Whether the candidate matches an active job" }
          },
          required: ["name", "email", "role", "score", "status", "strengths", "weaknesses", "matchesJD"]
        }
    });

    let aiText = response.text || "{}";
    const jsonMatch = aiText.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      aiText = jsonMatch[0];
    }
    const candidateData = JSON.parse(aiText);

    // Upload to Supabase only if AI succeeds and supabase client is configured
    let resumeUrl = '';
    
    const supabase = getSupabase();
    if (supabase) {
      const bucket = 'resumes';
      const { data: uploadData, error: uploadError } = await supabase
        .storage
        .from(bucket)
        .upload(fileName, fileBuffer, {
          contentType: attachment.contentType,
          upsert: true
        });

      if (uploadError) {
        console.error('Supabase upload error:', uploadError);
        const { data: buckets } = await supabase.storage.listBuckets();
        if (!buckets?.find((b: any) => b.name === bucket)) {
           await supabase.storage.createBucket(bucket, { public: true });
           await supabase.storage.from(bucket).upload(fileName, fileBuffer, {
             contentType: attachment.contentType,
             upsert: true
           });
        }
      }

      const { data: publicUrlData } = supabase.storage.from(bucket).getPublicUrl(fileName);
      resumeUrl = publicUrlData.publicUrl;
    }

    const name = candidateData.name || 'Unknown Candidate';
    const initials = name.split(' ').map((n) => n[0]).join('').substring(0, 2).toUpperCase() || 'UC';
    
    const newCandidate = new Candidate({
      name,
      email: candidateData.email || 'unknown@example.com',
      initials,
      role: candidateData.role || 'Not Selected',
      matchesJD: candidateData.matchesJD || false,
      score: candidateData.score || 50,
      status: candidateData.status || 'Pending',
      date: new Date().toISOString().split('T')[0],
      strengths: candidateData.strengths || [],
      weaknesses: candidateData.weaknesses || [],
      resumeUrl,
      resumeFilename: attachment.filename,
      resumeContentType: attachment.contentType
    });

    await newCandidate.save();
    res.json(newCandidate);
  } catch (error: any) {
    console.error('Error extracting and saving:', error);
    res.status(500).json({ error: error.message, stack: error.stack });
  }
});

// Create a simple candidate (no extraction)
router.post('/', async (req, res) => {
  try {
    const data = req.body;
    const name = data.name || 'Unknown Candidate';
    const initials = name.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase() || 'UC';
    
    let resumeUrl = undefined;
    if (data.resumeBase64 && data.resumeFilename) {
      const supabase = getSupabase();
      if (supabase) {
        const bucket = 'resumes';
        const fileExt = data.resumeFilename.split('.').pop();
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
        const fileBuffer = Buffer.from(data.resumeBase64.split('base64,').pop(), 'base64');
        
        await supabase.storage.from(bucket).upload(fileName, fileBuffer, {
          contentType: data.resumeContentType || 'application/pdf',
          upsert: true
        });
        const { data: publicUrlData } = supabase.storage.from(bucket).getPublicUrl(fileName);
        resumeUrl = publicUrlData.publicUrl;
      }
    }
    
    const newCandidate = new Candidate({
      name,
      email: data.email || 'unknown@example.com',
      initials,
      role: data.role || 'Not Selected',
      matchesJD: data.matchesJD || false,
      score: data.score || 50,
      status: data.status || 'Pending',
      date: new Date().toISOString().split('T')[0],
      strengths: data.strengths || [],
      weaknesses: data.weaknesses || [],
      resumeUrl: resumeUrl || data.resumeUrl,
      resumeFilename: data.resumeFilename,
      resumeContentType: data.resumeContentType
    });
    
    await newCandidate.save();
    res.json(newCandidate);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to create candidate' });
  }
});

// Update candidate (from modal)
router.put('/:id', async (req, res) => {
  try {
    const data = req.body;
    if (data.resumeBase64 && data.resumeFilename) {
      const supabase = getSupabase();
      if (supabase) {
        const bucket = 'resumes';
        const fileExt = data.resumeFilename.split('.').pop();
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
        const fileBuffer = Buffer.from(data.resumeBase64.split('base64,').pop(), 'base64');
        
        await supabase.storage.from(bucket).upload(fileName, fileBuffer, {
          contentType: data.resumeContentType || 'application/pdf',
          upsert: true
        });
        const { data: publicUrlData } = supabase.storage.from(bucket).getPublicUrl(fileName);
        data.resumeUrl = publicUrlData.publicUrl;
      }
    }
    
    const candidate = await Candidate.findByIdAndUpdate(req.params.id, data, { new: true });
    res.json(candidate);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update candidate' });
  }
});

// Delete candidate
router.delete('/:id', async (req, res) => {
    try {
        await Candidate.findByIdAndDelete(req.params.id);
        res.json({ success: true });
    } catch(err) {
        res.status(500).json({ error: 'Failed to delete candidate' });
    }
})


// Rename interview
router.put('/:id/interviews/:interviewId/rename', async (req, res) => {
  try {
    const candidate = await Candidate.findById(req.params.id);
    if (!candidate || !candidate.interviews) return res.status(404).json({ error: 'Not found' });
    
    const interview = candidate.interviews.find((i: any) => i._id && i._id.toString() === req.params.interviewId);
    if (interview) {
      interview.title = req.body.title;
      await candidate.save();
      res.json(candidate);
    } else {
      res.status(404).json({ error: 'Interview not found' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Failed to rename interview' });
  }
});

// Delete interview
router.delete('/:id/interviews/:interviewId', async (req, res) => {
  try {
    const candidate = await Candidate.findById(req.params.id);
    if (!candidate || !candidate.interviews) return res.status(404).json({ error: 'Not found' });
    
    candidate.interviews = candidate.interviews.filter((i: any) => !i._id || i._id.toString() !== req.params.interviewId);
    await candidate.save();
    res.json(candidate);
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete interview' });
  }
});

export default router;
