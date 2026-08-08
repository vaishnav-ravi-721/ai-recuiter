const fs = require('fs');

let code = fs.readFileSync('src/pages/Candidates.tsx', 'utf8');

const t = `  resumeUrl?: string;
  resumeFilename?: string;
  resumeContentType?: string;
  recordingUrl?: string;
  transcription?: any;
}`;

const n = `  resumeUrl?: string;
  resumeFilename?: string;
  resumeContentType?: string;
  recordingUrl?: string;
  transcription?: any;
  interviews?: { _id?: string, title?: string, recordingUrl: string, transcription?: any, createdAt?: string }[];
}`;

code = code.replace(t, n);

// we need state for selected interview
const t2 = `const [drawerTab, setDrawerTab] = useState<'details' | 'overview' | 'transcript'>('details');`;
const n2 = `const [drawerTab, setDrawerTab] = useState<'details' | 'overview' | 'transcript'>('details');
  const [selectedInterviewId, setSelectedInterviewId] = useState<string | null>(null);
  const [editingInterviewId, setEditingInterviewId] = useState<string | null>(null);
  const [editInterviewTitle, setEditInterviewTitle] = useState('');
  const [showInterviewMenuId, setShowInterviewMenuId] = useState<string | null>(null);`;
code = code.replace(t2, n2);

fs.writeFileSync('src/pages/Candidates.tsx', code);
