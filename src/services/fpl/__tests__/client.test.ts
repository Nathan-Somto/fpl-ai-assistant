import { FPLApiClient } from '../client';
import { fplRateLimiter } from '../rate-limiter';

// Mock the rate limiter
jest.mock('../rate-limiter', () => ({
  fplRateLimiter: {
    waitIfNeeded: jest.fn().mockResolvedValue(undefined),
    getRemainingRequests: jest.fn().mockReturnValue(10),
  },
}));

// Mock fetch
global.fetch = jest.fn();

describe('FPLApiClient', () => {
  let client: FPLApiClient;
  let mockFetch: jest.MockedFunction<typeof fetch>;

  beforeEach(() => {
    client = new FPLApiClient();
    mockFetch = global.fetch as jest.MockedFunction<typeof fetch>;
    jest.clearAllMocks();
  });

  describe('makeRequest', () => {
    it('should make successful API requests', async () => {
      const mockData = { id: 1, name: 'Test' };
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: jest.fn().mockResolvedValueOnce(mockData),
      } as any);

      const result = await client.getBootstrapStatic();

      expect(fplRateLimiter.waitIfNeeded).toHaveBeenCalled();
      expect(mockFetch).toHaveBeenCalledWith(
        'https://fantasy.premierleague.com/api/bootstrap-static/',
        expect.objectContaining({
          headers: { 'User-Agent': 'FPL AI Assistant' },
        })
      );
      expect(result.data).toEqual(mockData);
      expect(result.status).toBe(200);
    });

    it('should handle API errors', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 404,
        statusText: 'Not Found',
      } as any);

      const result = await client.getManagerEntry(123);

      expect(result.error).toContain('404');
      expect(result.status).toBe(404);
    });

    it('should handle network errors', async () => {
      mockFetch.mockRejectedValueOnce(new Error('Network error'));

      const result = await client.getBootstrapStatic();

      expect(result.error).toContain('Network error');
      expect(result.status).toBe(0);
    });

    it('should handle timeout', async () => {
      // Mock a request that never resolves
      mockFetch.mockImplementationOnce(() => new Promise(() => {}));
      
      // Create client with short timeout
      const shortTimeoutClient = new FPLApiClient('https://fantasy.premierleague.com/api', 100);
      
      const result = await shortTimeoutClient.getBootstrapStatic();
      
      expect(result.error).toContain('Request failed');
    });
  });

  describe('API endpoints', () => {
    beforeEach(() => {
      mockFetch.mockResolvedValue({
        ok: true,
        status: 200,
        json: jest.fn().mockResolvedValue({}),
      } as any);
    });

    it('should call bootstrap-static endpoint', async () => {
      await client.getBootstrapStatic();
      
      expect(mockFetch).toHaveBeenCalledWith(
        'https://fantasy.premierleague.com/api/bootstrap-static/',
        expect.any(Object)
      );
    });

    it('should call manager entry endpoint', async () => {
      await client.getManagerEntry(123);
      
      expect(mockFetch).toHaveBeenCalledWith(
        'https://fantasy.premierleague.com/api/entry/123/',
        expect.any(Object)
      );
    });

    it('should call manager picks endpoint', async () => {
      await client.getManagerPicks(123, 5);
      
      expect(mockFetch).toHaveBeenCalledWith(
        'https://fantasy.premierleague.com/api/entry/123/event/5/picks/',
        expect.any(Object)
      );
    });

    it('should call manager transfers endpoint', async () => {
      await client.getManagerTransfers(123);
      
      expect(mockFetch).toHaveBeenCalledWith(
        'https://fantasy.premierleague.com/api/entry/123/transfers/',
        expect.any(Object)
      );
    });

    it('should call fixtures endpoint', async () => {
      await client.getFixtures();
      
      expect(mockFetch).toHaveBeenCalledWith(
        'https://fantasy.premierleague.com/api/fixtures/',
        expect.any(Object)
      );
    });

    it('should call gameweek fixtures endpoint', async () => {
      await client.getGameweekFixtures(5);
      
      expect(mockFetch).toHaveBeenCalledWith(
        'https://fantasy.premierleague.com/api/fixtures/?event=5',
        expect.any(Object)
      );
    });

    it('should call live gameweek endpoint', async () => {
      await client.getLiveGameweek(5);
      
      expect(mockFetch).toHaveBeenCalledWith(
        'https://fantasy.premierleague.com/api/event/5/live/',
        expect.any(Object)
      );
    });
  });

  describe('validateFPLId', () => {
    it('should validate existing FPL ID', async () => {
      const mockManagerData = {
        player_first_name: 'John',
        player_last_name: 'Doe',
        name: 'Test Team',
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: jest.fn().mockResolvedValueOnce(mockManagerData),
      } as any);

      const result = await client.validateFPLId(123);

      expect(result.isValid).toBe(true);
      expect(result.managerName).toBe('John Doe');
      expect(result.teamName).toBe('Test Team');
    });

    it('should handle invalid FPL ID', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 404,
        statusText: 'Not Found',
      } as any);

      const result = await client.validateFPLId(999);

      expect(result.isValid).toBe(false);
      expect(result.error).toContain('404');
    });
  });

  describe('healthCheck', () => {
    it('should return true for successful health check', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: jest.fn().mockResolvedValueOnce({}),
      } as any);

      const result = await client.healthCheck();

      expect(result).toBe(true);
    });

    it('should return false for failed health check', async () => {
      mockFetch.mockRejectedValueOnce(new Error('Network error'));

      const result = await client.healthCheck();

      expect(result).toBe(false);
    });
  });

  describe('getRateLimitStatus', () => {
    it('should return rate limit status', () => {
      const status = client.getRateLimitStatus();

      expect(status.remaining).toBe(10);
      expect(fplRateLimiter.getRemainingRequests).toHaveBeenCalled();
    });
  });
});