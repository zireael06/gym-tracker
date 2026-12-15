import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import Dashboard from "../components/Dashboard";
import type { ActiveWorkout } from "../types/workout";

const sampleRoutines = [
  {
    id: "routine-1",
    name: "Push Day",
    exercises: [
      {
        id: "exercise-1",
        name: "Bench Press",
      },
    ],
  },
];

const savedActiveWorkout: ActiveWorkout = {
  name: "Push Day",
  startTime: 10,
  exercises: [
    {
      id: "exercise-2",
      name: "Bench Press",
      sets: [
        {
          id: "set-1",
          weight: 100,
          reps: 10,
        },
      ],
    },
  ],
};

beforeEach(() => {
  localStorage.clear();

  localStorage.setItem("routines", JSON.stringify(sampleRoutines));
});

afterEach(() => {
  vi.restoreAllMocks();
});

test("enables starting a workout after selecting a routine", async () => {
  const user = userEvent.setup();

  render(<Dashboard />);

  const startButton = screen.getByRole("button", {
    name: "Start Workout",
  });

  expect(startButton).toBeDisabled();

  await user.click(screen.getByRole("button", { name: "Push Day" }));

  expect(startButton).toBeEnabled();
});

test("starts the selected workout", async () => {
  const user = userEvent.setup();

  render(<Dashboard />);

  await user.click(screen.getByRole("button", { name: "Push Day" }));

  await user.click(screen.getByRole("button", { name: "Start Workout" }));

  expect(
    screen.getByRole("heading", {
      name: "Current Workout",
    }),
  ).toBeInTheDocument();

  expect(
    screen.getByRole("heading", {
      name: "Push Day",
    }),
  ).toBeInTheDocument();

  expect(
    screen.queryByRole("heading", {
      name: "Dashboard",
    }),
  ).not.toBeInTheDocument();
});

test("falls back to default routines when stored data is invalid", () => {
  localStorage.setItem("routines", "not valid JSON");

  render(<Dashboard />);

  expect(
    screen.getByRole("button", {
      name: "Legs",
    }),
  ).toBeInTheDocument();
});

test("falls back to default routines when stored routines are not an array", () => {
  localStorage.setItem("routines", JSON.stringify("hello"));

  render(<Dashboard />);

  expect(
    screen.getByRole("button", {
      name: "Legs",
    }),
  ).toBeInTheDocument();
});

test("ignores a stored active workout with the wrong data shape", () => {
  localStorage.setItem("activeWorkout", JSON.stringify("hello"));

  render(<Dashboard />);

  expect(screen.queryByText(/unfinished workout:/i)).not.toBeInTheDocument();
});

test("falls back when a stored routines array contains invalid items", () => {
  localStorage.setItem("routines", JSON.stringify(["hello"]));

  render(<Dashboard />);

  expect(
    screen.getByRole("button", {
      name: "Legs",
    }),
  ).toBeInTheDocument();
});

const routinesWithInvalidExercise = [
  {
    id: "routine-1",
    name: "Push Day",
    exercises: ["Bench Press"],
  },
];

test("falls back when a routine contains invalid exercises", () => {
  localStorage.setItem("routines", JSON.stringify(routinesWithInvalidExercise));

  render(<Dashboard />);

  expect(
    screen.getByRole("button", {
      name: "Legs",
    }),
  ).toBeInTheDocument();
});

const completedWorkoutsWithInvalidSet = [
  {
    id: "workout-1",
    name: "Push Day",
    date: "2026-11-27T10:00:00.000Z",
    duration: 600,
    exercises: [
      {
        id: "exercise-1",
        name: "Bench Press",
        sets: [
          {
            id: "set-1",
            weight: 80,
            reps: "",
          },
        ],
      },
    ],
  },
];

test("falls back when a completed workout contains an invalid set", () => {
  localStorage.setItem(
    "completedWorkouts",
    JSON.stringify(completedWorkoutsWithInvalidSet),
  );

  render(<Dashboard />);

  expect(screen.getByText("No workouts completed yet.")).toBeInTheDocument();
});

test("loads valid completed workouts from storage", () => {
  const validCompletedWorkouts = [
    {
      id: "workout-1",
      name: "Push Day",
      date: "2026-11-27T10:00:00.000Z",
      duration: 600,
      exercises: [
        {
          id: "exercise-1",
          name: "Bench Press",
          sets: [
            {
              id: "set-1",
              weight: 80,
              reps: 10,
            },
          ],
        },
      ],
    },
  ];

  localStorage.setItem(
    "completedWorkouts",
    JSON.stringify(validCompletedWorkouts),
  );

  render(<Dashboard />);

  expect(
    screen.getByRole("heading", {
      name: "Push Day",
    }),
  ).toBeInTheDocument();
});

test("loads a valid unfinished workout from storage", () => {
  localStorage.setItem("activeWorkout", JSON.stringify(savedActiveWorkout));
  render(<Dashboard />);

  const resumeButton = screen.getByRole("button", { name: "Resume Workout" });
  expect(resumeButton).toBeEnabled();

  const discardButton = screen.getByRole("button", { name: "Discard Workout" });
  expect(discardButton).toBeEnabled();

  const unfinishedWorkout = screen.getByText(/unfinished workout:/i);
  expect(unfinishedWorkout).toHaveTextContent("Push Day");
});

test("resumes a saved workout with its exercises and sets", async () => {
  const user = userEvent.setup();

  localStorage.setItem("activeWorkout", JSON.stringify(savedActiveWorkout));

  render(<Dashboard />);

  await user.click(screen.getByRole("button", { name: "Resume Workout" }));

  expect(screen.getByText("Bench Press")).toBeInTheDocument();

  expect(screen.getByRole("spinbutton", { name: "Weight (kg)" })).toHaveValue(
    100,
  );

  expect(screen.getByRole("spinbutton", { name: "Reps" })).toHaveValue(10);
});

test("discards a saved workout when the user confirms", async () => {
  const user = userEvent.setup();

  localStorage.setItem("activeWorkout", JSON.stringify(savedActiveWorkout));

  const confirmSpy = vi.spyOn(window, "confirm").mockReturnValue(true);

  render(<Dashboard />);

  await user.click(screen.getByRole("button", { name: "Discard Workout" }));
  expect(confirmSpy).toHaveBeenCalledTimes(1);

  expect(localStorage.getItem("activeWorkout")).toBeNull();

  expect(screen.queryByText(/unfinished workout:/i)).not.toBeInTheDocument();
});

test("keeps a saved workout when the user cancels discard", async () => {
  const user = userEvent.setup();

  localStorage.setItem("activeWorkout", JSON.stringify(savedActiveWorkout));

  const confirmSpy = vi.spyOn(window, "confirm").mockReturnValue(false);

  render(<Dashboard />);

  await user.click(screen.getByRole("button", { name: "Discard Workout" }));
  expect(confirmSpy).toHaveBeenCalledTimes(1);

  expect(localStorage.getItem("activeWorkout")).toBe(
    JSON.stringify(savedActiveWorkout),
  );

  expect(screen.getByText(/unfinished workout:/i)).toHaveTextContent(
    "Push Day",
  );
});
