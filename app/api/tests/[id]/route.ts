import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import { Test } from '@/models/Test';
import { verifyToken, getTokenFromRequest } from '@/lib/auth';

// GET a single test
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB();

    const test = await Test.findById(params.id)
      .populate('createdBy', 'name email')
      .lean();

    if (!test) {
      return NextResponse.json(
        { error: 'Test not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ test }, { status: 200 });
  } catch (error: any) {
    console.error('Get test error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch test' },
      { status: 500 }
    );
  }
}

// UPDATE a test
export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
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

    const test = await Test.findById(params.id);
    if (!test) {
      return NextResponse.json(
        { error: 'Test not found' },
        { status: 404 }
      );
    }

    // Check ownership
    if (test.createdBy.toString() !== payload.userId) {
      return NextResponse.json(
        { error: 'Unauthorized to update this test' },
        { status: 403 }
      );
    }

    const data = await req.json();
    Object.assign(test, data);
    await test.save();

    return NextResponse.json({ test }, { status: 200 });
  } catch (error: any) {
    console.error('Update test error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to update test' },
      { status: 500 }
    );
  }
}

// DELETE a test
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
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

    const test = await Test.findById(params.id);
    if (!test) {
      return NextResponse.json(
        { error: 'Test not found' },
        { status: 404 }
      );
    }

    // Check ownership
    if (test.createdBy.toString() !== payload.userId) {
      return NextResponse.json(
        { error: 'Unauthorized to delete this test' },
        { status: 403 }
      );
    }

    await Test.findByIdAndDelete(params.id);

    return NextResponse.json(
      { message: 'Test deleted successfully' },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('Delete test error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to delete test' },
      { status: 500 }
    );
  }
}

