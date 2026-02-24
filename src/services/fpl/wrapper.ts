import { fplApiClient } from './client';
import { ConvexHttpClient } from 'convex/browser';
import { api } from '../../../convex/_generated/api';

class FPLClientWrapper {
  private convexClient: ConvexHttpClient | null = null;

  constructor() {
    // Initialize Convex client if available
    const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL;
    if (typeof window !== 'undefined' && convexUrl) {
      this.convexClient = new ConvexHttpClient(convexUrl);
    }
  }

  // Use Convex action for server-side or when client-side proxy fails
  async validateFPLIdViaConvex(fplId: number) {
    if (!this.convexClient) {
      throw new Error('Convex client not available');
    }

    try {
      const result = await this.convexClient.action(api.fpl.validateFPLId, { fplId });
      return result;
    } catch (error) {
      console.error('Convex validation error:', error);
      throw error;
    }
  }

  // Primary method that tries client-side proxy first, falls back to Convex
  async validateFPLId(fplId: number) {
    try {
      // Try client-side proxy first
      const result = await fplApiClient.validateFPLId(fplId);
      if (!result.error) {
        return result;
      }
      
      // If proxy fails and we have Convex, try that
      if (this.convexClient) {
        console.log('Client proxy failed, trying Convex action...');
        return await this.validateFPLIdViaConvex(fplId);
      }
      
      return result;
    } catch (error) {
      // If all else fails, try Convex as last resort
      if (this.convexClient) {
        console.log('Fallback to Convex action...');
        try {
          return await this.validateFPLIdViaConvex(fplId);
        } catch (convexError) {
          console.error('Both proxy and Convex failed:', error, convexError);
        }
      }
      throw error;
    }
  }

  async getProcessedTeamData(fplId: number) {
    try {
      const result = await fplApiClient.getProcessedTeamData(fplId);
      if (!result.error) {
        return result;
      }
      
      // If proxy fails, we could implement Convex fallback here too
      return result;
    } catch (error) {
      console.error('Error getting team data:', error);
      throw error;
    }
  }

  // Delegate other methods to the main client
  async getBootstrapStatic() {
    return fplApiClient.getBootstrapStatic();
  }

  async getUserEntry(fplId: string) {
    return fplApiClient.getUserEntry(fplId);
  }

  async getUserPicks(fplId: string, gameweek: number) {
    return fplApiClient.getUserPicks(fplId, gameweek);
  }

  async getUserHistory(fplId: string) {
    return fplApiClient.getUserHistory(fplId);
  }

  async getUserTransfers(fplId: string) {
    return fplApiClient.getUserTransfers(fplId);
  }

  async getFixtures() {
    return fplApiClient.getFixtures();
  }

  async getPlayerSummary(playerId: number) {
    return fplApiClient.getPlayerSummary(playerId);
  }

  getRateLimitStatus() {
    return fplApiClient.getRateLimitStatus();
  }

  async healthCheck() {
    return fplApiClient.healthCheck();
  }
}

// Export singleton instance
export const fplClient = new FPLClientWrapper();