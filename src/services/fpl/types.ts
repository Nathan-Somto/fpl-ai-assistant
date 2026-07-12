// FPL API TypeScript definitions

// Base response structure
export interface FPLResponse<T> {
  data?: T;
  error?: string;
  status: number;
}

// Bootstrap data (general game info)
export interface FPLBootstrap {
  events: GameweekEvent[];
  game_settings: GameSettings;
  phases: Phase[];
  teams: Team[];
  total_players: number;
  elements: Player[];
  element_stats: ElementStat[];
  element_types: Position[];
}

export interface GameweekEvent {
  id: number;
  name: string;
  deadline_time: string;
  average_entry_score: number;
  finished: boolean;
  data_checked: boolean;
  highest_scoring_entry: number;
  deadline_time_epoch: number;
  deadline_time_game_offset: number;
  highest_score: number;
  is_previous: boolean;
  is_current: boolean;
  is_next: boolean;
  chip_plays: ChipPlay[];
  most_selected: number;
  most_transferred_in: number;
  top_element: number;
  top_element_info: TopElementInfo;
  transfers_made: number;
  most_captained: number;
  most_vice_captained: number;
}

export interface ChipPlay {
  chip_name: string;
  num_played: number;
}

export interface TopElementInfo {
  id: number;
  points: number;
}

export interface GameSettings {
  league_join_private_max: number;
  league_join_public_max: number;
  league_max_size_public_classic: number;
  league_max_size_public_h2h: number;
  league_max_size_private_h2h: number;
  league_max_ko_rounds_private_h2h: number;
  league_prefix_public: string;
  league_points_h2h_win: number;
  league_points_h2h_lose: number;
  league_points_h2h_draw: number;
  league_ko_first_instead_of_random: boolean;
  cup_start_event_id: number;
  cup_stop_event_id: number;
  cup_qualifying_method: string;
  cup_type: string;
  squad_squadplay: number;
  squad_squadsize: number;
  squad_team_limit: number;
  squad_total_spend: number;
  ui_currency_multiplier: number;
  ui_use_special_shirts: boolean;
  ui_special_shirt_exclusions: unknown[];
  stats_form_days: number;
  sys_vice_captain_enabled: boolean;
  transfers_sell_on_fee: number;
  timezone: string;
}

export interface Phase {
  id: number;
  name: string;
  start_event: number;
  stop_event: number;
}

export interface Team {
  code: number;
  draw: number;
  form: string | null;
  id: number;
  loss: number;
  name: string;
  played: number;
  points: number;
  position: number;
  short_name: string;
  strength: number;
  team_division: string | null;
  unavailable: boolean;
  win: number;
  strength_overall_home: number;
  strength_overall_away: number;
  strength_attack_home: number;
  strength_attack_away: number;
  strength_defence_home: number;
  strength_defence_away: number;
  pulse_id: number;
}

export interface Player {
  chance_of_playing_next_round: number | null;
  chance_of_playing_this_round: number | null;
  code: number;
  cost_change_event: number;
  cost_change_event_fall: number;
  cost_change_start: number;
  cost_change_start_fall: number;
  dreamteam_count: number;
  element_type: number;
  ep_next: string;
  ep_this: string;
  event_points: number;
  first_name: string;
  form: string;
  id: number;
  in_dreamteam: boolean;
  news: string;
  news_added: string;
  now_cost: number;
  photo: string;
  points_per_game: string;
  second_name: string;
  selected_by_percent: string;
  special: boolean;
  squad_number: number | null;
  status: string;
  team: number;
  team_code: number;
  total_points: number;
  transfers_in: number;
  transfers_in_event: number;
  transfers_out: number;
  transfers_out_event: number;
  value_form: string;
  value_season: string;
  web_name: string;
  minutes: number;
  goals_scored: number;
  assists: number;
  clean_sheets: number;
  goals_conceded: number;
  own_goals: number;
  penalties_saved: number;
  penalties_missed: number;
  yellow_cards: number;
  red_cards: number;
  saves: number;
  bonus: number;
  bps: number;
  influence: string;
  creativity: string;
  threat: string;
  ict_index: string;
  starts: number;
  expected_goals: string;
  expected_assists: string;
  expected_goal_involvements: string;
  expected_goals_conceded: string;
  influence_rank: number;
  influence_rank_type: number;
  creativity_rank: number;
  creativity_rank_type: number;
  threat_rank: number;
  threat_rank_type: number;
  ict_index_rank: number;
  ict_index_rank_type: number;
  corners_and_indirect_freekicks_order: number | null;
  corners_and_indirect_freekicks_text: string;
  direct_freekicks_order: number | null;
  direct_freekicks_text: string;
  penalties_order: number | null;
  penalties_text: string;
}

export interface ElementStat {
  label: string;
  name: string;
}

export interface Position {
  id: number;
  plural_name: string;
  plural_name_short: string;
  singular_name: string;
  singular_name_short: string;
  squad_select: number;
  squad_min_play: number;
  squad_max_play: number;
  ui_shirt_specific: boolean;
  sub_positions_locked: number[];
  element_count: number;
}

// Manager/Entry data
export interface ManagerEntry {
  id: number;
  joined_time: string;
  started_event: number;
  favourite_team: number;
  player_first_name: string;
  player_last_name: string;
  player_region_id: number;
  player_region_name: string;
  player_region_iso_code_short: string;
  player_region_iso_code_long: string;
  summary_overall_points: number;
  summary_overall_rank: number;
  summary_event_points: number;
  summary_event_rank: number;
  current_event: number;
  leagues: {
    classic: League[];
    h2h: League[];
    cup: CupStatus;
    cup_matches: unknown[];
  };
  name: string;
  name_change_blocked: boolean;
  entered_events: number[];
  kit: string;
  last_deadline_bank: number;
  last_deadline_value: number;
  last_deadline_total_transfers: number;
  chips: Array<{
    name: string;  // "wildcard", "bboost", "3xc", "freehit"
    time: string;
    event: number;
  }>;
}

export interface League {
  id: number;
  name: string;
  short_name: string;
  created: string;
  closed: boolean;
  rank: number;
  max_entries: number;
  league_type: string;
  scoring: string;
  admin_entry: number;
  start_event: number;
  entry_can_leave: boolean;
  entry_can_admin: boolean;
  entry_can_invite: boolean;
  has_cup: boolean;
  cup_league: number;
  cup_qualified: boolean;
  entry_rank: number;
  entry_last_rank: number;
}

export interface CupStatus {
  matches: unknown[];
  status: {
    qualification_event: number;
    qualification_numbers: number;
    qualification_rank: number;
    qualification_state: string;
  };
  cup_league: number;
}

// Entry picks for a gameweek
export interface EntryPicks {
  active_chip: string | null;
  automatic_subs: AutomaticSub[];
  entry_history: EntryHistory;
  picks: Pick[];
}

export interface AutomaticSub {
  entry: number;
  element_in: number;
  element_out: number;
  event: number;
}

export interface EntryHistory {
  event: number;
  points: number;
  total_points: number;
  rank: number;
  rank_sort: number;
  overall_rank: number;
  bank: number;
  value: number;
  event_transfers: number;
  event_transfers_cost: number;
  points_on_bench: number;
}

export interface Pick {
  element: number;
  position: number;
  multiplier: number;
  is_captain: boolean;
  is_vice_captain: boolean;
}

// Entry transfers
export interface EntryTransfers {
  entry: number;
  event: number;
  time: string;
  element_in: number;
  element_in_cost: number;
  element_out: number;
  element_out_cost: number;
}

// Fixtures
export interface Fixture {
  code: number;
  event: number;
  finished: boolean;
  finished_provisional: boolean;
  id: number;
  kickoff_time: string;
  minutes: number;
  provisional_start_time: boolean;
  started: boolean;
  team_a: number;
  team_a_score: number;
  team_h: number;
  team_h_score: number;
  stats: FixtureStat[];
  team_h_difficulty: number;
  team_a_difficulty: number;
  pulse_id: number;
}

export interface FixtureStat {
  identifier: string;
  a: StatValue[];
  h: StatValue[];
}

export interface StatValue {
  value: number;
  element: number;
}

// Custom types for our app
export interface ProcessedPlayer extends Player {
  team_name: string;
  team_short_name: string;
  position_name: string;
  price_formatted: string;
}

export interface ProcessedTeamData {
  picks: Pick[];
  players: ProcessedPlayer[];
  captain: ProcessedPlayer;
  viceCaptain: ProcessedPlayer;
  formation: string;
  totalValue: number;
  bank: number;
  transfers: number;
  points: number;
  rank: number;
  // Manager & meta
  teamName: string;
  managerName: string;
  currentGameweek: number;
  favouriteTeamCode: number | null;
  favouriteTeamName: string | null;
  // Unix epoch (seconds) of the next upcoming deadline, or null if the season has none left
  nextDeadlineEpoch: number | null;
  // True when the current gameweek's deadline has passed but it isn't finished yet
  isGameweekLive: boolean;
  // "pre": GW1 hasn't happened yet. "active": season in progress. "off": every gameweek finished.
  seasonState: "pre" | "active" | "off";
}

export interface FPLError {
  message: string;
  status: number;
  endpoint: string;
  timestamp: number;
}

// API endpoint types
export type FPLEndpoint = 
  | 'bootstrap-static'
  | 'fixtures'
  | `entry/${number}`
  | `entry/${number}/event/${number}/picks`
  | `entry/${number}/transfers`
  | `entry/${number}/history`
  | `element-summary/${number}`
  | `event/${number}/live`
  | `leagues-classic/${number}/standings`
  | `leagues-h2h-matches/league/${number}`;