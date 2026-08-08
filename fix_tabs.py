with open('src/pages/Interview.tsx', 'r') as f:
    code = f.read()

# 1. Remove Analytics from tabs array
code = code.replace("                  { id: 'analytics', label: 'Analytics', icon: Activity },\n", "")

# 2. Update Data Tab Content
old_data_content = """                  <div className={`flex-1 p-4 rounded-xl border ${isDarkMode ? 'border-neutral-800 bg-neutral-900/30 text-neutral-300' : 'border-gray-200 bg-gray-50 text-gray-600'} text-sm`}>
                    {activeDataTab === 'jd' && <p>Job Description details will be displayed here.</p>}
                    {activeDataTab === 'resume' && <p>Candidate resume information will be shown here.</p>}
                    {activeDataTab === 'questions' && <p>Generated interview questions will appear here.</p>}
                  </div>"""

new_data_content = """                  <div className={`flex-1 p-4 rounded-xl border ${isDarkMode ? 'border-neutral-800 bg-neutral-900/30 text-neutral-300' : 'border-gray-200 bg-gray-50 text-gray-600'} text-sm whitespace-pre-wrap`}>
                    {activeDataTab === 'jd' && (jobData ? <p>{jobData.description}</p> : <p>Job Description details will be displayed here.</p>)}
                    {activeDataTab === 'resume' && (candidateData ? <p>{candidateData.resumeText || candidateData.resume}</p> : <p>Candidate resume information will be shown here.</p>)}
                    {activeDataTab === 'questions' && (jobData ? (
                      <ul className="list-disc pl-4 space-y-2">
                        {jobData.questions?.map((q: any, i: number) => (
                          <li key={i}>{q.question}</li>
                        ))}
                      </ul>
                    ) : <p>Generated interview questions will appear here.</p>)}
                  </div>"""

code = code.replace(old_data_content, new_data_content)

with open('src/pages/Interview.tsx', 'w') as f:
    f.write(code)
