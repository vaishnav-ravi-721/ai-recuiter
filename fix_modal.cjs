const fs = require('fs');
let code = fs.readFileSync('src/components/CandidatePreviewModal.tsx', 'utf8');

if (!code.includes('useAlert')) {
  code = code.replace(
    "import { useTheme } from '../context/ThemeContext';",
    "import { useTheme } from '../context/ThemeContext';\nimport { useAlert } from '../context/AlertContext';"
  );
  
  code = code.replace(
    "const { isDarkMode } = useTheme();",
    "const { isDarkMode } = useTheme();\n  const { showAlert } = useAlert();"
  );
  
  code = code.replace(
    "alert(`An email has been sent to ${editedData.email} with the interview link",
    "showAlert(`An email has been sent to ${editedData.email} with the interview link"
  );
}

fs.writeFileSync('src/components/CandidatePreviewModal.tsx', code);
console.log('Fixed CandidatePreviewModal');
