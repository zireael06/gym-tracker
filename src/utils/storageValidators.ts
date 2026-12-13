import type {
  CompletedExercise,
  CompletedWorkout,
  Id,
  Routine,
  RoutineExercise,
  WorkoutSet,
  ActiveWorkout,
  EditableExercise,
  EditableWorkoutSet,
} from "../types/workout";

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function isValidEditableWorkoutSet(
  value: unknown,
): value is EditableWorkoutSet {
  return (
    isRecord(value) &&
    isValidId(value.id) &&
    (value.weight === "" ||
      (typeof value.weight === "number" && Number.isFinite(value.weight))) &&
    (value.reps === "" ||
      (typeof value.reps === "number" && Number.isFinite(value.reps)))
  );
}

function isValidEditableExercise(
  value: unknown,
): value is EditableExercise {
  return (
    isRecord(value) &&
    isValidId(value.id) &&
    typeof value.name === "string" &&
    Array.isArray(value.sets) &&
    value.sets.every(isValidEditableWorkoutSet)
  );
}

function isValidActiveWorkout(value: unknown): value is ActiveWorkout {
  return (
    isRecord(value) &&
    typeof value.name === "string" &&
    typeof value.startTime === "number" &&
    Array.isArray(value.exercises) &&
    value.exercises.every(isValidEditableExercise)
  );
}

function isValidId(value: unknown): value is Id {
  return typeof value === "string" || typeof value === "number";
}

function isValidRoutineExercise(value: unknown): value is RoutineExercise {
  return (
    isRecord(value) && isValidId(value.id) && typeof value.name === "string"
  );
}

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

function isValidCompletedSet(value: unknown): value is WorkoutSet {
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

function isValidCompletedExercise(value: unknown): value is CompletedExercise {
  return (
    isRecord(value) &&
    isValidId(value.id) &&
    typeof value.name === "string" &&
    Array.isArray(value.sets) &&
    value.sets.every(isValidCompletedSet)
  );
}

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
