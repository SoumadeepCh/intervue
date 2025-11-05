import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IMessage {
  id: string;
  sender: string;
  senderId?: mongoose.Types.ObjectId;
  content: string;
  timestamp: Date;
}

export interface IRoom extends Document {
  roomId: string;
  interviewId?: mongoose.Types.ObjectId;
  messages: IMessage[];
  whiteboardPaths?: string;
  codeEditorState?: {
    code: string;
    language: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

const MessageSchema = new Schema({
  id: { type: String, required: true },
  sender: { type: String, required: true },
  senderId: { type: Schema.Types.ObjectId, ref: 'User' },
  content: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
}, { _id: false });

const RoomSchema = new Schema<IRoom>(
  {
    roomId: {
      type: String,
      required: true,
      unique: true,
    },
    interviewId: {
      type: Schema.Types.ObjectId,
      ref: 'Interview',
    },
    messages: {
      type: [MessageSchema],
      default: [],
    },
    whiteboardPaths: {
      type: String,
    },
    codeEditorState: {
      code: { type: String, default: '' },
      language: { type: String, default: 'javascript' },
    },
  },
  {
    timestamps: true,
  }
);

export const Room: Model<IRoom> = mongoose.models.Room || mongoose.model<IRoom>('Room', RoomSchema);

