const fs = require('fs');
let code = fs.readFileSync('src/components/PdfViewer.tsx', 'utf8');

code = code.replace(/react-pdf\/dist\/esm\/Page\//g, "react-pdf/dist/Page/");
code = code.replace(/pdf\.worker\.min\.mjs/g, "pdf.worker.min.js");

fs.writeFileSync('src/components/PdfViewer.tsx', code);
