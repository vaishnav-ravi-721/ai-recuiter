const fs = require('fs');

let code = fs.readFileSync('src/pages/Interview.tsx', 'utf8');

const t = `  useEffect(() => {
    if (showEndScreen && !isUploading) {
      const timer = setTimeout(() => {
        setShowEndScreen(false);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [showEndScreen, isUploading]);`;

const n = `  useEffect(() => {
    if (showEndScreen) {
      const timer = setTimeout(() => {
        setShowEndScreen(false);
        // Reset state if we want to allow joining again, or redirect?
        // Let's just keep it ended
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [showEndScreen]);`;

code = code.replace(t, n);

fs.writeFileSync('src/pages/Interview.tsx', code);
