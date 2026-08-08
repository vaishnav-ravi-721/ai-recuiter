const fs = require('fs');
let code = fs.readFileSync('src/pages/Interview.tsx', 'utf8');

code = code.replace(/{t\.speaker === 'interviewer-user' \? 'ME' : 'SJ'}/g, "{t.speaker === 'interviewer-user' ? 'Recruiter' : 'Candidate'}");
code = code.replace(/<div className={`w-8 h-8 rounded-full \${t\.speaker === 'interviewer-user' \? 'bg-indigo-600' : 'bg-neutral-700'} flex items-center justify-center shrink-0 text-xs font-bold text-white`}>/g, "<div className={`w-10 h-10 rounded-full ${t.speaker === 'interviewer-user' ? 'bg-indigo-600' : 'bg-neutral-700'} flex items-center justify-center shrink-0 text-[10px] font-bold text-white`}>");

fs.writeFileSync('src/pages/Interview.tsx', code);
