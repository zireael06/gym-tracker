import { useEffect, useRef, useState } from "react";
import type { CompletedExercise, CompletedWorkout, Id } from "../types/workout";

type WorkoutHistoryProps = {
  completedWorkouts: CompletedWorkout[];
  onDeleteWorkout: (workoutId: Id) => void;
};

type SortOrder = "newest" | "oldest";

function WorkoutHistory({
  completedWorkouts,
  onDeleteWorkout,
}: WorkoutHistoryProps) {
  const [selectedWorkout, setSelectedWorkout] =
    useState<CompletedWorkout | null>(null);
  const [workoutSearch, setWorkoutSearch] = useState("");
  const [sortOrder, setSortOrder] = useState<SortOrder>("newest");
  const [lastOpenedWorkoutId, setLastOpenedWorkoutId] = useState<Id | null>(
    null,
  );
  const returnFocusButtonRef = useRef<HTMLButtonElement>(null);

  const filteredWorkouts = completedWorkouts.filter((workout) => {
    return workout.name
      .toLowerCase()
      .includes(workoutSearch.toLowerCase().trim());
  });

  const sortedWorkouts = [...filteredWorkouts].sort(
    (firstWorkout, secondWorkout) => {
      const firstDate = new Date(firstWorkout.date).getTime();
      const secondDate = new Date(secondWorkout.date).getTime();

      if (sortOrder === "newest") {
        return secondDate - firstDate;
      }

      return firstDate - secondDate;
    },
  );

  const selectedWorkoutHeadingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (selectedWorkout) {
      selectedWorkoutHeadingRef.current?.focus();
    } else {
      returnFocusButtonRef.current?.focus();
    }
  }, [selectedWorkout]);

  function formatDuration(duration: number): string {
    const minutes = Math.floor(duration / 60);
    const seconds = duration % 60;

    const formattedMinutes = String(minutes).padStart(2, "0");
    const formattedSeconds = String(seconds).padStart(2, "0");

    return `${formattedMinutes}:${formattedSeconds}`;
  }

  function calculateExerciseVolume(exercise: CompletedExercise): number {
    return exercise.sets.reduce((total, set) => {
      return total + set.weight * set.reps;
    }, 0);
  }

  function calculateWorkoutVolume(workout: CompletedWorkout): number {
    return workout.exercises.reduce((total, exercise) => {
      return total + calculateExerciseVolume(exercise);
    }, 0);
  }

  return selectedWorkout ? (
    <div>
      <h3 ref={selectedWorkoutHeadingRef} tabIndex={-1}>
        {selectedWorkout.name}
      </h3>
      <p>Total volume: {calculateWorkoutVolume(selectedWorkout)}kg</p>

      {selectedWorkout.exercises.map((exercise) => (
        <div key={exercise.id}>
          <h4>{exercise.name}</h4>
          <p>Volume: {calculateExerciseVolume(exercise)}kg</p>

          {exercise.sets.map((set, index) => (
            <div key={set.id}>
              <p>
                Set {index + 1}: {set.weight}kg × {set.reps} reps
              </p>
            </div>
          ))}
        </div>
      ))}

      <button type="button" onClick={() => setSelectedWorkout(null)}>
        Back
      </button>
    </div>
  ) : (
    <div>
      <h3>Recent Workouts</h3>

      <label htmlFor="workout-search">Search workouts</label>

      <input
        type="text"
        id="workout-search"
        value={workoutSearch}
        placeholder="Search Workout"
        onChange={(event) => setWorkoutSearch(event.target.value)}
      />

      <button
        type="button"
        onClick={() => setWorkoutSearch("")}
        disabled={!workoutSearch}
      >
        Clear Search
      </button>

      <label className="workout-sort-label" htmlFor="workout-sort">
        Sort workouts
      </label>

      <select
        id="workout-sort"
        value={sortOrder}
        onChange={(event) => {
          const nextSortOrder = event.target.value;

          if (nextSortOrder === "newest" || nextSortOrder === "oldest") {
            setSortOrder(nextSortOrder);
          }
        }}
      >
        <option value="newest">Newest first</option>
        <option value="oldest">Oldest first</option>
      </select>

      <p>
        Showing {filteredWorkouts.length} of {completedWorkouts.length} workouts
      </p>

      {completedWorkouts.length === 0 ? (
        <p>No workouts completed yet.</p>
      ) : filteredWorkouts.length === 0 ? (
        <p>No matching workouts found.</p>
      ) : (
        sortedWorkouts.map((workout) => {
          const totalSets = workout.exercises.reduce((total, exercise) => {
            return total + exercise.sets.length;
          }, 0);

          const totalVolume = calculateWorkoutVolume(workout);

          return (
            <div key={workout.id}>
              <h4>{workout.name}</h4>

              <p>Duration: {formatDuration(workout.duration)}</p>

              <p>Exercises: {workout.exercises.length}</p>

              <p>Sets: {totalSets}</p>

              <p>Total volume: {totalVolume.toLocaleString()}kg</p>

              <p>{new Date(workout.date).toLocaleString()}</p>

              <button
                type="button"
                ref={
                  workout.id === lastOpenedWorkoutId
                    ? returnFocusButtonRef
                    : null
                }
                onClick={() => {
                  setLastOpenedWorkoutId(workout.id);
                  setSelectedWorkout(workout);
                }}
                aria-label={`View ${workout.name} workout`}
              >
                View Workout
              </button>

              <button
                className="delete-button"
                type="button"
                onClick={() => onDeleteWorkout(workout.id)}
                aria-label={`Delete ${workout.name} workout`}
              >
                Delete Workout
              </button>
            </div>
          );
        })
      )}
    </div>
  );
}

export default WorkoutHistory;
