export type GameCategory =
  | 'All'
  | 'Party & Trivia'
  | 'Racing & Speed'
  | 'Party & Racing'
  | 'Party & Reflex'
  | 'Geo & Trivia'
  | 'Simulation & Custom'
  | 'Tech & Quiz'
  | 'Favorites';

export interface Game {
  id: string;
  title: string;
  url: string;
  /** Where players' phones should go, when it differs from `url` (e.g. `url` is a TV host screen). */
  playerUrl?: string;
  category: string;
  genreTag?: string;
  description: string;
  shortTagline: string;
  tags: string[];
  accentGradient: string;
  cardGradient: string;
  accentBorder: string;
  accentBorderHover: string;
  accentBg: string;
  accentText: string;
  accentLine: string;
  buttonBg: string;
  glowClass: string;
  iconName: string;
  badge?: string;
  rating: number;
  ratingCount?: number;
  upvotes?: number;
  downvotes?: number;
  userVote?: 'up' | 'down' | null;
  userRating?: number | null;
  playersCount?: string;
  controlsSummary: string;
  tips?: string[];
  isCustom?: boolean;
  isFavorite?: boolean;
  notes?: string;
  highScore?: string;
}

export type ViewLayout = 'grid' | 'compact' | 'theater';
export type SortOption = 'default' | 'name-asc' | 'name-desc' | 'rating-desc' | 'upvotes-desc' | 'category';

export interface PartyVoteRecord {
  voterId: string;
  voterName: string;
  gameId: string;
  timestamp: number;
}

export interface PartySession {
  roomId: string;
  roomCode: string;
  hostName: string;
  status: 'voting' | 'concluded' | 'launched';
  timerSeconds: number;
  timerTotal: number;
  votes: Record<string, number>; // gameId -> count
  voters: PartyVoteRecord[];
  winnerGameId?: string | null;
  selectedCandidates?: string[]; // candidate game IDs
  winnerJoinUrl?: string | null; // join URL relayed back from the winning game after handoff
  createdAt: number;
}

export interface GamePoolHubRoomReadyMessage {
  type: 'GAMEPOOLHUB_ROOM_CREATED';
  roomCode: string;
  joinUrl: string;
}
