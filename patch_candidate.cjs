const fs = require('fs');
let code = fs.readFileSync('src/pages/CandidateInterview.tsx', 'utf8');

code = code.replace(
  "const [isCallEnded, setIsCallEnded] = useState(false);",
  "const [isCallEnded, setIsCallEnded] = useState(false);\n  const [showEndScreen, setShowEndScreen] = useState(false);"
);

code = code.replace(
  /const handleEndCall = async \(\) => \{\s+await endCall\(\);\s+setIsCallEnded\(true\);\s+\};/,
  `const handleEndCall = async () => {
    await endCall();
    setIsCallEnded(true);
    setShowEndScreen(true);
  };

  useEffect(() => {
    if (showEndScreen && !isUploading) {
      const timer = setTimeout(() => {
        setShowEndScreen(false);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [showEndScreen, isUploading]);`
);

code = code.replace(
  "if (isCallEnded) {",
  "if (showEndScreen) {"
);

fs.writeFileSync('src/pages/CandidateInterview.tsx', code);
