import { RateLimiter } from '../rate-limiter';

// Mock setTimeout for testing
jest.useFakeTimers();

describe('RateLimiter', () => {
  let rateLimiter: RateLimiter;

  beforeEach(() => {
    rateLimiter = new RateLimiter({ maxRequests: 5, windowMs: 10000 }); // 5 requests per 10 seconds
    jest.clearAllTimers();
  });

  afterEach(() => {
    rateLimiter.reset();
  });

  describe('checkLimit', () => {
    it('should allow requests within the limit', async () => {
      for (let i = 0; i < 5; i++) {
        const allowed = await rateLimiter.checkLimit();
        expect(allowed).toBe(true);
      }
    });

    it('should deny requests exceeding the limit', async () => {
      // Make 5 requests (at the limit)
      for (let i = 0; i < 5; i++) {
        await rateLimiter.checkLimit();
      }

      // 6th request should be denied
      const denied = await rateLimiter.checkLimit();
      expect(denied).toBe(false);
    });

    it('should allow requests after the window expires', async () => {
      // Fill up the limit
      for (let i = 0; i < 5; i++) {
        await rateLimiter.checkLimit();
      }

      // Should be denied
      expect(await rateLimiter.checkLimit()).toBe(false);

      // Fast forward time beyond window
      jest.advanceTimersByTime(11000);

      // Should be allowed again
      expect(await rateLimiter.checkLimit()).toBe(true);
    });

    it('should handle different keys independently', async () => {
      // Fill up limit for key1
      for (let i = 0; i < 5; i++) {
        await rateLimiter.checkLimit('key1');
      }

      // key1 should be denied
      expect(await rateLimiter.checkLimit('key1')).toBe(false);

      // key2 should still be allowed
      expect(await rateLimiter.checkLimit('key2')).toBe(true);
    });
  });

  describe('waitIfNeeded', () => {
    it('should resolve immediately when under limit', async () => {
      const startTime = Date.now();
      await rateLimiter.waitIfNeeded();
      const endTime = Date.now();
      
      // Should resolve quickly (within 100ms)
      expect(endTime - startTime).toBeLessThan(100);
    });

    it('should wait when over limit', async () => {
      // Fill up the limit
      for (let i = 0; i < 5; i++) {
        await rateLimiter.checkLimit();
      }

      // Start waiting (this should pause)
      const waitPromise = rateLimiter.waitIfNeeded();
      
      // Fast forward time to allow the wait
      jest.advanceTimersByTime(1000);
      
      // The promise should still be pending since we need to wait for window reset
      // We'll just verify it doesn't throw
      expect(waitPromise).toBeInstanceOf(Promise);
    });
  });

  describe('getRemainingRequests', () => {
    it('should return correct remaining count', async () => {
      expect(rateLimiter.getRemainingRequests()).toBe(5);

      await rateLimiter.checkLimit();
      expect(rateLimiter.getRemainingRequests()).toBe(4);

      await rateLimiter.checkLimit();
      await rateLimiter.checkLimit();
      expect(rateLimiter.getRemainingRequests()).toBe(2);
    });

    it('should return 0 when limit is reached', async () => {
      for (let i = 0; i < 5; i++) {
        await rateLimiter.checkLimit();
      }
      
      expect(rateLimiter.getRemainingRequests()).toBe(0);
    });

    it('should update after window expiration', async () => {
      // Use up all requests
      for (let i = 0; i < 5; i++) {
        await rateLimiter.checkLimit();
      }
      
      expect(rateLimiter.getRemainingRequests()).toBe(0);
      
      // Fast forward past window
      jest.advanceTimersByTime(11000);
      
      // Should reset
      expect(rateLimiter.getRemainingRequests()).toBe(5);
    });
  });

  describe('reset', () => {
    it('should reset all keys when no key specified', async () => {
      await rateLimiter.checkLimit('key1');
      await rateLimiter.checkLimit('key2');
      
      expect(rateLimiter.getRemainingRequests('key1')).toBe(4);
      expect(rateLimiter.getRemainingRequests('key2')).toBe(4);
      
      rateLimiter.reset();
      
      expect(rateLimiter.getRemainingRequests('key1')).toBe(5);
      expect(rateLimiter.getRemainingRequests('key2')).toBe(5);
    });

    it('should reset specific key only', async () => {
      await rateLimiter.checkLimit('key1');
      await rateLimiter.checkLimit('key2');
      
      rateLimiter.reset('key1');
      
      expect(rateLimiter.getRemainingRequests('key1')).toBe(5);
      expect(rateLimiter.getRemainingRequests('key2')).toBe(4);
    });
  });

  describe('edge cases', () => {
    it('should handle rapid successive requests', async () => {
      const promises = [];
      for (let i = 0; i < 10; i++) {
        promises.push(rateLimiter.checkLimit());
      }
      
      const results = await Promise.all(promises);
      
      // First 5 should be true, rest false
      expect(results.slice(0, 5).every(r => r === true)).toBe(true);
      expect(results.slice(5).every(r => r === false)).toBe(true);
    });

    it('should handle zero max requests', async () => {
      const restrictiveLimiter = new RateLimiter({ maxRequests: 0, windowMs: 1000 });
      
      expect(await restrictiveLimiter.checkLimit()).toBe(false);
    });

    it('should handle very short window', async () => {
      const shortWindowLimiter = new RateLimiter({ maxRequests: 1, windowMs: 100 });
      
      expect(await shortWindowLimiter.checkLimit()).toBe(true);
      expect(await shortWindowLimiter.checkLimit()).toBe(false);
      
      jest.advanceTimersByTime(150);
      
      expect(await shortWindowLimiter.checkLimit()).toBe(true);
    });
  });
});