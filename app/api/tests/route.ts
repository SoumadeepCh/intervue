import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import { Test } from '@/models/Test';
import { verifyToken, getTokenFromRequest } from '@/lib/auth';

// GET all tests for the authenticated user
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

    const tests = await Test.find({ createdBy: payload.userId })
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ tests }, { status: 200 });
  } catch (error: any) {
    console.error('Get tests error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch tests' },
      { status: 500 }
    );
  }
}

// CREATE a new test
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
    const { title, description, duration, scheduledAt, questions } = data;

    if (!title) {
      return NextResponse.json(
        { error: 'Test title is required' },
        { status: 400 }
      );
    }

    const test = await Test.create({
      title,
      description,
      duration,
      scheduledAt: scheduledAt ? new Date(scheduledAt) : undefined,
      questions: questions || [],
      createdBy: payload.userId,
      isActive: true,
    });

    return NextResponse.json(
      { test },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Create test error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to create test' },
      { status: 500 }
    );
  }
}

