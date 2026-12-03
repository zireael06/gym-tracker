type Id = string | number;

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

type ActiveWorkout = {
  name: string;
  startTime: number;
  exercises: unknown[];
};

function isValidActiveWorkout(value: unknown): value is ActiveWorkout {
  return (
    isRecord(value) &&
    typeof value.name === "string" &&
    typeof value.startTime === "number" &&
    Array.isArray(value.exercises)
  );
}

function isValidId(value: unknown): value is Id {
  return typeof value === "string" || typeof value === "number";
}

type RoutineExercise = {
  id: Id;
  name: string;
};

function isValidRoutineExercise(value: unknown): value is RoutineExercise {
  return (
    isRecord(value) && isValidId(value.id) && typeof value.name === "string"
  );
}

type Routine = {
  id: Id;
  name: string;
  exercises: RoutineExercise[];
};

function isValidRoutine(value: unknown): value is Routine {
  return (
    isRecord(value) &&
    isValidId(value.id) &&
    typeof value.name === "string" &&
    Array.isArray(value.exercises) &&
    value.exercises.every(isValidRoutineExercise)
  );
}

function isValidRoutines(value: unknown): value is Routine[] {
  return Array.isArray(value) && value.every(isValidRoutine);
}

type CompletedSet = {
  id: Id;
  weight: number;
  reps: number;
};

function isValidCompletedSet(value: unknown): value is CompletedSet {
  return (
    isRecord(value) &&
    isValidId(value.id) &&
    typeof value.weight === "number" &&
    Number.isFinite(value.weight) &&
    value.weight >= 0 &&
    typeof value.reps === "number" &&
    Number.isInteger(value.reps) &&
    value.reps >= 1
  );
}

type CompletedExercise = {
  id: Id;
  name: string;
  sets: CompletedSet[];
};

function isValidCompletedExercise(value: unknown): value is CompletedExercise {
  return (
    isRecord(value) &&
    isValidId(value.id) &&
    typeof value.name === "string" &&
    Array.isArray(value.sets) &&
    value.sets.every(isValidCompletedSet)
  );
}

type CompletedWorkout = {
  id: Id;
  name: string;
  date: string;
  duration: number;
  exercises: CompletedExercise[];
};

function isValidCompletedWorkout(value: unknown): value is CompletedWorkout {
  return (
    isRecord(value) &&
    isValidId(value.id) &&
    typeof value.name === "string" &&
    typeof value.date === "string" &&
    typeof value.duration === "number" &&
    Number.isFinite(value.duration) &&
    value.duration >= 0 &&
    Array.isArray(value.exercises) &&
    value.exercises.every(isValidCompletedExercise)
  );
}

function isValidCompletedWorkouts(value: unknown): value is CompletedWorkout[] {
  return Array.isArray(value) && value.every(isValidCompletedWorkout);
}

export { isValidActiveWorkout, isValidRoutines, isValidCompletedWorkouts };
