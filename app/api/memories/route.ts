// app/api/memories/route.ts
import { NextResponse } from 'next/server';
import { getMemories, searchMemories } from '../../../lib/turso';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get('q');

  try {
    const memories = query ? await searchMemories(query) : await getMemories();
    return NextResponse.json({ memories });
  } catch (error) {
    console.error('Failed to fetch memories:', error);
    return NextResponse.json({ memories: [] }, { status: 500 });
  }
}
