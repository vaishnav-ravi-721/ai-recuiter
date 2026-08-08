require('dotenv').config();
const keywords = ['React:2', 'Node.js:2', 'Java:2', 'Spring Boot:2', 'TypeScript:2', 'JavaScript:2', 'Angular:2', 'Vue:2', 'Docker:2', 'Kubernetes:2', 'Redis:2', 'MongoDB:2', 'PostgreSQL:2', 'REST API:2', 'GraphQL:2', 'JWT:2', 'OAuth:2', 'CI/CD:2', 'Git:2', 'GitHub:2', 'AWS:2', 'Azure:2', 'GCP:2', 'Microservices:2', 'Express.js:2', 'Next.js:2'].map(k => 'keyterm=' + encodeURIComponent(k)).join('&');

const url = 'https://api.deepgram.com/v1/listen?model=nova-3&language=multi&smart_format=true&punctuate=true&interim_results=true&vad_events=true&endpointing=500&utterance_end_ms=2000&' + keywords;

console.log(url);
fetch(url, { headers: { 'Authorization': 'Token ' + process.env.DEEPGRAM_API_KEY }})
  .then(res => res.text().then(t => console.log(res.status, t)))
  .catch(err => console.error(err));
