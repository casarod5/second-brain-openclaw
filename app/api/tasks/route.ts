// app/api/tasks/route.ts
import { NextResponse } from 'next/server';
import { getTasks } from '../../../lib/turso';

export async function GET() {
  try {
    const tasks = await getTasks();
    return NextResponse.json({ tasks });
  } catch (error) {
    console.error('Failed to fetch tasks:', error);
    return NextResponse.json({ tasks: [] }, { status: 500 });
  }
}
