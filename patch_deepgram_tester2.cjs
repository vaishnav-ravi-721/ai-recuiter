const fs = require('fs');
let code = fs.readFileSync('src/components/DeepgramTester.tsx', 'utf8');

const t = `      const drawVisualizer = () => {
        if (!isOpen) return;
        requestAnimationFrame(drawVisualizer);`;
        
const n = `      let animationId: number;
      const drawVisualizer = () => {
        if (!streamRef.current || !streamRef.current.active) {
          cancelAnimationFrame(animationId);
          return;
        }
        animationId = requestAnimationFrame(drawVisualizer);`;
        
code = code.replace(t, n);

fs.writeFileSync('src/components/DeepgramTester.tsx', code);
