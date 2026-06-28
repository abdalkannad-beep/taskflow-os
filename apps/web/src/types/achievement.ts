export interface Achievement {
  id: string;
  titleKey: string;
  descriptionKey: string;
  icon: string;
  unlocked: boolean;
  progress: number;
  goal: number;
}
