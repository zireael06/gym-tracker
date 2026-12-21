import calculateProgressionTarget from "../utils/calculateProgressionTarget";
import findBestSet from "../utils/findBestSet";
import type { EditableWorkoutSet, Id, WorkoutSet } from "../types/workout";

type PreviousExercise = {
  sets: WorkoutSet[];
};

type ExerciseProps = {
  name: string;
  id: Id;
  onRemove: (exerciseId: Id) => void;
  sets: EditableWorkoutSet[];
  onAddSet: (exerciseId: Id) => void;
  onUpdateWeight: (exerciseId: Id, setId: Id, newWeight: number | "") => void;
  onUpdateReps: (exerciseId: Id, setId: Id, newReps: number | "") => void;
  onRemoveSet: (exerciseId: Id, setId: Id) => void;
  previousExercise?: PreviousExercise | null;
  validationMessageId?: string;
};

function Exercise({
  name,
  id,
  onRemove,
  sets,
  onAddSet,
  onUpdateWeight,
  onUpdateReps,
  onRemoveSet,
  previousExercise,
  validationMessageId,
}: ExerciseProps) {
  const bestSet = findBestSet(previousExercise?.sets ?? []);

  const progressionTarget = bestSet
    ? calculateProgressionTarget(bestSet)
    : null;

  return (
    <div className="exercise">
      <h4>{name}</h4>

      {previousExercise && (
        <div>
          <p>Previous:</p>

          {previousExercise.sets.map((set, index) => (
            <p key={set.id}>
              Set {index + 1}: {set.weight}kg × {set.reps} reps
            </p>
          ))}
        </div>
      )}

      {bestSet && progressionTarget && (
        <div>
          <p>
            Previous best: {bestSet.weight}kg × {bestSet.reps} reps
          </p>

          <p>
            Target: {progressionTarget.weight}kg × {progressionTarget.reps} reps
          </p>
        </div>
      )}

      <button
        className="delete-button"
        type="button"
        onClick={() => onRemove(id)}
        aria-label={`Remove ${name} exercise`}
      >
        Remove Exercise
      </button>

      {sets.map((set, index) => (
        <div className="set-row" key={set.id}>
          <span className="set-number">Set {index + 1}</span>

          <label className="set-field">
            <span>Weight (kg)</span>

            <input
              type="number"
              min={"0"}
              step={"0.5"}
              value={set.weight}
              aria-invalid={set.weight === "" || set.weight < 0}
              aria-describedby={
                set.weight === "" || set.weight < 0
                  ? validationMessageId
                  : undefined
              }
              onChange={(event) =>
                onUpdateWeight(
                  id,
                  set.id,
                  event.target.value === "" ? "" : Number(event.target.value),
                )
              }
            />
          </label>

          <label className="set-field">
            <span>Reps</span>

            <input
              type="number"
              min={"1"}
              step={"1"}
              value={set.reps}
              aria-invalid={
                set.reps === "" || set.reps < 1 || !Number.isInteger(set.reps)
              }
              aria-describedby={
                set.reps === "" || set.reps < 1 || !Number.isInteger(set.reps)
                  ? validationMessageId
                  : undefined
              }
              onChange={(event) =>
                onUpdateReps(
                  id,
                  set.id,
                  event.target.value === "" ? "" : Number(event.target.value),
                )
              }
            />
          </label>

          <button
            className="delete-button"
            type="button"
            onClick={() => onRemoveSet(id, set.id)}
            aria-label={`Remove set ${index + 1} from ${name}`}
          >
            Remove
          </button>
        </div>
      ))}

      <button type="button" onClick={() => onAddSet(id)}>
        Add Set
      </button>
    </div>
  );
}

export default Exercise;
