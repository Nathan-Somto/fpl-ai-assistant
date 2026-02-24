import { v } from "convex/values";
import { action } from "./_generated/server";

const FPL_BASE_URL = 'https://fantasy.premierleague.com/api';

// Basic FPL data fetching action
export const fetchFPLData = action({
  args: {
    endpoint: v.string(),
  },
  handler: async (ctx, args) => {
    try {
      const response = await fetch(`${FPL_BASE_URL}/${args.endpoint}`, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          'Accept': 'application/json',
          'Accept-Language': 'en-GB,en;q=0.9',
        },
      });

      if (!response.ok) {
        throw new Error(`FPL API Error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      return { data, success: true };
    } catch (error) {
      console.error('FPL API Error:', error);
      return { 
        error: error instanceof Error ? error.message : 'Unknown error',
        success: false 
      };
    }
  },
});

// Validate FPL ID directly
export const validateFPLId = action({
  args: { fplId: v.number() },
  handler: async (ctx, args) => {
    try {
      const response = await fetch(`${FPL_BASE_URL}/entry/${args.fplId}/`, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          'Accept': 'application/json',
          'Accept-Language': 'en-GB,en;q=0.9',
        },
      });
      
      if (!response.ok) {
        return {
          isValid: false,
          error: 'FPL ID not found'
        };
      }

      const entry = await response.json();
      
      return {
        isValid: true,
        managerName: `${entry.player_first_name} ${entry.player_last_name}`,
        teamName: entry.name,
        totalPoints: entry.summary_overall_points,
        overallRank: entry.summary_overall_rank,
        region: entry.player_region_name,
      };
    } catch (error) {
      return {
        isValid: false,
        error: error instanceof Error ? error.message : 'Validation failed'
      };
    }
  },
});