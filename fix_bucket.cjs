const fs = require('fs');
let code = fs.readFileSync('server/routes/aiRoutes.ts', 'utf8');

const targetUpload = `    const { data, error } = await supabase.storage
      .from('interviews')
      .upload(fileName, buffer, {
        contentType: 'audio/webm',
        upsert: true
      });
      
    if (error) {
      console.error('Supabase upload error:', error);
      return res.status(500).json({ error: error.message });
    }`;

const newUpload = `    const bucket = 'interviews';
    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(fileName, buffer, {
        contentType: 'audio/webm',
        upsert: true
      });
      
    if (error) {
      console.error('Supabase upload error:', error);
      const { data: buckets } = await supabase.storage.listBuckets();
      if (!buckets?.find((b: any) => b.name === bucket)) {
         await supabase.storage.createBucket(bucket, { public: true });
         await supabase.storage.from(bucket).upload(fileName, buffer, {
           contentType: 'audio/webm',
           upsert: true
         });
      } else {
         return res.status(500).json({ error: error.message });
      }
    }`;

code = code.replace(targetUpload, newUpload);
fs.writeFileSync('server/routes/aiRoutes.ts', code);
console.log('Fixed aiRoutes');
