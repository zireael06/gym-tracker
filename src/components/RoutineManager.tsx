import { useState } from "react";
import type { Id, Routine } from "../types/workout";

type RoutineManagerProps = {
  routines: Routine[];
  selectedRoutine: Routine | null | undefined;
  onSelectRoutine: (routineId: Id) => void;
  onAddRoutine: (routineName: string) => void;
  onRenameRoutine: (routineName: string) => void;
  onAddExercise: (exerciseName: string) => void;
  onRemoveExercise: (exerciseId: Id) => void;
  onDeleteRoutine: (routineId: Id) => void;
};

function RoutineManager({
  routines,
  selectedRoutine,
  onSelectRoutine,
  onAddRoutine,
  onRenameRoutine,
  onAddExercise,
  onRemoveExercise,
  onDeleteRoutine,
}: RoutineManagerProps) {
  const [newRoutineName, setNewRoutineName] = useState("");
  const [editedRoutineName, setEditedRoutineName] = useState("");
  const [newRoutineExercise, setNewRoutineExercise] = useState("");

  function handleAddRoutine() {
    if (!newRoutineName.trim()) {
      return;
    }

    onAddRoutine(newRoutineName.trim());
    setNewRoutineName("");
  }

  function handleRenameRoutine() {
    if (!selectedRoutine || !editedRoutineName.trim()) {
      return;
    }

    onRenameRoutine(editedRoutineName.trim());
    setEditedRoutineName("");
  }

  function handleAddExercise() {
    if (!selectedRoutine || !newRoutineExercise.trim()) {
      return;
    }

    onAddExercise(newRoutineExercise.trim());
    setNewRoutineExercise("");
  }
  
  return (
    <>
        <form 
            className="form-row"
            onSubmit={(event) => {
                event.preventDefault();
                handleAddRoutine();
            }}
            >

            <label htmlFor="Name-routine">Routine name</label>

            <input
                type="text"
                id="Name-routine"
                value={newRoutineName}
                placeholder="Routine name"
                onChange={(event) =>
                    setNewRoutineName(event.target.value)
                }
            />
            
            <button
                type="submit"
                disabled={!newRoutineName.trim()}
            >
                Add Routine
            </button>
        </form>

        <div className="routine-list">
            <h3>Routines</h3>
            {routines.map((routine) => (
                <div className="routine-row" key={routine.id}>
                    <button
                        className={
                            routine.id === selectedRoutine?.id
                            ? "routine-button selected"
                            : "routine-button"
                        }
                        type="button"
                        onClick={() => onSelectRoutine(routine.id)}
                    >
                        {routine.name}
                    </button>

                    <button
                        className="delete-button"
                        type="button"
                        onClick={() => onDeleteRoutine(routine.id)}
                        aria-label={`Delete ${routine.name} routine`}
                    >
                        Delete
                    </button>
                </div>
            ))}
        </div>
        <p>
            Selected routine:{" "}
            {selectedRoutine ? selectedRoutine.name : "None"}
        </p>

        {selectedRoutine && (
            <div>
                <h3>Edit {selectedRoutine.name}</h3>

                <form 
                    className="form-row"
                    onSubmit={(event) => {
                        event.preventDefault();
                        handleRenameRoutine();
                    }}
                    >

                    <label htmlFor="rename-routine">New routine name</label>

                    <input
                        type="text"
                        id="rename-routine"
                        value={editedRoutineName}
                        placeholder="New routine name"
                        onChange={(event) =>
                        setEditedRoutineName(event.target.value)
                        }
                    />

                    <button
                        type="submit"
                        disabled={!editedRoutineName.trim()}
                    >
                        Rename Routine
                    </button>
                </form>


                <form 
                    className="form-row"
                    onSubmit={(event) => {
                        event.preventDefault();
                        handleAddExercise();
                    }}
                    >

                    <label htmlFor="routine-exercise-name">Exercise name</label>

                    <input
                        type="text"
                        id="routine-exercise-name"
                        value={newRoutineExercise}
                        placeholder="Exercise name"
                        onChange={(event) =>
                        setNewRoutineExercise(event.target.value)
                        }
                    />

                    <button
                        type="submit"
                        disabled={!newRoutineExercise.trim()}
                    >
                        Add Exercise
                    </button>
                </form>

                <h3>Exercises</h3>

                {selectedRoutine.exercises.length === 0 ? (
                    <p>No exercises added yet.</p>
                ) : (
                    selectedRoutine.exercises.map((exercise) => (
                        <div className="exercise-row" key={exercise.id}>
                            <span>{exercise.name}</span>

                            <button     
                                className="delete-button"
                                type="button"
                                onClick={() => onRemoveExercise(exercise.id)}
                                aria-label={`Remove ${exercise.name} from ${selectedRoutine.name}`}
                            >
                                Remove
                                </button>
                        </div>
                    ))
                )}
            </div>
        )}
    </>
  );

}

export default RoutineManager;