const fs = require('fs');
let code = fs.readFileSync('src/pages/Candidates.tsx', 'utf8');

const t = `  const handleSaveCandidate = async (data: any) => {`;
const n = `  const handleRenameInterview = async (interviewId: string) => {
    if (!selectedCandidate) return;
    try {
      const res = await fetch(\`/api/candidates/\${selectedCandidate._id}/interviews/\${interviewId}/rename\`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: editInterviewTitle })
      });
      if (res.ok) {
        const updatedCandidate = await res.json();
        setCandidates(prev => prev.map(c => c._id === updatedCandidate._id ? updatedCandidate : c));
        setSelectedCandidate(updatedCandidate);
        setEditingInterviewId(null);
        showAlert({ title: 'Success', message: 'Interview renamed', type: 'success' });
      }
    } catch (err) {
      console.error(err);
      showAlert({ title: 'Error', message: 'Failed to rename interview', type: 'error' });
    }
  };

  const handleDeleteInterview = async (interviewId: string) => {
    if (!selectedCandidate) return;
    if (!confirm('Are you sure you want to delete this interview?')) return;
    try {
      const res = await fetch(\`/api/candidates/\${selectedCandidate._id}/interviews/\${interviewId}\`, {
        method: 'DELETE'
      });
      if (res.ok) {
        const updatedCandidate = await res.json();
        setCandidates(prev => prev.map(c => c._id === updatedCandidate._id ? updatedCandidate : c));
        setSelectedCandidate(updatedCandidate);
        if (selectedInterviewId === interviewId) setSelectedInterviewId(null);
        showAlert({ title: 'Success', message: 'Interview deleted', type: 'success' });
      }
    } catch (err) {
      console.error(err);
      showAlert({ title: 'Error', message: 'Failed to delete interview', type: 'error' });
    }
  };

  const activeInterview = selectedCandidate?.interviews?.find(i => i._id === selectedInterviewId) || (selectedCandidate?.interviews && selectedCandidate.interviews.length > 0 ? selectedCandidate.interviews[selectedCandidate.interviews.length - 1] : null) || selectedCandidate;
  const hasInterviews = selectedCandidate?.interviews && selectedCandidate.interviews.length > 0;

  useEffect(() => {
    if (selectedCandidate && selectedCandidate.interviews && selectedCandidate.interviews.length > 0 && !selectedInterviewId) {
      const lastId = selectedCandidate.interviews[selectedCandidate.interviews.length - 1]._id;
      if (lastId) setSelectedInterviewId(lastId);
    }
  }, [selectedCandidate]);

  const handleSaveCandidate = async (data: any) => {`;

code = code.replace(t, n);
fs.writeFileSync('src/pages/Candidates.tsx', code);
