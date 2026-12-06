export type Id = string | number;

export type SetPerformance = {
  weight: number;
  reps: number;
};

export type WorkoutSet = SetPerformance & {
  id: Id;
};
