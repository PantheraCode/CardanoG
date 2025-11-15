import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    nextVersion: '16.0.3',
    reactVersion: '19.0.0',
  });
}
