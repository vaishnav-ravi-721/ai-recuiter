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
      id: job._id.toString(),
      candidatesCount: stats.totalCount,
      aiMatchesCount: stats.aiMatchesCount
    };
  });
}

export async function addJob(jobData: any) {
  const newJob = new JobModel({
    ...jobData,
    candidatesCount: 0,
    aiMatchesCount: 0,
    createdAt: new Date().toISOString(),
  });
  await newJob.save();
  return newJob;
}

export async function updateJobStatus(id: string, status: string) {
  const job = await JobModel.findByIdAndUpdate(id, { status }, { new: true });
  return job;
}

export async function updateJob(id: string, data: any) {
  const job = await JobModel.findByIdAndUpdate(id, data, { new: true });
  return job;
}

export async function deleteJob(id: string) {
  await JobModel.findByIdAndDelete(id);
}
