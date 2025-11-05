import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import { Interview } from '@/models/Interview';
import { verifyToken, getTokenFromRequest } from '@/lib/auth';

// GET all interviews for the authenticated user
export async function GET(req: NextRequest) {
  try {
    await connectDB();

    const token = getTokenFromRequest(req);
    if (!token) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const payload = verifyToken(token);
    if (!payload) {
      return NextResponse.json(
        { error: 'Invalid token' },
        { status: 401 }
      );
    }

    const interviews = await Interview.find({
      $or: [
        { createdBy: payload.userId },
        { 'participants.userId': payload.userId },
      ],
    })
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ interviews }, { status: 200 });
  } catch (error: any) {
    console.error('Get interviews error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch interviews' },
      { status: 500 }
    );
  }
}

// CREATE a new interview
export async function POST(req: NextRequest) {
  try {
    await connectDB();

    const token = getTokenFromRequest(req);
    if (!token) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const payload = verifyToken(token);
    if (!payload) {
      return NextResponse.json(
        { error: 'Invalid token' },
        { status: 401 }
      );
    }

    const data = await req.json();
    const { roomId, title, description, scheduledAt } = data;

    if (!roomId) {
      return NextResponse.json(
        { error: 'Room ID is required' },
        { status: 400 }
      );
    }

    const interview = await Interview.create({
      roomId,
      title,
      description,
      scheduledAt: scheduledAt ? new Date(scheduledAt) : undefined,
      createdBy: payload.userId,
      status: 'scheduled',
    });

    return NextResponse.json(
      { interview },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Create interview error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to create interview' },
      { status: 500 }
    );
  }
}

