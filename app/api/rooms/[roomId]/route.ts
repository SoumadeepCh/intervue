import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import { Room } from '@/models/Room';

// GET room data (messages, whiteboard, code editor)
export async function GET(
  req: NextRequest,
  { params }: { params: { roomId: string } }
) {
  try {
    await connectDB();

    let room = await Room.findOne({ roomId: params.roomId }).lean();

    if (!room) {
      // Create room if it doesn't exist
      room = await Room.create({
        roomId: params.roomId,
        messages: [],
      });
    }

    return NextResponse.json({ room }, { status: 200 });
  } catch (error: any) {
    console.error('Get room error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch room' },
      { status: 500 }
    );
  }
}

// UPDATE room (add message, update whiteboard, etc.)
export async function PUT(
  req: NextRequest,
  { params }: { params: { roomId: string } }
) {
  try {
    await connectDB();

    const data = await req.json();
    let room = await Room.findOne({ roomId: params.roomId });

    if (!room) {
      room = await Room.create({
        roomId: params.roomId,
        messages: [],
      });
    }

    if (data.message) {
      room.messages.push({
        id: data.message.id || Date.now().toString(),
        sender: data.message.sender,
        senderId: data.message.senderId || undefined,
        content: data.message.content,
        timestamp: new Date(),
      });
    }

    if (data.whiteboardPaths !== undefined) {
      room.whiteboardPaths = data.whiteboardPaths;
    }

    if (data.codeEditorState) {
      room.codeEditorState = data.codeEditorState;
    }

    await room.save();

    return NextResponse.json({ room }, { status: 200 });
  } catch (error: any) {
    console.error('Update room error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to update room' },
      { status: 500 }
    );
  }
}

