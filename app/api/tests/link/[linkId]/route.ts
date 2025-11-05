import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import { Test } from '@/models/Test';

// GET test by permission link (public, no auth required)
export async function GET(
  req: NextRequest,
  { params }: { params: { linkId: string } }
) {
  try {
    await connectDB();

    const test = await Test.findOne({ permissionLink: params.linkId })
      .populate('createdBy', 'name email')
      .lean();

    if (!test) {
      return NextResponse.json(
        { error: 'Test not found' },
        { status: 404 }
      );
    }

    // Don't send correct answers for security
    const testWithoutAnswers = {
      ...test,
      questions: test.questions.map((q: any) => {
        if (q.type === 'mcq') {
          const { correctAnswer, ...questionWithoutAnswer } = q;
          return questionWithoutAnswer;
        }
        return q;
      }),
    };

    return NextResponse.json({ test: testWithoutAnswers }, { status: 200 });
  } catch (error: any) {
    console.error('Get test by link error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch test' },
      { status: 500 }
    );
  }
}

