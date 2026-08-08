import mongoose, { Document, Schema } from 'mongoose';

export interface ICandidate extends Document {
  name: string;
  email: string;
  initials: string;
  role: string;
  matchesJD?: boolean;
  score: number;
  status: 'Recommended' | 'Pending' | 'Rejected';
  date: string;
  strengths: string[];
  weaknesses: string[];
  resumeUrl?: string; // Supabase storage URL
  resumeFilename?: string;
  resumeContentType?: string;
  recordingUrl?: string;
  transcription?: any;
  interviews?: { title?: string, recordingUrl: string, transcription?: any, createdAt?: Date }[];
  createdAt: Date;
  updatedAt: Date;
}

const candidateSchema = new Schema<ICandidate>(
  {
    name: { type: String, required: true },
    email: { type: String, required: true },
    initials: { type: String, required: true },
    role: { type: String, required: true },
    matchesJD: { type: Boolean, default: false },
    score: { type: Number, required: true },
    status: { type: String, enum: ['Recommended', 'Pending', 'Rejected'], default: 'Pending' },
    date: { type: String, required: true },
    strengths: [{ type: String }],
    weaknesses: [{ type: String }],
    resumeUrl: { type: String },
    resumeFilename: { type: String },
    resumeContentType: { type: String },
    recordingUrl: { type: String },
    transcription: { type: Schema.Types.Mixed },
    interviews: [{
      title: String,
      recordingUrl: String,
      transcription: Schema.Types.Mixed,
      createdAt: { type: Date, default: Date.now }
    }],
  },
  { timestamps: true }
);

export default mongoose.model<ICandidate>('Candidate', candidateSchema);
