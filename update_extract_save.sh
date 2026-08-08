cat << 'INNER_EOF' > snippet.txt
    const activeJobs = await JobModel.find({ status: 'Active' });
    const jobOptions = activeJobs.map(j => ({ id: j.id, title: j.title, jd: j.jdContent }));
    
    const prompt = `You are an AI recruiter. You are given a resume. Extract the following information and return it in strictly JSON format. If no resume text is found, infer as unknown. Here is the context from the email body: ${emailContext?.body || ''}. 
    IMPORTANT: You must evaluate the resume against the following active jobs and pick the BEST matching job title. 
    Active Jobs: ${JSON.stringify(jobOptions)}.
    If the resume is a strong match for one of these active jobs, set "role" to that job's title, and set "matchesJD" to true.
    If the resume does NOT match any of these active jobs, set "role" to "Not Selected" and set "matchesJD" to false.`;
INNER_EOF

sed -i '74c\
'"$(cat snippet.txt | sed 's/$/\\/')"'' server/routes/candidateRoutes.ts
rm snippet.txt
