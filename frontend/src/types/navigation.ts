export type GameMode = 'solo' | 'multiplayer';

export type Page = 'home' | 'game';

export interface HomePageProps {
  onStartSoloGame: () => void;
  onStartMultiplayerGame: () => void;
}

export interface GamePageProps {
  gameMode: GameMode;
  onBackToHome: () => void;
}
