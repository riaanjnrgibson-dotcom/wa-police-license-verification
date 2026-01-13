import { NextRequest, NextResponse } from 'next/server';
import { searchLicenses, logSearch } from '@/lib/db';
import { sanitizeInput, getClientIp } from '@/lib/utils';

export async function GET(request: NextRequest) {
  const startTime = Date.now();
  
  try {
    const searchParams = request.nextUrl.searchParams;
    const query = sanitizeInput(searchParams.get('q') || '');
    const licenseType = searchParams.get('type') || undefined;
    const limitParam = searchParams.get('limit') || '50';
    const offsetParam = searchParams.get('offset') || '0';
    const limit = Math.min(parseInt(limitParam) || 50, 100);
    const offset = parseInt(offsetParam) || 0;
    
    if (!query && !licenseType) {
      return NextResponse.json(
        { error: 'Search query or license type required' },
        { status: 400 }
      );
    }
    
    const result = await searchLicenses(query, licenseType, limit, offset);
    
    const userIp = getClientIp(request);
    const userAgent = request.headers.get('user-agent') || undefined;
    
    try {
      await logSearch(
        query,
        licenseType || 'all',
        result.total || 0,
        result.query_time_ms || 0,
        userIp,
        userAgent
      );
    } catch (logError) {
      console.error('Error logging search:', logError);
    }
    
    return NextResponse.json({
      success: true,
      data: result.licenses,
      total: result.total,
      query_time_ms: result.query_time_ms,
      limit,
      offset
    });
    
  } catch (error) {
    console.error('Search API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { names } = body;
    
    if (!Array.isArray(names) || names.length === 0) {
      return NextResponse.json(
        { error: 'Invalid request: names array required' },
        { status: 400 }
      );
    }
    
    if (names.length > 100) {
      return NextResponse.json(
        { error: 'Maximum 100 names per request' },
        { status: 400 }
      );
    }
    
    const results = await Promise.all(
      names.map(async (name) => {
        const sanitized = sanitizeInput(name);
        const result = await searchLicenses(sanitized, undefined, 10, 0);
        return {
          query: sanitized,
          found: result.total > 0,
          licenses: result.licenses
        };
      })
    );
    
    return NextResponse.json({
      success: true,
      results
    });
    
  } catch (error) {
    console.error('Bulk search API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
