const fs = require('fs');
let code = fs.readFileSync('src/hooks/useWebRTC.ts', 'utf8');

code = code.replace(
  "  useEffect(() => {\n        \n  // Watch transcript for bubbles that need transliteration\n  useEffect(() => {\n    transcript.forEach((bubble, idx) => {\n",
  "  // Watch transcript for bubbles that need transliteration\n  useEffect(() => {\n    transcript.forEach((bubble, idx) => {\n"
);

code = code.replace(
  "  }, [transcript]);\n\n    socketRef.current = io(window.location.origin);",
  "  }, [transcript]);\n\n  useEffect(() => {\n    socketRef.current = io(window.location.origin);"
);

fs.writeFileSync('src/hooks/useWebRTC.ts', code);
