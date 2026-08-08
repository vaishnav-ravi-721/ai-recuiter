const fs = require('fs');
let code = fs.readFileSync('src/pages/Candidates.tsx', 'utf8');

code = code.replace("resumeContentType?: string;", "resumeContentType?: string;\\n  recordingUrl?: string;\\n  transcription?: any;");

const targetProfile = `<div className="mt-8 flex justify-end gap-3">`;

const newProfile = `
              {selectedCandidate.recordingUrl && (
                <div className={\`mt-6 p-4 rounded-xl border \${isDarkMode ? 'border-neutral-800 bg-neutral-900/50' : 'border-gray-200 bg-gray-50/50'}\`}>
                  <h4 className={\`text-sm font-semibold mb-3 \${isDarkMode ? 'text-white' : 'text-gray-900'}\`}>
                    Interview Recording
                  </h4>
                  <audio controls src={selectedCandidate.recordingUrl} className="w-full mb-4" />
                  
                  {selectedCandidate.transcription && selectedCandidate.transcription.channels && selectedCandidate.transcription.channels[0] && (
                    <div className="mt-4">
                      <h4 className={\`text-sm font-semibold mb-2 \${isDarkMode ? 'text-white' : 'text-gray-900'}\`}>
                        Transcription
                      </h4>
                      <div className={\`max-h-60 overflow-y-auto p-3 rounded-lg border \${isDarkMode ? 'border-neutral-800 bg-neutral-900' : 'border-gray-200 bg-white'}\`}>
                        {selectedCandidate.transcription.channels[0].alternatives[0].paragraphs?.paragraphs?.map((p: any, i: number) => (
                          <div key={i} className="mb-3">
                            <span className="font-bold text-xs uppercase text-indigo-500 mr-2">Speaker {p.speaker}</span>
                            <span className={\`text-sm \${isDarkMode ? 'text-neutral-300' : 'text-gray-700'}\`}>
                              {p.sentences.map((s: any) => s.text).join(' ')}
                            </span>
                          </div>
                        )) || (
                           <div className={\`text-sm \${isDarkMode ? 'text-neutral-300' : 'text-gray-700'}\`}>
                              {selectedCandidate.transcription.channels[0].alternatives[0].transcript}
                           </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}
              
              <div className="mt-8 flex justify-end gap-3">`;

code = code.replace(targetProfile, newProfile);

fs.writeFileSync('src/pages/Candidates.tsx', code);
