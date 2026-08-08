import re

with open('src/pages/Interview.tsx', 'r') as f:
    code = f.read()

# 1. Add fetching of candidate & job
import_statement = "import { fetchCandidatesApi, fetchJobsApi } from '../utils/api';\n"
if "fetchCandidatesApi" not in code:
    code = code.replace("import { useWebRTC }", import_statement + "import { useWebRTC }")

state_addition = """
  const [candidateData, setCandidateData] = useState<any>(null);
  const [jobData, setJobData] = useState<any>(null);
  const [candidateName, setCandidateName] = useState('Candidate');

  useEffect(() => {
    if (candidateId && candidateId !== 'demo-room') {
      Promise.all([fetchCandidatesApi(), fetchJobsApi()]).then(([candidates, jobs]) => {
        const c = candidates.find((cand: any) => cand._id === candidateId);
        if (c) {
          setCandidateData(c);
          setCandidateName(c.name);
          const j = jobs.find((job: any) => job.title === c.role);
          if (j) setJobData(j);
        }
      }).catch(console.error);
    }
  }, [candidateId]);
"""
if "candidateData" not in code:
    code = code.replace("const [time, setTime] = useState(0);", "const [time, setTime] = useState(0);" + state_addition)

# 2. Timer logic
old_timer = """  useEffect(() => {
    const timer = setInterval(() => {
      setTime(t => t + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);"""

new_timer = """  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (localStream && remoteStream && !isCallEnded) {
      timer = setInterval(() => {
        setTime(t => t + 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [localStream, remoteStream, isCallEnded]);"""

code = code.replace(old_timer, new_timer)

# 3. reset timer in handleEndCall
old_endcall = """  const handleEndCall = async () => {
    await endCall();
    setIsCallEnded(true);
    setShowEndScreen(true);
  };"""

new_endcall = """  const handleEndCall = async () => {
    await endCall();
    setIsCallEnded(true);
    setShowEndScreen(true);
    setTime(0);
  };"""

code = code.replace(old_endcall, new_endcall)

# 4. Remove 'analytics' tab
old_tabs = "type PanelTab = 'transcription' | 'data' | 'suggestion' | 'analytics';"
new_tabs = "type PanelTab = 'transcription' | 'data' | 'suggestion';"
code = code.replace(old_tabs, new_tabs)

# 5. Fix Live Interview Name
code = code.replace('Live Interview: Sarah Jenkins', 'Live Interview: {candidateName}')
code = code.replace('Live Interview: {candidateName}', '{`Live Interview: ${candidateName}`}')

with open('src/pages/Interview.tsx', 'w') as f:
    f.write(code)
