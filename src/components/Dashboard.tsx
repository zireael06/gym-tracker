import Workout from "./Workout";
import WorkoutHistory from "./WorkoutHistory";
import RoutineManager from "./RoutineManager";
import { useEffect, useState } from "react";
import readStoredValue from "../utils/readStoredValue";
import {
  isValidActiveWorkout,
  isValidRoutines,
  isValidCompletedWorkouts,
} from "../utils/storageValidators";
import type { CompletedWorkout, Id } from "../types/workout";

function Dashboard() {
  const [workoutStarted, setWorkoutStarted] = useState(false);
  const [workoutStartTime, setWorkoutStartTime] = useState<number | null>(null);

  const [selectedRoutineId, setSelectedRoutineId] = useState<Id | null>(null);

  const [savedWorkout, setSavedWorkout] = useState(() =>
    readStoredValue("activeWorkout", null, isValidActiveWorkout),
  );

  const [completedWorkouts, setCompletedWorkouts] = useState(() =>
    readStoredValue("completedWorkouts", [], isValidCompletedWorkouts),
  );

  const [routines, setRoutines] = useState(() => {
    return readStoredValue(
      "routines",
      [
        {
          id: 1,
          name: "Chest & Back",
          exercises: [
            {
              id: crypto.randomUUID(),
              name: "Incline Bench Press",
            },
            {
              id: crypto.randomUUID(),
              name: "Incline Dumbbell Row",
            },
            {
              id: crypto.randomUUID(),
              name: "Pec Deck",
            },
            {
              id: crypto.randomUUID(),
              name: "Lat Pulldown",
            },
          ],
        },
        {
          id: 2,
          name: "Legs",
          exercises: [
            {
              id: crypto.randomUUID(),
              name: "Barbell Back Squat",
            },
            {
              id: crypto.randomUUID(),
              name: "Seated Leg Curl",
            },
            {
              id: crypto.randomUUID(),
              name: "Seated Leg Extension",
            },
            {
              id: crypto.randomUUID(),
              name: "Romanian Deadlift",
            },
          ],
        },
        {
          id: 3,
          name: "Arms",
          exercises: [
            {
              id: crypto.randomUUID(),
              name: "EZ Bar Curls",
            },
            {
              id: crypto.randomUUID(),
              name: "Tricep Pulldowns",
            },
            {
              id: crypto.randomUUID(),
              name: "Preacher Curls",
            },
            {
              id: crypto.randomUUID(),
              name: "Overhead Tricep Extensions",
            },
          ],
        },
      ],
      isValidRoutines,
    );
  });

  const selectedRoutine = routines.find((routine) => {
    return routine.id === selectedRoutineId;
  });

  useEffect(() => {
    localStorage.setItem(
      "completedWorkouts",
      JSON.stringify(completedWorkouts),
    );
  }, [completedWorkouts]);

  useEffect(() => {
    localStorage.setItem("routines", JSON.stringify(routines));
  }, [routines]);

  function handleFinishWorkout(completedWorkout: CompletedWorkout) {
    setCompletedWorkouts((currentWorkouts) => [
      ...currentWorkouts,
      completedWorkout,
    ]);
    setSavedWorkout(null);
    setWorkoutStarted(false);
    setWorkoutStartTime(null);
  }

  function startWorkout() {
    if (
      savedWorkout ||
      !selectedRoutine ||
      selectedRoutine.exercises.length === 0
    ) {
      return;
    }
    setSavedWorkout(null);
    setWorkoutStartTime(Date.now());
    setWorkoutStarted(true);
  }

  function resumeWorkout() {
    if (!savedWorkout) {
      return;
    }
    setWorkoutStartTime(savedWorkout.startTime);
    setWorkoutStarted(true);
  }

  function discardWorkout() {
    const confirmed = window.confirm(
      "Discard this unfinished workout? Its sets will be lost.",
    );

    if (!confirmed) {
      return;
    }

    localStorage.removeItem("activeWorkout");
    setSavedWorkout(null);
  }

  function exitWorkout() {
    setSavedWorkout(
      readStoredValue("activeWorkout", null, isValidActiveWorkout),
    );
    setWorkoutStarted(false);
  }

  function removeCompletedWorkout(id: Id) {
    const confirmed = window.confirm("Delete this completed workout?");

    if (!confirmed) {
      return;
    }

    const updatedCompletedWorkouts = completedWorkouts.filter((workout) => {
      return workout.id !== id;
    });

    setCompletedWorkouts(updatedCompletedWorkouts);
  }

  function addNewRoutineName(routineName: string) {
    if (!routineName) {
      return;
    }

    setRoutines((currentRoutines) => [
      ...currentRoutines,
      {
        id: crypto.randomUUID(),
        name: routineName.trim(),
        exercises: [],
      },
    ]);
  }

  function renameRoutine(routineName: string) {
    if (!selectedRoutine || !routineName) {
      return;
    }

    const updatedRoutines = routines.map((routine) => {
      if (routine.id === selectedRoutine.id) {
        return {
          ...routine,
          name: routineName,
        };
      }

      return routine;
    });

    setRoutines(updatedRoutines);
  }

  function addExerciseToRoutine(exerciseName: string) {
    if (!selectedRoutine || !exerciseName) {
      return;
    }

    const updatedRoutines = routines.map((routine) => {
      if (routine.id === selectedRoutine.id) {
        return {
          ...routine,
          exercises: [
            ...routine.exercises,
            {
              id: crypto.randomUUID(),
              name: exerciseName,
            },
          ],
        };
      }

      return routine;
    });

    setRoutines(updatedRoutines);
  }

  function removeExerciseFromRoutine(exerciseId: Id) {
    if (!selectedRoutine) {
      return;
    }

    const updatedRoutines = routines.map((routine) => {
      if (routine.id === selectedRoutine.id) {
        return {
          ...routine,
          exercises: routine.exercises.filter((exercise) => {
            return exercise.id !== exerciseId;
          }),
        };
      }

      return routine;
    });

    setRoutines(updatedRoutines);
  }

  function deleteRoutine(id: Id) {
    const confirmed = window.confirm("Delete this routine?");
    if (!confirmed) {
      return;
    }
    const updatedRoutines = routines.filter((routine) => {
      return routine.id !== id;
    });

    setRoutines(updatedRoutines);

    if (id === selectedRoutineId) {
      setSelectedRoutineId(null);
    }
  }

  const workoutSource = savedWorkout ?? selectedRoutine;

  return workoutStarted && workoutStartTime !== null && workoutSource ? (
    <Workout
      name={workoutSource.name}
      completedWorkouts={completedWorkouts}
      routineExercises={workoutSource.exercises}
      onFinish={handleFinishWorkout}
      onExit={exitWorkout}
      startTime={workoutStartTime}
      savedWorkout={savedWorkout}
    />
  ) : (
    <div className="dashboard">
      <h2>Dashboard</h2>

      {savedWorkout && (
        <div>
          <p>Unfinished workout: {savedWorkout.name}</p>
          <button type="button" onClick={resumeWorkout}>
            Resume Workout
          </button>
          <button
            type="button"
            className="delete-button"
            onClick={discardWorkout}
          >
            Discard Workout
          </button>
        </div>
      )}

      <RoutineManager
        routines={routines}
        selectedRoutine={selectedRoutine}
        onSelectRoutine={setSelectedRoutineId}
        onAddRoutine={addNewRoutineName}
        onRenameRoutine={renameRoutine}
        onAddExercise={addExerciseToRoutine}
        onRemoveExercise={removeExerciseFromRoutine}
        onDeleteRoutine={deleteRoutine}
      />

      <button
        type="button"
        onClick={startWorkout}
        disabled={
          savedWorkout !== null ||
          !selectedRoutine ||
          selectedRoutine.exercises.length === 0
        }
      >
        Start Workout
      </button>

      {selectedRoutine && selectedRoutine.exercises.length === 0 && (
        <p>Add an exercise to this routine before starting.</p>
      )}

      <WorkoutHistory
        completedWorkouts={completedWorkouts}
        onDeleteWorkout={removeCompletedWorkout}
      />
    </div>
  );
}

export default Dashboard;
