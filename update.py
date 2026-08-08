import re
with open('server/routes/candidateRoutes.ts', 'r') as f:
    code = f.read()

code = code.replace("import Candidate from '../models/Candidate';", "import Candidate from '../models/Candidate';\nimport { JobModel } from '../models/Job';")

bad_str = r"""        const activeJobs = await JobModel.find({ status: 'Active' });\
    const jobOptions = activeJobs.map(j => ({ id: j.id, title: j.title, jd: j.jdContent }));\
    \
    const prompt = `You are an AI recruiter. You are given a resume. Extract the following information and return it in strictly JSON format. If no resume text is found, infer as unknown. Here is the context from the email body: ${emailContext?.body || ''}. \
    IMPORTANT: You must evaluate the resume against the following active jobs and pick the BEST matching job title. \
    Active Jobs: ${JSON.stringify(jobOptions)}.\
    If the resume is a strong match for one of these active jobs, set "role" to that job's title, and set "matchesJD" to true.\
    If the resume does NOT match any of these active jobs, set "role" to "Not Selected" and set "matchesJD" to false.`;"""

new_str = r"""    const activeJobs = await JobModel.find({ status: 'Active' });
    const jobOptions = activeJobs.map(j => ({ id: j.id, title: j.title, jd: j.jdContent }));
    
    const prompt = `You are an AI recruiter. You are given a resume. Extract the following information and return it in strictly JSON format. If no resume text is found, infer as unknown. Here is the context from the email body: ${emailContext?.body || ''}. 
    IMPORTANT: You must evaluate the resume against the following active jobs and pick the BEST matching job title. 
    Active Jobs: ${JSON.stringify(jobOptions)}.
    If the resume is a strong match for one of these active jobs, set "role" to that job's title, and set "matchesJD" to true.
    If the resume does NOT match any of these active jobs, set "role" to "Not Selected" and set "matchesJD" to false.`;"""

code = code.replace(bad_str, new_str)

with open('server/routes/candidateRoutes.ts', 'w') as f:
    f.write(code)

