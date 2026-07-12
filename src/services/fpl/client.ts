import { fplRateLimiter } from './rate-limiter';
import {
  FPLBootstrap,
  ManagerEntry,
  EntryPicks,
  EntryTransfers,
  Fixture,
  FPLResponse,
  FPLEndpoint,
  ProcessedTeamData,
  ProcessedPlayer,
  FPLError,
} from './types';

class FPLApiClient {
  private readonly baseUrl: string;
  private readonly timeout: number;
  private readonly useProxy: boolean;

  constructor(baseUrl = 'https://fantasy.premierleague.com/api', timeout = 10000, useProxy = true) {
    this.baseUrl = useProxy ? '/api/fpl' : baseUrl;
    this.timeout = timeout;
    this.useProxy = useProxy;
  }

  private async makeRequest<T>(endpoint: string): Promise<FPLResponse<T>> {
    try {
      // Wait for rate limiter (only if not using proxy - proxy handles its own rate limiting)
      if (!this.useProxy) {
        await fplRateLimiter.waitIfNeeded();
      }

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.timeout);

      const url = this.useProxy 
        ? `${this.baseUrl}?endpoint=${encodeURIComponent(endpoint)}`
        : `${this.baseUrl}/${endpoint}`;

      const response = await fetch(url, {
        signal: controller.signal,
        headers: this.useProxy ? {
          'Content-Type': 'application/json',
        } : {
          'User-Agent': 'FPL AI Assistant',
        },
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        // For proxy responses, try to get detailed error information
        let errorData;
        try {
          errorData = await response.json();
        } catch {
          errorData = { error: `HTTP ${response.status} ${response.statusText}` };
        }

        const error: FPLError = {
          message: errorData.error || `FPL API Error: ${response.status} ${response.statusText}`,
          status: response.status,
          endpoint,
          timestamp: Date.now(),
        };
        
        return {
          error: error.message,
          status: response.status,
        };
      }

      const data = await response.json();
      
      // If using proxy and response contains an error field, handle it
      if (this.useProxy && data.error) {
        return {
          error: data.error,
          status: data.status || 500,
        };
      }
      
      return {
        data,
        status: response.status,
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      
      return {
        error: `Request failed: ${errorMessage}`,
        status: 0,
      };
    }
  }

  // Get general game data (players, teams, gameweeks)
  async getBootstrapStatic(): Promise<FPLResponse<FPLBootstrap>> {
    return this.makeRequest<FPLBootstrap>('bootstrap-static/');
  }

  // Get specific manager's general info
  async getManagerEntry(entryId: number): Promise<FPLResponse<ManagerEntry>> {
    return this.makeRequest<ManagerEntry>(`entry/${entryId}/`);
  }

  // Get manager's team for specific gameweek
  async getManagerPicks(entryId: number, gameweek: number): Promise<FPLResponse<EntryPicks>> {
    return this.makeRequest<EntryPicks>(`entry/${entryId}/event/${gameweek}/picks/`);
  }

  // Get manager's transfer history
  async getManagerTransfers(entryId: number): Promise<FPLResponse<EntryTransfers[]>> {
    return this.makeRequest<EntryTransfers[]>(`entry/${entryId}/transfers/`);
  }

  // Get all fixtures
  async getFixtures(): Promise<FPLResponse<Fixture[]>> {
    return this.makeRequest<Fixture[]>('fixtures/');
  }

  // Get fixtures for specific gameweek
  async getGameweekFixtures(gameweek: number): Promise<FPLResponse<Fixture[]>> {
    return this.makeRequest<Fixture[]>(`fixtures/?event=${gameweek}`);
  }

  // Get live gameweek data
  async getLiveGameweek(gameweek: number): Promise<FPLResponse<unknown>> {
    return this.makeRequest(`event/${gameweek}/live/`);
  }

  // Validate if an FPL ID exists and get basic info
  async validateFPLId(fplId: number): Promise<{ 
    isValid: boolean; 
    managerName?: string; 
    teamName?: string; 
    error?: string;
  }> {
    const response = await this.getManagerEntry(fplId);
    
    if (response.error || !response.data) {
      return {
        isValid: false,
        error: response.error || 'Failed to fetch manager data',
      };
    }

    const manager = response.data;
    return {
      isValid: true,
      managerName: `${manager.player_first_name} ${manager.player_last_name}`,
      teamName: manager.name,
    };
  }

  // Get processed team data for dashboard
  async getProcessedTeamData(fplId: number, gameweek?: number): Promise<FPLResponse<ProcessedTeamData>> {
    try {
      // Get bootstrap data for player details
      const bootstrapResponse = await this.getBootstrapStatic();
      if (bootstrapResponse.error || !bootstrapResponse.data) {
        return {
          error: 'Failed to fetch player data',
          status: 0,
        };
      }

      const { elements: players, teams, element_types: positions, events } = bootstrapResponse.data;
      
      // Determine current gameweek if not provided
      const currentGW = gameweek || events.find(event => event.is_current)?.id || events[events.length - 1].id;

      // Fetch manager entry for team name / manager name / favourite team
      const entryResponse = await this.makeRequest(`entry/${fplId}/`);
      const entryData = entryResponse.data as {
        name: string;
        player_first_name: string;
        player_last_name: string;
        favourite_team: number | null;
        summary_event_points: number;
        summary_overall_rank: number;
      } | undefined;
      const teamName = entryData?.name ?? 'My Team';
      const managerName = entryData
        ? `${entryData.player_first_name} ${entryData.player_last_name}`.trim()
        : '';
      const favouriteTeamId = entryData?.favourite_team ?? null;
      const favouriteTeam = favouriteTeamId !== null
        ? teams.find(t => t.id === favouriteTeamId) ?? null
        : null;

      const picksResponse = await this.getManagerPicks(fplId, currentGW);
      if (picksResponse.error || !picksResponse.data) {
        return {
          error: 'Failed to fetch team picks',
          status: 0,
        };
      }

      const { picks, entry_history } = picksResponse.data;

      // Next deadline still to come, and whether the current gameweek is mid-play
      const nowSeconds = Date.now() / 1000;
      const nextEvent = events.find((e) => e.deadline_time_epoch > nowSeconds);
      const currentEvent = events.find((e) => e.is_current);
      const isGameweekLive = currentEvent
        ? !currentEvent.finished && currentEvent.deadline_time_epoch <= nowSeconds
        : false;

      // The countdown must never just disappear — figure out which part of the season we're in.
      const seasonStarted = events.some((e) => e.is_previous || e.is_current || e.finished);
      const seasonEnded = events.length > 0 && events.every((e) => e.finished);
      const seasonState: 'pre' | 'active' | 'off' = seasonEnded ? 'off' : !seasonStarted ? 'pre' : 'active';

      // Process player data
      const processedPlayers: ProcessedPlayer[] = picks.map(pick => {
        const player = players.find(p => p.id === pick.element);
        const team = teams.find(t => t.id === player?.team);
        const position = positions.find(pos => pos.id === player?.element_type);
        
        if (!player || !team || !position) {
          throw new Error(`Missing data for player ${pick.element}`);
        }

        return {
          ...player,
          team_name: team.name,
          team_short_name: team.short_name,
          position_name: position.singular_name,
          price_formatted: `£${(player.now_cost / 10).toFixed(1)}m`,
        };
      });

      // Find captain and vice captain
      const captainPick = picks.find(pick => pick.is_captain);
      const viceCaptainPick = picks.find(pick => pick.is_vice_captain);
      
      const captain = processedPlayers.find(player => player.id === captainPick?.element);
      const viceCaptain = processedPlayers.find(player => player.id === viceCaptainPick?.element);
      
      if (!captain || !viceCaptain) {
        return {
          error: 'Failed to identify captain or vice captain',
          status: 0,
        };
      }

      // Calculate formation (rough estimate based on positions)
      const positionCounts = processedPlayers.slice(0, 11).reduce((acc, player) => {
        const pos = player.position_name;
        acc[pos] = (acc[pos] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      const formation = `${positionCounts['Defender'] || 0}-${positionCounts['Midfielder'] || 0}-${positionCounts['Forward'] || 0}`;

      const processedData: ProcessedTeamData = {
        picks,
        players: processedPlayers,
        captain,
        viceCaptain,
        formation,
        totalValue: entry_history.value / 10,
        bank: entry_history.bank / 10,
        transfers: entry_history.event_transfers,
        points: entry_history.points,
        rank: entry_history.overall_rank,
        teamName,
        managerName,
        currentGameweek: currentGW,
        favouriteTeamCode: favouriteTeam?.code ?? null,
        favouriteTeamName: favouriteTeam?.name ?? null,
        nextDeadlineEpoch: nextEvent?.deadline_time_epoch ?? null,
        isGameweekLive,
        seasonState,
      };

      return {
        data: processedData,
        status: 200,
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error processing team data';
      return {
        error: errorMessage,
        status: 0,
      };
    }
  }

  // Health check
  async healthCheck(): Promise<boolean> {
    try {
      const response = await this.makeRequest('bootstrap-static/');
      return !response.error;
    } catch {
      return false;
    }
  }

  // Get rate limiter status
  getRateLimitStatus(): { remaining: number; resetTime?: number } {
    return {
      remaining: fplRateLimiter.getRemainingRequests(),
    };
  }
}

// Export singleton instance
export const fplApiClient = new FPLApiClient();
export { FPLApiClient };