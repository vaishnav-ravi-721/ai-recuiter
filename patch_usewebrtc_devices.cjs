const fs = require('fs');

let code = fs.readFileSync('src/hooks/useWebRTC.ts', 'utf8');

const t = `export const useWebRTC = (roomId: string, userId: string) => {`;
const n = `export const useWebRTC = (roomId: string, userId: string, videoDeviceId?: string, audioDeviceId?: string) => {`;
code = code.replace(t, n);

const t2 = `      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true
      });`;
const n2 = `      const stream = await navigator.mediaDevices.getUserMedia({
        video: videoDeviceId ? { deviceId: { exact: videoDeviceId } } : true,
        audio: audioDeviceId ? { deviceId: { exact: audioDeviceId } } : true
      });`;
code = code.replace(t2, n2);

fs.writeFileSync('src/hooks/useWebRTC.ts', code);
