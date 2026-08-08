const fs = require('fs');

let aiCode = fs.readFileSync('server/routes/aiRoutes.ts', 'utf8');

const t1 = `      const candidate = await Candidate.findById(roomId);
      if (candidate) {
        candidate.recordingUrl = recordingUrl;
        await candidate.save();`;

const n1 = `      const candidate = await Candidate.findById(roomId);
      if (candidate) {
        candidate.recordingUrl = recordingUrl;
        const interviewTitle = \`Interview \${(candidate.interviews?.length || 0) + 1}\`;
        candidate.interviews = candidate.interviews || [];
        candidate.interviews.push({
          title: interviewTitle,
          recordingUrl: recordingUrl,
          createdAt: new Date()
        });
        await candidate.save();
        const interviewIndex = candidate.interviews.length - 1;`;

const t2 = `          dgClient.listen.v1.media.transcribeUrl(
            { url: recordingUrl, model: 'nova-3', language: 'multi', smart_format: true, punctuate: true, diarize: true, utterances: true }
          ).then(async (response) => {
            const transcriptData = response;
            if (transcriptData) {
              candidate.transcription = transcriptData;
              await candidate.save();
              console.log('Saved transcription for candidate', roomId);
            }
          })`;

const n2 = `          dgClient.listen.v1.media.transcribeUrl(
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
          })`;

aiCode = aiCode.replace(t1, n1).replace(t2, n2);
fs.writeFileSync('server/routes/aiRoutes.ts', aiCode);
