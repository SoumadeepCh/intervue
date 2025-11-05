import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IInterviewParticipant {
  userId?: mongoose.Types.ObjectId;
  name: string;
  socketId?: string;
  joinedAt: Date;
  leftAt?: Date;
}

export interface IInterview extends Document {
  roomId: string;
  title?: string;
  description?: string;
  createdBy: mongoose.Types.ObjectId;
  participants: IInterviewParticipant[];
  scheduledAt?: Date;
  startedAt?: Date;
  endedAt?: Date;
  status: 'scheduled' | 'ongoing' | 'completed' | 'cancelled';
  createdAt: Date;
  updatedAt: Date;
}

const ParticipantSchema = new Schema({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
  },
  name: {
    type: String,
    required: true,
  },
  socketId: {
    type: String,
  },
  joinedAt: {
    type: Date,
    default: Date.now,
  },
  leftAt: {
    type: Date,
  },
}, { _id: false });

const InterviewSchema = new Schema<IInterview>(
  {
    roomId: {
      type: String,
      required: true,
      unique: true,
    },
    title: {
      type: String,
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
    participants: {
      type: [ParticipantSchema],
      default: [],
    },
    scheduledAt: {
      type: Date,
    },
    startedAt: {
      type: Date,
    },
    endedAt: {
      type: Date,
    },
    status: {
      type: String,
      enum: ['scheduled', 'ongoing', 'completed', 'cancelled'],
      default: 'scheduled',
    },
  },
  {
    timestamps: true,
  }
);

export const Interview: Model<IInterview> = mongoose.models.Interview || mongoose.model<IInterview>('Interview', InterviewSchema);

