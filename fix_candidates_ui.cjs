const fs = require('fs');
let code = fs.readFileSync('src/pages/Candidates.tsx', 'utf8');

// 1. Add state for audio playback
if (!code.includes('const audioRef = React.useRef')) {
  code = code.replace(
    "const [isEditingCandidate, setIsEditingCandidate] = useState(false);",
    "const [isEditingCandidate, setIsEditingCandidate] = useState(false);\n  const audioRef = React.useRef<HTMLAudioElement>(null);\n  const [currentTime, setCurrentTime] = useState(0);"
  );
}

// 2. Replace the fake transcript block
const targetTranscript = `              ) : (
                <div className={\`rounded-2xl border p-4 flex flex-col gap-4 \${
                  isDarkMode ? 'bg-neutral-900 border-neutral-800' : 'bg-white border-gray-200'
                }\`}>
                  <div className="flex gap-3">
                    <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center shrink-0">
                      <span className="text-indigo-600 font-bold text-xs">AI</span>
                    </div>
                    <div className="flex-1">
                      <div className="text-xs font-semibold mb-1">AI Recruiter</div>
                      <div className={\`text-sm p-3 rounded-2xl rounded-tl-none \${
                        isDarkMode ? 'bg-neutral-800 text-neutral-200' : 'bg-gray-100 text-gray-800'
                      }\`}>
                        Hello! Let's start with a brief introduction.
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-3 flex-row-reverse">
                    <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center shrink-0">
                      <span className="text-emerald-600 font-bold text-xs">{selectedCandidate.initials}</span>
                    </div>
                    <div className="flex-1 flex flex-col items-end">
                      <div className="text-xs font-semibold mb-1">Candidate</div>
                      <div className="text-sm p-3 rounded-2xl rounded-tr-none bg-indigo-600 text-white">
                        Hi, I have 4 years of experience building scalable applications...
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center shrink-0">
                      <span className="text-indigo-600 font-bold text-xs">AI</span>
                    </div>
                    <div className="flex-1">
                      <div className="text-xs font-semibold mb-1">AI Recruiter</div>
                      <div className={\`text-sm p-3 rounded-2xl rounded-tl-none \${
                        isDarkMode ? 'bg-neutral-800 text-neutral-200' : 'bg-gray-100 text-gray-800'
                      }\`}>
                        Great. Can you explain how you handle database indexing?
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-3 flex-row-reverse">
                    <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center shrink-0">
                      <span className="text-emerald-600 font-bold text-xs">{selectedCandidate.initials}</span>
                    </div>
                    <div className="flex-1 flex flex-col items-end">
                      <div className="text-xs font-semibold mb-1">Candidate</div>
                      <div className="text-sm p-3 rounded-2xl rounded-tr-none bg-indigo-600 text-white text-right">
                        I typically look at query execution plans and ensure foreign keys and frequent lookup columns are indexed, avoiding over-indexing which slows down writes.
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center shrink-0">
                      <span className="text-indigo-600 font-bold text-xs">AI</span>
                    </div>
                    <div className="flex-1">
                      <div className="text-xs font-semibold mb-1">AI Recruiter</div>
                      <div className={\`text-sm p-3 rounded-2xl rounded-tl-none \${
                        isDarkMode ? 'bg-neutral-800 text-neutral-200' : 'bg-gray-100 text-gray-800'
                      }\`}>
                        Spot on. Thank you.
                      </div>
                    </div>
                  </div>

                </div>
              )`;

const newTranscript = `              ) : (
                <div className="flex flex-col h-full gap-4">
                  {selectedCandidate.recordingUrl ? (
                    <>
                      <div className={\`p-4 rounded-xl border \${isDarkMode ? 'bg-neutral-900 border-neutral-800' : 'bg-white border-gray-200'}\`}>
                        <h4 className={\`text-sm font-semibold mb-3 \${isDarkMode ? 'text-white' : 'text-gray-900'}\`}>Interview Recording</h4>
                        <audio 
                          ref={audioRef}
                          controls 
                          src={selectedCandidate.recordingUrl} 
                          className="w-full"
                          onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
                        />
                      </div>
                      
                      {selectedCandidate.transcription && selectedCandidate.transcription.channels && selectedCandidate.transcription.channels[0] ? (
                        <div className={\`flex-1 overflow-y-auto p-4 rounded-xl border \${isDarkMode ? 'bg-neutral-900 border-neutral-800' : 'bg-white border-gray-200'}\`}>
                          {selectedCandidate.transcription.channels[0].alternatives[0].paragraphs?.paragraphs?.map((p: any, i: number) => (
                            <div key={i} className={\`mb-4 flex gap-3 \${p.speaker === 0 ? 'flex-row-reverse' : ''}\`}>
                              <div className={\`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-xs font-bold text-white \${p.speaker === 0 ? 'bg-emerald-500' : 'bg-indigo-600'}\`}>
                                {p.speaker === 0 ? 'C' : 'AI'}
                              </div>
                              <div className={\`flex-1 flex flex-col \${p.speaker === 0 ? 'items-end' : ''}\`}>
                                <div className="text-xs font-semibold mb-1">{p.speaker === 0 ? 'Candidate' : 'AI Recruiter'}</div>
                                <div className={\`text-sm p-3 rounded-2xl \${p.speaker === 0 ? 'rounded-tr-none bg-indigo-600 text-white' : (isDarkMode ? 'rounded-tl-none bg-neutral-800 text-neutral-200' : 'rounded-tl-none bg-gray-100 text-gray-800')}\`}>
                                  {p.sentences.map((s: any, j: number) => (
                                    <span 
                                      key={j}
                                      className={\`transition-colors \${currentTime >= s.start && currentTime <= s.end ? (p.speaker === 0 ? 'text-emerald-300 font-medium bg-black/20' : (isDarkMode ? 'text-white bg-indigo-500/30' : 'text-black bg-indigo-200/50')) : ''}\`}
                                    >
                                      {s.text}{' '}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="flex-1 flex flex-col items-center justify-center text-center opacity-50 py-10">
                          <p>Transcription is processing or not available.</p>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-center opacity-50 py-10">
                      <AlertTriangle className="w-12 h-12 mb-3" />
                      <p>Interview recording not available.</p>
                    </div>
                  )}
                </div>
              )`;

code = code.replace(targetTranscript, newTranscript);

// Also remove it from CandidatePreviewModal since it's redundant and messy there, or maybe leave it for the edit view? 
// The user just mentioned "in candidate tab, action view candidate profile, in that in interview transcript... remove this fake transcript".
// Actually wait, CandidatePreviewModal also displays the recording.
// The user might be referring to either. Let's make sure the Candidates.tsx looks pristine.

fs.writeFileSync('src/pages/Candidates.tsx', code);
console.log('Fixed candidates UI');
