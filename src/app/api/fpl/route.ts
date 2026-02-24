import { NextRequest, NextResponse } from 'next/server';
import { fplRateLimiter } from '@/services/fpl/rate-limiter';

const FPL_BASE_URL = 'https://fantasy.premierleague.com/api';

// Cache for frequently accessed endpoints
const cache = new Map<string, { data: any; expiry: number }>();

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const endpoint = searchParams.get('endpoint');
    
    if (!endpoint) {
      return NextResponse.json(
        { error: 'Missing endpoint parameter' },
        { status: 400 }
      );
    }

    // Check cache first for static endpoints
    const cacheKey = endpoint;
    const cached = cache.get(cacheKey);
    const now = Date.now();
    
    // Cache bootstrap-static for 5 minutes, fixtures for 15 minutes
    const shouldCache = endpoint === 'bootstrap-static/' || endpoint.startsWith('fixtures');
    const cacheExpiry = endpoint === 'bootstrap-static/' ? 5 * 60 * 1000 : 15 * 60 * 1000;
    
    if (shouldCache && cached && cached.expiry > now) {
      return NextResponse.json(cached.data);
    }

    // Apply rate limiting
    await fplRateLimiter.waitIfNeeded();

    // Make request to FPL API
    const response = await fetch(`${FPL_BASE_URL}/${endpoint}`, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Accept': 'application/json',
        'Accept-Language': 'en-GB,en;q=0.9',
        'Cache-Control': 'no-cache',
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`FPL API Error: ${response.status} - ${errorText}`);
      
      return NextResponse.json(
        { 
          error: `FPL API Error: ${response.status} ${response.statusText}`,
          status: response.status,
          endpoint,
          timestamp: Date.now(),
        },
        { status: response.status }
      );
    }

    const data = await response.json();

    // Cache the response if appropriate
    if (shouldCache) {
      cache.set(cacheKey, {
        data,
        expiry: now + cacheExpiry,
      });
    }

    // Return data with CORS headers
    return NextResponse.json(data, {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Cache-Control': shouldCache ? `public, max-age=${cacheExpiry / 1000}` : 'no-cache',
      },
    });

  } catch (error) {
    console.error('FPL Proxy Error:', error);
    
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : 'Unknown error occurred',
        timestamp: Date.now(),
      },
      { status: 500 }
    );
  }
}

// Handle OPTIONS requests for CORS
export async function OPTIONS() {
  return NextResponse.json({}, {
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}