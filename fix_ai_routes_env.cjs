const fs = require('fs');

let code = fs.readFileSync('server/routes/aiRoutes.ts', 'utf8');

// Replace top-level supabase init with a getter function
code = code.replace(
  /const supabaseUrl = process\.env\.SUPABASE_URL \|\| '';\nconst supabaseKey = process\.env\.SUPABASE_KEY \|\| '';\nconst supabase = supabaseUrl && supabaseKey \? createClient\(supabaseUrl, supabaseKey\) : null;/g,
  `let supabaseClient = null;
const getSupabase = () => {
  if (supabaseClient) return supabaseClient;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_KEY;
  if (url && key) {
    supabaseClient = createClient(url, key);
  }
  return supabaseClient;
};`
);

// Replace supabase usages with getSupabase()
code = code.replace(/if \(\!supabase\)/g, "const supabase = getSupabase();\n    if (!supabase)");

fs.writeFileSync('server/routes/aiRoutes.ts', code);

let candCode = fs.readFileSync('server/routes/candidateRoutes.ts', 'utf8');
candCode = candCode.replace(
  /let supabase: any = null;\nif \(process\.env\.SUPABASE_URL && process\.env\.SUPABASE_KEY\) \{\n  supabase = createClient\(\n    process\.env\.SUPABASE_URL,\n    process\.env\.SUPABASE_KEY\n  \);\n\}/g,
  `let supabaseClient = null;
const getSupabase = () => {
  if (supabaseClient) return supabaseClient;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_KEY;
  if (url && key) {
    supabaseClient = createClient(url, key);
  }
  return supabaseClient;
};`
);
candCode = candCode.replace(/if \(supabase\)/g, "const supabase = getSupabase();\n    if (supabase)");
fs.writeFileSync('server/routes/candidateRoutes.ts', candCode);

console.log('Fixed env variable usage for Supabase');
