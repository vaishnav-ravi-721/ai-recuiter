const fs = require('fs');

// Fix Candidates.tsx
let candCode = fs.readFileSync('src/pages/Candidates.tsx', 'utf8');
candCode = candCode.replace(
  /showAlert\(`An email has been sent to \$\{selectedCandidate\.email\} with the interview link\. You can now join the interview from the Sidebar\.`\);/g,
  "showAlert({ title: 'Interview Link Sent', message: `An email has been sent to ${selectedCandidate.email} with the interview link. You can now join the interview from the Sidebar.`, type: 'success' });"
);
fs.writeFileSync('src/pages/Candidates.tsx', candCode);

// Fix CandidatePreviewModal.tsx
let modalCode = fs.readFileSync('src/components/CandidatePreviewModal.tsx', 'utf8');
modalCode = modalCode.replace(
  /showAlert\(`An email has been sent to \$\{editedData\.email\} with the interview link\. You can now join the interview from the Sidebar\.`\);/g,
  "showAlert({ title: 'Interview Link Sent', message: `An email has been sent to ${editedData.email} with the interview link. You can now join the interview from the Sidebar.`, type: 'success' });"
);
fs.writeFileSync('src/components/CandidatePreviewModal.tsx', modalCode);

console.log('Fixed showAlert arguments');
