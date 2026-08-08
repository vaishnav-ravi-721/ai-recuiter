import re
with open('src/pages/Candidates.tsx', 'r') as f:
    code = f.read()

old_plus_button = """          <button 
            onClick={() => {
              setCandidatePreviewData({
                name: '', email: '', role: '', score: 50, status: 'Pending', strengths: [], weaknesses: []
              });
            }}"""

new_plus_button = """          <button 
            onClick={() => {
              setCandidatePreviewData({
                isManualAdd: true,
                name: '', email: '', role: '', score: 50, status: 'Pending', strengths: [], weaknesses: []
              });
            }}"""

code = code.replace(old_plus_button, new_plus_button)

old_modal = """      {candidatePreviewData && (
        <CandidatePreviewModal 
          data={candidatePreviewData}
          onClose={() => setCandidatePreviewData(null)}
          onSave={handleSaveCandidate}
        />
      )}"""

new_modal = """      {candidatePreviewData && (
        <CandidatePreviewModal 
          isManualAdd={candidatePreviewData.isManualAdd}
          data={candidatePreviewData}
          onClose={() => setCandidatePreviewData(null)}
          onSave={handleSaveCandidate}
        />
      )}"""

code = code.replace(old_modal, new_modal)

with open('src/pages/Candidates.tsx', 'w') as f:
    f.write(code)
