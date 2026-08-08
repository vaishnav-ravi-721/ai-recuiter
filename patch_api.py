import re

with open('src/utils/api.ts', 'r') as f:
    code = f.read()

helper = """const parseResponse = async (res: Response) => {
  const text = await res.text();
  try {
    return JSON.parse(text);
  } catch (e) {
    throw new Error(res.ok ? 'Invalid JSON' : (text || res.statusText));
  }
};

"""

if "parseResponse" not in code:
    code = helper + code

# Replace all `await res.json()` with `await parseResponse(res)` where appropriate.
# Since some are `.json().catch(...)`, let's just do a simple replacement for the specific files.
