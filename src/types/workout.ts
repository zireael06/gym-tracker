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

export type CompletedExercise = {
  id: Id;
  name: string;
  sets: WorkoutSet[];
};

export type CompletedWorkout = {
  id: Id;
  name: string;
  date: string;
  duration: number;
  exercises: CompletedExercise[];
};

export type RoutineExercise = {
  id: Id;
  name: string;
};

export type Routine = {
  id: Id;
  name: string;
  exercises: RoutineExercise[];
};
