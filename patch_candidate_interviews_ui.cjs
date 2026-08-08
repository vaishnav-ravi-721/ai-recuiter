const fs = require('fs');

let code = fs.readFileSync('src/pages/Candidates.tsx', 'utf8');

const t = `              ) : (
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
                      
                      {selectedCandidate.transcription && selectedCandidate.transcription.results.channels && selectedCandidate.transcription.results.channels[0] ? (
                        <div className={\`flex-1 overflow-y-auto p-4 rounded-xl border \${isDarkMode ? 'bg-neutral-900 border-neutral-800' : 'bg-white border-gray-200'}\`}>
                          {selectedCandidate.transcription.results.channels[0].alternatives[0].paragraphs?.paragraphs?.map((p: any, i: number) => (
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
              )}
            </div>`;

const n = `              ) : (
                <div className="flex flex-col h-full gap-4">
                  {hasInterviews || activeInterview?.recordingUrl ? (
                    <>
                      <div className={\`p-4 rounded-xl border \${isDarkMode ? 'bg-neutral-900 border-neutral-800' : 'bg-white border-gray-200'}\`}>
                        <div className="flex items-center justify-between mb-3 relative">
                           {hasInterviews ? (
                              <div className="flex gap-2 items-center w-full max-w-sm">
                                <select 
                                  value={selectedInterviewId || ''} 
                                  onChange={(e) => setSelectedInterviewId(e.target.value)}
                                  className={\`flex-1 p-2 rounded-lg text-sm font-medium border \${isDarkMode ? 'bg-neutral-800 border-neutral-700 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'}\`}
                                >
                                  {selectedCandidate.interviews?.map((intw) => (
                                    <option key={intw._id} value={intw._id}>{intw.title || 'Untitled Interview'}</option>
                                  ))}
                                </select>
                                <button 
                                  onClick={() => setShowInterviewMenuId(showInterviewMenuId === selectedInterviewId ? null : selectedInterviewId)}
                                  className={\`p-2 rounded-lg transition-colors \${isDarkMode ? 'hover:bg-neutral-800' : 'hover:bg-gray-100'}\`}
                                >
                                  <MoreVertical className="w-4 h-4" />
                                </button>
                                
                                {showInterviewMenuId === selectedInterviewId && (
                                  <div className={\`absolute right-0 top-10 mt-1 w-32 rounded-lg shadow-lg border z-10 \${isDarkMode ? 'bg-neutral-800 border-neutral-700' : 'bg-white border-gray-200'}\`}>
                                    <button 
                                      className="w-full text-left px-4 py-2 text-sm hover:bg-black/5 dark:hover:bg-white/5"
                                      onClick={() => {
                                        setEditingInterviewId(selectedInterviewId);
                                        setEditInterviewTitle(activeInterview?.title || '');
                                        setShowInterviewMenuId(null);
                                      }}
                                    >Rename</button>
                                    <button 
                                      className="w-full text-left px-4 py-2 text-sm text-red-500 hover:bg-black/5 dark:hover:bg-white/5"
                                      onClick={() => {
                                        if (selectedInterviewId) handleDeleteInterview(selectedInterviewId);
                                        setShowInterviewMenuId(null);
                                      }}
                                    >Delete</button>
                                  </div>
                                )}
                              </div>
                           ) : (
                              <h4 className={\`text-sm font-semibold \${isDarkMode ? 'text-white' : 'text-gray-900'}\`}>Interview Recording</h4>
                           )}
                        </div>
                        
                        {editingInterviewId === selectedInterviewId && selectedInterviewId ? (
                           <div className="flex items-center gap-2 mb-3">
                             <input 
                               value={editInterviewTitle}
                               onChange={(e) => setEditInterviewTitle(e.target.value)}
                               className={\`flex-1 p-2 text-sm rounded border \${isDarkMode ? 'bg-neutral-800 border-neutral-700 text-white' : 'bg-white border-gray-300'}\`}
                             />
                             <button 
                               onClick={() => handleRenameInterview(selectedInterviewId)}
                               className="px-3 py-1.5 text-xs font-medium bg-emerald-500 text-white rounded hover:bg-emerald-600"
                             >Save</button>
                             <button 
                               onClick={() => setEditingInterviewId(null)}
                               className={\`px-3 py-1.5 text-xs font-medium rounded border \${isDarkMode ? 'hover:bg-neutral-800 border-neutral-700' : 'hover:bg-gray-100 border-gray-300'}\`}
                             >Cancel</button>
                           </div>
                        ) : null}

                        <audio 
                          ref={audioRef}
                          controls 
                          src={activeInterview?.recordingUrl} 
                          className="w-full"
                          onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
                        />
                      </div>
                      
                      {activeInterview?.transcription && activeInterview.transcription.results?.channels && activeInterview.transcription.results.channels[0] ? (
                        <div className={\`flex-1 overflow-y-auto p-4 rounded-xl border \${isDarkMode ? 'bg-neutral-900 border-neutral-800' : 'bg-white border-gray-200'}\`}>
                          {activeInterview.transcription.results.channels[0].alternatives[0].paragraphs?.paragraphs?.map((p: any, i: number) => (
                            <div key={i} className={\`mb-4 flex gap-3 \${p.speaker === 0 ? 'flex-row-reverse' : ''}\`}>
                              <div className={\`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-xs font-bold text-white \${p.speaker === 0 ? 'bg-emerald-500' : 'bg-indigo-600'}\`}>
                                {p.speaker === 0 ? 'C' : 'AI'}
                              </div>
                              <div className={\`flex-1 flex flex-col \${p.speaker === 0 ? 'items-end' : ''}\`}>
                                <div className="text-xs font-semibold mb-1">{p.speaker === 0 ? 'Candidate' : 'AI Recruiter'}</div>
                                <div className={\`text-sm p-3 rounded-2xl \${p.speaker === 0 ? 'rounded-tr-none bg-indigo-600 text-white' : (isDarkMode ? 'rounded-tl-none bg-neutral-800 text-neutral-200' : 'rounded-tl-none bg-gray-100 text-gray-800')}\`}>
                                  {p.sentences?.map((s: any, j: number) => (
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
              )}
            </div>`;

code = code.replace(t, n);

// also need to import MoreVertical
if (!code.includes('MoreVertical')) {
  code = code.replace("Search, Calendar, Plus, X, Upload", "Search, Calendar, Plus, X, Upload, MoreVertical");
}

fs.writeFileSync('src/pages/Candidates.tsx', code);
