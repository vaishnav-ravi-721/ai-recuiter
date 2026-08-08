import re
with open('src/components/CandidatePreviewModal.tsx', 'r') as f:
    code = f.read()

edit_mode_resume = """                <div>
                  <label className="text-sm text-gray-500 mb-1 block">Resume Attachment</label>
                  <input 
                    type="file"
                    className={`w-full p-2 border rounded-lg ${isDarkMode ? 'bg-neutral-800 border-neutral-700' : 'bg-white'}`}
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        const file = e.target.files[0];
                        const reader = new FileReader();
                        reader.onloadend = () => {
                          handleChange('resumeBase64', reader.result);
                          handleChange('resumeFilename', file.name);
                          handleChange('resumeContentType', file.type);
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                  />
                  {editedData.resumeFilename && <p className="text-xs text-gray-500 mt-1">Selected: {editedData.resumeFilename}</p>}
                </div>
              </>"""

code = code.replace("              </>", edit_mode_resume)

static_mode_resume = """                <div>
                  <h3 className="font-bold mb-2">Weaknesses</h3>
                  <ul className="list-disc pl-5 space-y-1 text-sm text-red-600 dark:text-red-400">
                    {editedData.weaknesses?.map((s: string, i: number) => <li key={i}>{s}</li>)}
                  </ul>
                </div>
                
                {(editedData.resumeUrl || editedData.resumeFilename) && (
                  <div>
                    <h3 className="font-bold mb-2">Attachment</h3>
                    {editedData.resumeUrl ? (
                      <a 
                        href={editedData.resumeUrl} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300 rounded-lg hover:bg-indigo-200 dark:hover:bg-indigo-900/60 transition-colors text-sm font-medium"
                      >
                        View {editedData.resumeFilename || 'Resume'}
                      </a>
                    ) : (
                      <p className="text-sm text-gray-500">
                        {editedData.resumeFilename} (Will be uploaded on save)
                      </p>
                    )}
                  </div>
                )}"""

code = re.sub(r'<div>\s*<h3 className="font-bold mb-2">Weaknesses</h3>\s*<ul className="list-disc pl-5 space-y-1 text-sm text-red-600 dark:text-red-400">\s*\{editedData\.weaknesses\?\.map\(\(s: string, i: number\) => <li key=\{i\}>\{s\}</li>\)\}\s*</ul>\s*</div>', static_mode_resume, code)

with open('src/components/CandidatePreviewModal.tsx', 'w') as f:
    f.write(code)
