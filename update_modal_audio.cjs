const fs = require('fs');
let code = fs.readFileSync('src/components/CandidatePreviewModal.tsx', 'utf8');

// We need to add an audio ref and time update listener
if (!code.includes("const audioRef = React.useRef<HTMLAudioElement>(null);")) {
  code = code.replace("const [editedData, setEditedData] = useState(data);", "const [editedData, setEditedData] = useState(data);\\n  const audioRef = React.useRef<HTMLAudioElement>(null);\\n  const [currentTime, setCurrentTime] = useState(0);");
}

const targetProfile = `<audio controls src={data.recordingUrl} className="w-full mb-4" />`;
const newProfile = `<audio 
              ref={audioRef}
              controls 
              src={data.recordingUrl} 
              className="w-full mb-4" 
              onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
            />`;

code = code.replace(targetProfile, newProfile);

const targetTranscript = `{p.sentences.map((s: any) => s.text).join(' ')}`;
const newTranscript = `{p.sentences.map((s: any, j: number) => (
                          <span 
                            key={j} 
                            className={\`transition-colors \${currentTime >= s.start && currentTime <= s.end ? (isDarkMode ? 'text-white bg-indigo-500/30' : 'text-black bg-indigo-100') : ''}\`}
                          >
                            {s.text}{' '}
                          </span>
                        ))}`;

code = code.replace(targetTranscript, newTranscript);

fs.writeFileSync('src/components/CandidatePreviewModal.tsx', code);
