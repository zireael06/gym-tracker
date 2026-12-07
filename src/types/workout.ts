export type Id = string | number;

export type SetPerformance = {
  weight: number;
  reps: number;
};

export type WorkoutSet = SetPerformance & {
  id: Id;
};

export type EditableWorkoutSet = {
  id: Id;
  weight: number | "";
  reps: number | "";
};
