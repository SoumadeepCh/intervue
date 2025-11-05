import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import { Interview } from '@/models/Interview';
import { verifyToken, getTokenFromRequest } from '@/lib/auth';

// GET interview by room ID
export async function GET(
  req: NextRequest,
  { params }: { params: { roomId: string } }
) {
  try {
    await connectDB();

    const interview = await Interview.findOne({ roomId: params.roomId })
      .populate('createdBy', 'name email')
      .populate('participants.userId', 'name email')
      .lean();

    if (!interview) {
      return NextResponse.json(
        { error: 'Interview not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ interview }, { status: 200 });
  } catch (error: any) {
    console.error('Get interview error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch interview' },
      { status: 500 }
    );
  }
}

// UPDATE interview (add participant, update status, etc.)
export async function PUT(
  req: NextRequest,
  { params }: { params: { roomId: string } }
) {
  try {
    await connectDB();

    const data = await req.json();
    const interview = await Interview.findOne({ roomId: params.roomId });

    if (!interview) {
      // Create interview if it doesn't exist (for backwards compatibility)
      const token = getTokenFromRequest(req);
      const payload = token ? verifyToken(token) : null;

      const newInterview = await Interview.create({
        roomId: params.roomId,
        createdBy: payload?.userId || null,
        status: 'ongoing',
        ...data,
      });

      return NextResponse.json({ interview: newInterview }, { status: 201 });
    }

    // Update interview
    if (data.participant) {
      // Add participant
      interview.participants.push({
        userId: data.participant.userId || undefined,
        name: data.participant.name,
        socketId: data.participant.socketId,
        joinedAt: new Date(),
      });
    }

    if (data.status) {
      interview.status = data.status;
      if (data.status === 'ongoing' && !interview.startedAt) {
        interview.startedAt = new Date();
      }
      if (data.status === 'completed') {
        interview.endedAt = new Date();
      }
    }

    await interview.save();

    return NextResponse.json({ interview }, { status: 200 });
  } catch (error: any) {
    console.error('Update interview error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to update interview' },
      { status: 500 }
    );
  }
}

