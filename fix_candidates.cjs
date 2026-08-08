const fs = require('fs');
let code = fs.readFileSync('server/routes/candidateRoutes.ts', 'utf8');

// Replace extract-and-save
const startStr = "router.post('/extract-and-save', async (req, res) => {";
const endStr = "// Create a simple candidate (no extraction)";

const before = code.substring(0, code.indexOf(startStr));
const after = code.substring(code.indexOf(endStr));

const newRoute = `router.post('/extract-and-save', async (req, res) => {
  try {
    const { attachment, emailContext } = req.body;
    
    const fileExt = attachment.filename.split('.').pop();
    const fileName = \`\${Date.now()}-\${Math.random().toString(36).substring(7)}.\${fileExt}\`;
    
    let fileBuffer;
    if (attachment.content.includes('base64,')) {
      fileBuffer = Buffer.from(attachment.content.split('base64,')[1], 'base64');
    } else {
      fileBuffer = Buffer.from(attachment.content, 'base64');
    }

    const { generateContentWithFallback } = await import('../services/aiService.js');
    const { GoogleGenAI, Type } = require('@google/genai');
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    
    const prompt = \`You are an AI recruiter. You are given a resume. Extract the following information and return it in strictly JSON format. If no resume text is found, infer as unknown. Here is the context from the email body: \${emailContext?.body || ''}\`;
    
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
            weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: ["name", "email", "role", "score", "status", "strengths", "weaknesses"]
        }
    });

    const candidateData = JSON.parse(response.text || "{}");

    // Upload to Supabase only if AI succeeds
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
      if (!buckets?.find(b => b.name === bucket)) {
         await supabase.storage.createBucket(bucket, { public: true });
         await supabase.storage.from(bucket).upload(fileName, fileBuffer, {
           contentType: attachment.contentType,
           upsert: true
         });
      }
    }

    const { data: publicUrlData } = supabase.storage.from(bucket).getPublicUrl(fileName);
    const resumeUrl = publicUrlData.publicUrl;

    const name = candidateData.name || 'Unknown Candidate';
    const initials = name.split(' ').map((n) => n[0]).join('').substring(0, 2).toUpperCase() || 'UC';
    
    const newCandidate = new Candidate({
      name,
      email: candidateData.email || 'unknown@example.com',
      initials,
      role: candidateData.role || 'General Applicant',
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

`;

fs.writeFileSync('server/routes/candidateRoutes.ts', before + newRoute + after);
