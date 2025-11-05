import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ISubmission extends Document {
  testId: mongoose.Types.ObjectId;
  candidateId?: mongoose.Types.ObjectId;
  candidateName: string;
  candidateEmail?: string;
  answers: Record<string, string>; // questionId -> answer
  score?: number;
  totalPoints: number;
  submittedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const SubmissionSchema = new Schema<ISubmission>(
  {
    testId: {
      type: Schema.Types.ObjectId,
      ref: 'Test',
      required: true,
    },
    candidateId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    candidateName: {
      type: String,
      required: true,
      trim: true,
    },
    candidateEmail: {
      type: String,
      trim: true,
      lowercase: true,
    },
    answers: {
      type: Schema.Types.Mixed,
      default: {},
    },
    score: {
      type: Number,
    },
    totalPoints: {
      type: Number,
      required: true,
    },
    submittedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

export const Submission: Model<ISubmission> = mongoose.models.Submission || mongoose.model<ISubmission>('Submission', SubmissionSchema);

