const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');
code = code.replace("import { CandidateInterview } from './pages/CandidateInterview';", "import { CandidateInterview } from './pages/CandidateInterview';\nimport { DeepgramTester } from './components/DeepgramTester';");
code = code.replace("</main>\n      </div>\n    </div>", "</main>\n      </div>\n      <DeepgramTester />\n    </div>");
fs.writeFileSync('src/App.tsx', code);
