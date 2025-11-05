import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IMCQOption {
  id: string;
  text: string;
}

export interface IMCQQuestion {
  id: string;
  type: 'mcq';
  question: string;
  options: IMCQOption[];
  correctAnswer: string;
  points: number;
}

export interface IWrittenQuestion {
  id: string;
  type: 'written';
  question: string;
  answer?: string;
  points: number;
}

export type IQuestion = IMCQQuestion | IWrittenQuestion;

export interface ITest extends Document {
  title: string;
  description: string;
  createdBy: mongoose.Types.ObjectId;
  scheduledAt?: Date;
  duration?: number; // in minutes
  questions: IQuestion[];
  permissionLink: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const MCQOptionSchema = new Schema({
  id: { type: String, required: true },
  text: { type: String, required: true },
}, { _id: false });

const QuestionSchema = new Schema({
  id: { type: String, required: true },
  type: { type: String, enum: ['mcq', 'written'], required: true },
  question: { type: String, required: true },
  options: [MCQOptionSchema],
  correctAnswer: { type: String },
  answer: { type: String },
  points: { type: Number, required: true, default: 1 },
}, { _id: false });

const TestSchema = new Schema<ITest>(
  {
    title: {
      type: String,
      required: [true, 'Test title is required'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    scheduledAt: {
      type: Date,
    },
    duration: {
      type: Number,
    },
    questions: {
      type: [QuestionSchema],
      default: [],
    },
    permissionLink: {
      type: String,
      required: true,
      unique: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Generate unique permission link before saving
TestSchema.pre('save', async function (next) {
  if (!this.permissionLink) {
    this.permissionLink = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
  }
  next();
});

export const Test: Model<ITest> = mongoose.models.Test || mongoose.model<ITest>('Test', TestSchema);

