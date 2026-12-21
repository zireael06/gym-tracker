import Exercise from "./Exercise";
import { useEffect, useState } from "react";
import type {
  ActiveWorkout,
  CompletedWorkout,
  Id,
  RoutineExercise,
} from "../types/workout";

const invalidSetMessageId = "workout-set-error";

type WorkoutProps = {
  name: string;
  routineExercises: RoutineExercise[];
  completedWorkouts: CompletedWorkout[];
  onFinish: (completedWorkout: CompletedWorkout) => void;
  startTime: number;
  savedWorkout: ActiveWorkout | null;
  onExit: () => void;
};

function Workout({
  name,
  routineExercises,
  completedWorkouts,
  onFinish,
  startTime,
  savedWorkout,
  onExit,
}: WorkoutProps) {
  const [newExerciseName, setNewExerciseName] = useState("");
  const [elapsedTime, setElapsedTime] = useState(0);

  const previousWorkout = [...completedWorkouts].reverse().find((workout) => {
    return workout.name === name;
  });

  useEffect(() => {
    const interval = setInterval(() => {
      const seconds = Math.floor((Date.now() - startTime) / 1000);

      setElapsedTime(seconds);
    }, 1000);

    return () => {
      clearInterval(interval);
    };
  }, [startTime]);

  const [exercises, setExercises] = useState(() =>
    savedWorkout
      ? savedWorkout.exercises
      : routineExercises.map((exercise) => {
          return {
            id: crypto.randomUUID(),
            name: exercise.name,
            sets: [],
          };
        }),
  );

  useEffect(() => {
    const activeWorkout = {
      name,
      startTime,
      exercises,
    };
    localStorage.setItem("activeWorkout", JSON.stringify(activeWorkout));
  }, [name, startTime, exercises]);

  function addExercise() {
    if (!newExerciseName.trim()) {
      return;
    }

    setExercises((currentExercises) => [
      ...currentExercises,
      {
        id: crypto.randomUUID(),
        name: newExerciseName.trim(),
        sets: [],
      },
    ]);

    setNewExerciseName("");
  }

  function removeExercise(id: Id) {
    const updatedExercises = exercises.filter((exercise) => {
      return exercise.id !== id;
    });

    setExercises(updatedExercises);
  }

  function addSetToExercise(exerciseId: Id) {
    const updatedExercises = exercises.map((exercise) => {
      return exercise.id === exerciseId
        ? {
            ...exercise,
            sets: [
              ...exercise.sets,
              {
                id: crypto.randomUUID(),
                weight: 0,
                reps: 0,
              },
            ],
          }
        : exercise;
    });

    setExercises(updatedExercises);
  }

  function updateSetWeight(exerciseId: Id, setId: Id, newWeight: number | "") {
    const updatedExercises = exercises.map((exercise) => {
      return exercise.id === exerciseId
        ? {
            ...exercise,
            sets: exercise.sets.map((set) => {
              return set.id === setId
                ? {
                    ...set,
                    weight: newWeight,
                  }
                : set;
            }),
          }
        : exercise;
    });

    setExercises(updatedExercises);
  }

  function updateSetReps(exerciseId: Id, setId: Id, newReps: number | "") {
    const updatedExercises = exercises.map((exercise) => {
      return exercise.id === exerciseId
        ? {
            ...exercise,
            sets: exercise.sets.map((set) => {
              return set.id === setId
                ? {
                    ...set,
                    reps: newReps,
                  }
                : set;
            }),
          }
        : exercise;
    });

    setExercises(updatedExercises);
  }

  function removeSetFromExercise(exerciseId: Id, setId: Id) {
    const updatedExercises = exercises.map((exercise) => {
      return exercise.id === exerciseId
        ? {
            ...exercise,
            sets: exercise.sets.filter((set) => {
              return set.id !== setId;
            }),
          }
        : exercise;
    });

    setExercises(updatedExercises);
  }

  const hasSets = exercises.some((exercise) => {
    return exercise.sets.length > 0;
  });

  const hasInvalidSets = exercises.some((exercise) =>
    exercise.sets.some((set) => {
      return (
        set.weight === "" ||
        set.weight < 0 ||
        set.reps === "" ||
        set.reps < 1 ||
        !Number.isInteger(set.reps)
      );
    }),
  );

  function finishWorkout() {
    if (hasInvalidSets || !hasSets) {
      return;
    }
    const completedWorkout: CompletedWorkout = {
      id: crypto.randomUUID(),
      name,
      date: new Date().toISOString(),
      duration: elapsedTime,
      exercises: exercises.map((exercise) => {
        return {
          ...exercise,
          sets: exercise.sets.map((set) => {
            return {
              ...set,
              weight: Number(set.weight),
              reps: Number(set.reps),
            };
          }),
        };
      }),
    };

    localStorage.removeItem("activeWorkout");
    onFinish(completedWorkout);
  }

  const minutes = Math.floor(elapsedTime / 60);
  const seconds = elapsedTime % 60;

  const formattedMinutes = String(minutes).padStart(2, "0");
  const formattedSeconds = String(seconds).padStart(2, "0");

  return (
    <div className="workout">
      <h2>Current Workout</h2>
      <h3>{name}</h3>

      <p>
        Workout: {formattedMinutes}:{formattedSeconds}
      </p>

      {exercises.map((exercise) => {
        const previousExercise = previousWorkout?.exercises.find(
          (previousExercise) => {
            return previousExercise.name === exercise.name;
          },
        );

        return (
          <Exercise
            key={exercise.id}
            name={exercise.name}
            id={exercise.id}
            onRemove={removeExercise}
            sets={exercise.sets}
            onAddSet={addSetToExercise}
            onUpdateWeight={updateSetWeight}
            onUpdateReps={updateSetReps}
            onRemoveSet={removeSetFromExercise}
            previousExercise={previousExercise}
            validationMessageId={invalidSetMessageId}
          />
        );
      })}

      <form
        className="form-row"
        onSubmit={(event) => {
          event.preventDefault();
          addExercise();
        }}
      >
        <label htmlFor="workout-exercise-name">Exercise name</label>

        <input
          type="text"
          id="workout-exercise-name"
          value={newExerciseName}
          placeholder="Exercise name"
          onChange={(event) => setNewExerciseName(event.target.value)}
        />

        <button type="submit" disabled={!newExerciseName.trim()}>
          Add Exercise
        </button>
      </form>

      <button
        type="button"
        onClick={finishWorkout}
        disabled={hasInvalidSets || !hasSets}
      >
        Finish Workout
      </button>

      {hasInvalidSets && (
        <p id={invalidSetMessageId} role="alert">
          Enter a weight of 0 or more and whole-number reps of at least 1 for
          every set.
        </p>
      )}

      {!hasSets && <p>Add at least one set before finishing.</p>}

      <button type="button" onClick={onExit}>
        Save & Exit Workout
      </button>
    </div>
  );
}

export default Workout;
