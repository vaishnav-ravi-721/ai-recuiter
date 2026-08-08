const fs = require('fs');
let code = fs.readFileSync('src/pages/Interview.tsx', 'utf8');

// The new Transcript type in useWebRTC has text, speaker, isSpeechFinal, etc.
// Replace the transcript processing logic
const targetLogic = `    const checkForBlock = async () => {
      // Analyze when candidate finishes speaking (i.e. speaker switches back to interviewer, or long time elapsed)
      const t = transcriptRef.current;
      if (t.length === 0) return;
      
      const latest = t[t.length - 1];
      
      // Basic heuristic: if we have more than 2 items since last analysis, and speaker just changed
      const unanalyzed = t.slice(lastAnalyzedIndex.current);
      
      const speakerChanged = unanalyzed.length > 0 && t.length > 2 && t[t.length - 2].speaker !== latest.speaker;
      const enoughContent = unanalyzed.length >= 3;
      
      if (!isAnalyzing && (speakerChanged || enoughContent)) {
        setIsAnalyzing(true);
        lastAnalyzedIndex.current = t.length;
        
        try {
          const res = await fetch('/api/gemini/analyze-transcript-block', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ transcriptBlock: unanalyzed })
          });
          if (res.ok) {
            const data = await res.json();
            if (data.analysis) {
               setLiveAnalytics(prev => [data.analysis, ...prev]);
            }
          }
        } catch (err) {
          console.error(err);
        } finally {
          setIsAnalyzing(false);
        }
      }
    };
    
    checkForBlock();`;

const newLogic = `    const checkForBlock = async () => {
      const t = transcriptRef.current;
      if (t.length === 0) return;
      
      // Only consider finalized speech blocks for analysis
      const unanalyzed = t.slice(lastAnalyzedIndex.current).filter(b => b.isSpeechFinal);
      if (unanalyzed.length === 0) return;
      
      const latest = t[t.length - 1];
      // Check if speaker changed among finalized blocks, or if we have enough finalized blocks
      let speakerChanged = false;
      if (lastAnalyzedIndex.current > 0 && unanalyzed.length > 0) {
        speakerChanged = t[lastAnalyzedIndex.current - 1].speaker !== unanalyzed[unanalyzed.length - 1].speaker;
      }
      const enoughContent = unanalyzed.length >= 2;
      
      if (!isAnalyzing && (speakerChanged || enoughContent)) {
        setIsAnalyzing(true);
        // We will advance the index by how many finalized items we processed
        const lastFinalizedIdx = t.map((b, idx) => b.isSpeechFinal ? idx : -1).filter(idx => idx !== -1).pop();
        if (lastFinalizedIdx !== undefined) {
          lastAnalyzedIndex.current = lastFinalizedIdx + 1;
        }
        
        try {
          const res = await fetch('/api/gemini/analyze-transcript-block', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ transcriptBlock: unanalyzed })
          });
          if (res.ok) {
            const data = await res.json();
            if (data.analysis) {
               setLiveAnalytics(prev => [data.analysis, ...prev]);
            }
          }
        } catch (err) {
          console.error(err);
        } finally {
          setIsAnalyzing(false);
        }
      }
    };
    
    checkForBlock();`;

code = code.replace(targetLogic, newLogic);

// We need to also add styling for finalized text and interim text
// Update the rendering logic:
const targetRender = `                    transcript.map((t, i) => (
                      <div key={i} className={\`flex gap-3 text-sm \${t.speaker === 'interviewer-user' ? 'flex-row-reverse' : ''}\`}>
                        <div className={\`w-8 h-8 rounded-full \${t.speaker === 'interviewer-user' ? 'bg-indigo-600' : 'bg-neutral-700'} flex items-center justify-center shrink-0 text-xs font-bold text-white\`}>
                          {t.speaker === 'interviewer-user' ? 'ME' : 'SJ'}
                        </div>
                        <div className={\`p-3 rounded-xl max-w-[85%] \${t.speaker === 'interviewer-user' ? (isDarkMode ? 'bg-indigo-600 text-white' : 'bg-indigo-500 text-white') : (isDarkMode ? 'bg-neutral-800 text-neutral-300' : 'bg-white border text-gray-700')}\`}>
                          {t.text}
                        </div>
                      </div>
                    ))`;

const newRender = `                    transcript.map((t, i) => (
                      <div key={t.id || i} className={\`flex gap-3 text-sm \${t.speaker === 'interviewer-user' ? 'flex-row-reverse' : ''}\`}>
                        <div className={\`w-8 h-8 rounded-full \${t.speaker === 'interviewer-user' ? 'bg-indigo-600' : 'bg-neutral-700'} flex items-center justify-center shrink-0 text-xs font-bold text-white\`}>
                          {t.speaker === 'interviewer-user' ? 'ME' : 'SJ'}
                        </div>
                        <div className={\`p-3 rounded-xl max-w-[85%] \${t.speaker === 'interviewer-user' ? (isDarkMode ? 'bg-indigo-600 text-white' : 'bg-indigo-500 text-white') : (isDarkMode ? 'bg-neutral-800 text-neutral-300' : 'bg-white border text-gray-700')}\`}>
                          {t.text}
                          {!t.isSpeechFinal && <span className="ml-1 inline-block w-1.5 h-3 bg-current animate-pulse opacity-50 align-middle rounded-sm"></span>}
                        </div>
                      </div>
                    ))`;

code = code.replace(targetRender, newRender);

fs.writeFileSync('src/pages/Interview.tsx', code);
