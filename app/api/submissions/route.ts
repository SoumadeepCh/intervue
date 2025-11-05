import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import { Submission } from '@/models/Submission';
import { Test } from '@/models/Test';
import { verifyToken, getTokenFromRequest } from '@/lib/auth';

// GET all submissions for a test (for test owner)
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

    const { searchParams } = new URL(req.url);
    const testId = searchParams.get('testId');

    if (!testId) {
      return NextResponse.json(
        { error: 'Test ID is required' },
        { status: 400 }
      );
    }

    // Verify test ownership
    const test = await Test.findById(testId);
    if (!test || test.createdBy.toString() !== payload.userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 403 }
      );
    }

    const submissions = await Submission.find({ testId })
      .sort({ submittedAt: -1 })
      .lean();

    return NextResponse.json({ submissions }, { status: 200 });
  } catch (error: any) {
    console.error('Get submissions error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch submissions' },
      { status: 500 }
    );
  }
}

// CREATE a new submission
export async function POST(req: NextRequest) {
  try {
    await connectDB();

    const data = await req.json();
    const { testId, candidateName, candidateEmail, answers, candidateId } = data;

    if (!testId || !candidateName || !answers) {
      return NextResponse.json(
        { error: 'Test ID, candidate name, and answers are required' },
        { status: 400 }
      );
    }

    // Get test to calculate score and total points
    const test = await Test.findById(testId);
    if (!test) {
      return NextResponse.json(
        { error: 'Test not found' },
        { status: 404 }
      );
    }

    // Calculate score for MCQ questions
    let score = 0;
    let totalPoints = 0;

    test.questions.forEach((question: any) => {
      totalPoints += question.points;
      const userAnswer = answers[question.id];

      if (question.type === 'mcq' && userAnswer === question.correctAnswer) {
        score += question.points;
      }
    });

    const submission = await Submission.create({
      testId,
      candidateId: candidateId || undefined,
      candidateName,
      candidateEmail: candidateEmail || undefined,
      answers,
      score,
      totalPoints,
      submittedAt: new Date(),
    });

    return NextResponse.json(
      { submission },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Create submission error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to submit test' },
      { status: 500 }
    );
  }
}

