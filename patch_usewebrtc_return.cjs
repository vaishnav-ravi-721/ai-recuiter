const fs = require('fs');

let code = fs.readFileSync('src/hooks/useWebRTC.ts', 'utf8');

const t = `  };
};`;

const n = `  };

  return {
    localStream,
    remoteStream,
    isScreenSharing,
    transcript,
    isUploading,
    toggleVideo,
    toggleAudio,
    toggleScreenShare,
    endCall
  };
};`;

code = code.replace(t, n);
fs.writeFileSync('src/hooks/useWebRTC.ts', code);
