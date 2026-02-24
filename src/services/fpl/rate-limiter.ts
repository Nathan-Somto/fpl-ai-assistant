// Rate limiter to respect FPL API limits
// FPL API has no official rate limits, but we'll be conservative

interface RateLimitConfig {
  maxRequests: number;
  windowMs: number;
}

interface RequestRecord {
  timestamp: number;
  count: number;
}

class RateLimiter {
  private requests: Map<string, RequestRecord[]> = new Map();
  private config: RateLimitConfig;

  constructor(config: RateLimitConfig = { maxRequests: 10, windowMs: 60000 }) {
    this.config = config;
  }

  async checkLimit(key: string = 'default'): Promise<boolean> {
    const now = Date.now();
    const windowStart = now - this.config.windowMs;

    // Get existing requests for this key
    let keyRequests = this.requests.get(key) || [];

    // Filter out old requests outside the window
    keyRequests = keyRequests.filter(req => req.timestamp > windowStart);

    // Count total requests in current window
    const totalRequests = keyRequests.reduce((sum, req) => sum + req.count, 0);

    // Check if we're within limits
    if (totalRequests >= this.config.maxRequests) {
      return false;
    }

    // Add this request
    keyRequests.push({ timestamp: now, count: 1 });
    this.requests.set(key, keyRequests);

    return true;
  }

  async waitIfNeeded(key: string = 'default'): Promise<void> {
    while (!(await this.checkLimit(key))) {
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }

  getRemainingRequests(key: string = 'default'): number {
    const now = Date.now();
    const windowStart = now - this.config.windowMs;

    const keyRequests = this.requests.get(key) || [];
    const validRequests = keyRequests.filter(req => req.timestamp > windowStart);
    const totalRequests = validRequests.reduce((sum, req) => sum + req.count, 0);

    return Math.max(0, this.config.maxRequests - totalRequests);
  }

  reset(key?: string): void {
    if (key) {
      this.requests.delete(key);
    } else {
      this.requests.clear();
    }
  }
}

// Global rate limiter instance
export const fplRateLimiter = new RateLimiter({
  maxRequests: 10,
  windowMs: 60000, // 10 requests per minute
});

export { RateLimiter };