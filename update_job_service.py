import re
with open('server/services/jobService.ts', 'r') as f:
    code = f.read()

new_content = """import { JobModel } from '../models/Job';
import CandidateModel from '../models/Candidate';

export async function getJobs() {
  const jobs = await JobModel.find().lean().sort({ createdAt: -1 });
  
  // Compute counts dynamically
  const candidatesByRole = await CandidateModel.aggregate([
    {
      $group: {
        _id: "$role",
        totalCount: { $sum: 1 },
        aiMatchesCount: {
          $sum: { $cond: [{ $eq: ["$matchesJD", true] }, 1, 0] }
        }
      }
    }
  ]);
  
  const roleCountMap = new Map();
  for (const c of candidatesByRole) {
    roleCountMap.set(c._id, c);
  }

  return jobs.map(job => {
    const stats = roleCountMap.get(job.title) || { totalCount: 0, aiMatchesCount: 0 };
    return {
      ...job,
      id: job._id.toString(),
      candidatesCount: stats.totalCount,
      aiMatchesCount: stats.aiMatchesCount
    };
  });
}

export async function addJob(jobData: any) {"""

code = re.sub(r'import \{ JobModel \}.*?export async function addJob\(jobData: any\) \{', new_content, code, flags=re.DOTALL)

with open('server/services/jobService.ts', 'w') as f:
    f.write(code)

