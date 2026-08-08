import mongoose, { Schema, Document } from 'mongoose';

export interface IJob extends Document {
  title: string;
  department: string;
  location: string;
  status: 'Active' | 'Pending' | 'Closed';
  jdContent: any;
  questions: any;
  candidatesCount: number;
  aiMatchesCount: number;
  createdAt: string;
}

const JobSchema: Schema = new Schema({
  title: { type: String, required: true },
  department: { type: String, required: true },
  location: { type: String, required: true },
  status: { type: String, enum: ['Active', 'Pending', 'Closed'], default: 'Active' },
  jdContent: { type: Schema.Types.Mixed },
  questions: { type: Schema.Types.Mixed },
  candidatesCount: { type: Number, default: 0 },
  aiMatchesCount: { type: Number, default: 0 },
  createdAt: { type: String, default: () => new Date().toISOString() },
});

JobSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: function (doc, ret) {
    ret.id = ret._id.toString();
    delete ret._id;
  }
});

export const JobModel = mongoose.model<IJob>('Job', JobSchema);
