const fs = require('fs');
let code = fs.readFileSync('server/routes/aiRoutes.ts', 'utf8');

if (!code.includes("import Candidate from '../models/Candidate';")) {
  code = "import Candidate from '../models/Candidate';\\n" + code;
}
if (!code.includes("import { createClient as createDeepgramClient } from '@deepgram/sdk';")) {
  code = "import { createClient as createDeepgramClient } from '@deepgram/sdk';\\n" + code;
}

const targetUpload = `    if (error) {
      console.error('Supabase upload error:', error);
      return res.status(500).json({ error: error.message });
    }
    
    res.json({ success: true, path: data.path });`;

const newUpload = `    if (error) {
      console.error('Supabase upload error:', error);
      return res.status(500).json({ error: error.message });
    }
    
    const { data: publicUrlData } = supabase.storage.from('interviews').getPublicUrl(fileName);
    const recordingUrl = publicUrlData.publicUrl;
    
    try {
      // Find candidate and update recordingUrl
      const candidate = await Candidate.findById(roomId);
      if (candidate) {
        candidate.recordingUrl = recordingUrl;
        await candidate.save();
        
        // Trigger Deepgram pre-recorded transcription in background
        const dgKey = process.env.DEEPGRAM_API_KEY;
        if (dgKey) {
          const dgClient = createDeepgramClient(dgKey);
          // Run asynchronously
          dgClient.listen.prerecorded.transcribeUrl(
            { url: recordingUrl },
            { model: 'nova-3', language: 'multi', smart_format: true, punctuate: true, diarize: true, utterances: true }
          ).then(async (response) => {
            const transcriptData = response.result;
            if (transcriptData) {
              candidate.transcription = transcriptData;
              await candidate.save();
              console.log('Saved transcription for candidate', roomId);
            }
          }).catch(err => {
            console.error('Deepgram prerecorded error:', err);
          });
        }
      }
    } catch (dbErr) {
      console.error('Error updating candidate recording:', dbErr);
    }
    
    res.json({ success: true, path: data.path, recordingUrl });`;

code = code.replace(targetUpload, newUpload);
fs.writeFileSync('server/routes/aiRoutes.ts', code);
console.log('Fixed upload route');
