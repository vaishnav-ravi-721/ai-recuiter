cat << 'INNER_EOF' > snippet.txt
import { JobModel } from '../models/Job';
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
      candidatesCount: stats.totalCount,
      aiMatchesCount: stats.aiMatchesCount
    };
  });
}
INNER_EOF
sed -i '1,8c\
'"$(cat snippet.txt | sed 's/$/\\/')"'' server/services/jobService.ts
rm snippet.txt
