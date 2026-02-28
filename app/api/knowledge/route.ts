// app/api/knowledge/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getKnowledge, createKnowledge, searchKnowledge, deleteKnowledge } from '../../../lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q');
    
    if (query) {
      const results = searchKnowledge(query);
      return NextResponse.json(results);
    }
    
    const knowledge = getKnowledge();
    return NextResponse.json(knowledge);
  } catch (error) {
    console.error('Error fetching knowledge:', error);
    return NextResponse.json({ error: 'Failed to fetch knowledge' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { title, content, url, tags } = body;
    
    if (!title && !content) {
      return NextResponse.json({ error: 'Title or content is required' }, { status: 400 });
    }
    
    const knowledge = createKnowledge({ 
      title: title || 'Untitled', 
      content: content || '', 
      url, 
      tags: tags || [] 
    });
    return NextResponse.json(knowledge);
  } catch (error) {
    console.error('Error creating knowledge:', error);
    return NextResponse.json({ error: 'Failed to create knowledge' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json({ error: 'Knowledge ID is required' }, { status: 400 });
    }
    
    const deleted = deleteKnowledge(id);
    if (!deleted) {
      return NextResponse.json({ error: 'Knowledge not found' }, { status: 404 });
    }
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting knowledge:', error);
    return NextResponse.json({ error: 'Failed to delete knowledge' }, { status: 500 });
  }
}
