const fs = require('fs');

let code = fs.readFileSync('src/hooks/useWebRTC.ts', 'utf8');

const t = `  useEffect(() => {
    const initializeMedia = async () => {`;

const n = `  useEffect(() => {
    if (!roomId) return;
    const initializeMedia = async () => {`;

code = code.replace(t, n);

fs.writeFileSync('src/hooks/useWebRTC.ts', code);
