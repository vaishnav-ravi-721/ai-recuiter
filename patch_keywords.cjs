const fs = require('fs');
let code = fs.readFileSync('server/index.ts', 'utf8');

const targetDeepgramOptions = `            endpointing: 500,
            utterance_end_ms: 2000,
          });`;
const newDeepgramOptions = `            endpointing: 500,
            utterance_end_ms: 2000,
            keywords: ['React:2', 'Node.js:2', 'Java:2', 'Spring Boot:2', 'TypeScript:2', 'JavaScript:2', 'Angular:2', 'Vue:2', 'Docker:2', 'Kubernetes:2', 'Redis:2', 'MongoDB:2', 'PostgreSQL:2', 'REST API:2', 'GraphQL:2', 'JWT:2', 'OAuth:2', 'CI/CD:2', 'Git:2', 'GitHub:2', 'AWS:2', 'Azure:2', 'GCP:2', 'Microservices:2', 'Express.js:2', 'Next.js:2']
          });`;

code = code.replace(targetDeepgramOptions, newDeepgramOptions);

fs.writeFileSync('server/index.ts', code);
