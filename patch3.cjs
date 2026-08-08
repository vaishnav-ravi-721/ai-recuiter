const fs = require('fs');
let code = fs.readFileSync('src/components/PdfViewer.tsx', 'utf8');

code = code.replace(/pdf\.worker\.min\.js/g, "pdf.worker.min.mjs");

fs.writeFileSync('src/components/PdfViewer.tsx', code);
