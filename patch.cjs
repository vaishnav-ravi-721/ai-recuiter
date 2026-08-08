const fs = require('fs');
let code = fs.readFileSync('src/pages/Candidates.tsx', 'utf8');

if (!code.includes("import { PdfViewer }")) {
  code = code.replace("import React, {", "import { PdfViewer } from '../components/PdfViewer';\nimport React, {");
}

code = code.replace(
  /<iframe src=\{selectedCandidate\.resumeUrl\} className="w-full h-\[600px\] border-none" title="Resume PDF" \/>/g,
  '<PdfViewer url={selectedCandidate.resumeUrl} />'
);

fs.writeFileSync('src/pages/Candidates.tsx', code);
