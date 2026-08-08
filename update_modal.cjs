const fs = require('fs');
let code = fs.readFileSync('src/components/CandidatePreviewModal.tsx', 'utf8');

const targetProfile = `<div className="flex justify-end gap-3 p-6 border-t`;
const newProfile = `
        {data.recordingUrl && (
          <div className="px-6 pb-6">
            <h4 className={\`text-sm font-semibold mb-3 \${isDarkMode ? 'text-white' : 'text-gray-900'}\`}>
              Interview Recording
            </h4>
            <audio controls src={data.recordingUrl} className="w-full mb-4" />
            
            {data.transcription && data.transcription.channels && data.transcription.channels[0] && (
              <div className="mt-4">
                <h4 className={\`text-sm font-semibold mb-2 \${isDarkMode ? 'text-white' : 'text-gray-900'}\`}>
                  Transcription
                </h4>
                <div className={\`max-h-60 overflow-y-auto p-3 rounded-lg border \${isDarkMode ? 'border-neutral-800 bg-neutral-900' : 'border-gray-200 bg-white'}\`}>
                  {data.transcription.channels[0].alternatives[0].paragraphs?.paragraphs?.map((p: any, i: number) => (
                    <div key={i} className="mb-3">
                      <span className="font-bold text-xs uppercase text-indigo-500 mr-2">Speaker {p.speaker}</span>
                      <span className={\`text-sm \${isDarkMode ? 'text-neutral-300' : 'text-gray-700'}\`}>
                        {p.sentences.map((s: any) => s.text).join(' ')}
                      </span>
                    </div>
                  )) || (
                     <div className={\`text-sm \${isDarkMode ? 'text-neutral-300' : 'text-gray-700'}\`}>
                        {data.transcription.channels[0].alternatives[0].transcript}
                     </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
        <div className="flex justify-end gap-3 p-6 border-t`;

code = code.replace(targetProfile, newProfile);
fs.writeFileSync('src/components/CandidatePreviewModal.tsx', code);
