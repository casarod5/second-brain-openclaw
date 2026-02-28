// app/api/stats/route.ts
import { NextResponse } from 'next/server';
import { getStats } from '../../../lib/turso';

export async function GET() {
  try {
    const stats = await getStats();
    return NextResponse.json(stats);
  } catch (error) {
    console.error('Failed to fetch stats:', error);
    return NextResponse.json({ 
      totalMemories: 0,
      totalWords: 0,
      totalTasks: 0,
      pendingTasks: 0,
      criticalTasks: 0,
      recentMemory: 'N/A'
    }, { status: 500 });
  }
}
