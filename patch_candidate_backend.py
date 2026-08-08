import re
with open('server/routes/candidateRoutes.ts', 'r') as f:
    code = f.read()

old_post_handler = """router.post('/', async (req, res) => {
  try {
    const data = req.body;
    const name = data.name || 'Unknown Candidate';
    const initials = name.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase() || 'UC';
    
    const newCandidate = new Candidate({
      name,
      email: data.email || 'unknown@example.com',
      role: data.role || 'Not Selected',
      matchesJD: data.matchesJD || false,
      score: data.score || 50,
      status: data.status || 'Pending',
      date: new Date().toISOString().split('T')[0],
      strengths: data.strengths || [],
      weaknesses: data.weaknesses || []
    });
    
    await newCandidate.save();
    res.json(newCandidate);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create candidate' });
  }
});"""

new_post_handler = """router.post('/', async (req, res) => {
  try {
    const data = req.body;
    const name = data.name || 'Unknown Candidate';
    const initials = name.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase() || 'UC';
    
    let resumeUrl = undefined;
    if (data.resumeBase64 && data.resumeFilename) {
      const supabase = getSupabase();
      if (supabase) {
        const bucket = 'resumes';
        const fileExt = data.resumeFilename.split('.').pop();
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
        const fileBuffer = Buffer.from(data.resumeBase64.split('base64,').pop(), 'base64');
        
        await supabase.storage.from(bucket).upload(fileName, fileBuffer, {
          contentType: data.resumeContentType || 'application/pdf',
          upsert: true
        });
        const { data: publicUrlData } = supabase.storage.from(bucket).getPublicUrl(fileName);
        resumeUrl = publicUrlData.publicUrl;
      }
    }
    
    const newCandidate = new Candidate({
      name,
      email: data.email || 'unknown@example.com',
      role: data.role || 'Not Selected',
      matchesJD: data.matchesJD || false,
      score: data.score || 50,
      status: data.status || 'Pending',
      date: new Date().toISOString().split('T')[0],
      strengths: data.strengths || [],
      weaknesses: data.weaknesses || [],
      resumeUrl: resumeUrl || data.resumeUrl,
      resumeFilename: data.resumeFilename,
      resumeContentType: data.resumeContentType
    });
    
    await newCandidate.save();
    res.json(newCandidate);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create candidate' });
  }
});"""

code = code.replace(old_post_handler, new_post_handler)

old_put_handler = """router.put('/:id', async (req, res) => {
  try {
    const candidate = await Candidate.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(candidate);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update candidate' });
  }
});"""

new_put_handler = """router.put('/:id', async (req, res) => {
  try {
    const data = req.body;
    if (data.resumeBase64 && data.resumeFilename) {
      const supabase = getSupabase();
      if (supabase) {
        const bucket = 'resumes';
        const fileExt = data.resumeFilename.split('.').pop();
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
        const fileBuffer = Buffer.from(data.resumeBase64.split('base64,').pop(), 'base64');
        
        await supabase.storage.from(bucket).upload(fileName, fileBuffer, {
          contentType: data.resumeContentType || 'application/pdf',
          upsert: true
        });
        const { data: publicUrlData } = supabase.storage.from(bucket).getPublicUrl(fileName);
        data.resumeUrl = publicUrlData.publicUrl;
      }
    }
    
    const candidate = await Candidate.findByIdAndUpdate(req.params.id, data, { new: true });
    res.json(candidate);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update candidate' });
  }
});"""

code = code.replace(old_put_handler, new_put_handler)

with open('server/routes/candidateRoutes.ts', 'w') as f:
    f.write(code)
