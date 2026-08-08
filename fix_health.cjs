const fs = require('fs');
let code = fs.readFileSync('server/index.ts', 'utf8');

if (!code.includes("app.get('/api/health'")) {
  code = code.replace("app.use('/api/candidates', candidateRoutes);", "app.use('/api/candidates', candidateRoutes);\n\napp.get('/api/health', (req, res) => res.json({ status: 'ok' }));");
  fs.writeFileSync('server/index.ts', code);
}
