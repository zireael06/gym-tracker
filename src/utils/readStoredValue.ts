type Validator<T> = (
  value: unknown,
) => value is T;

function readStoredValue<T, F>(
  key: string,
  fallbackValue: F,
  isValid: Validator<T>,
): T | F;

function readStoredValue(
  key: string,
  fallbackValue: unknown,
): unknown;

function readStoredValue<T, F>(
  key: string,
  fallbackValue: F,
  isValid?: Validator<T>,
): unknown {
  const storedValue = localStorage.getItem(key);

  if (storedValue === null) {
    return fallbackValue;
  }

  try {
    const parsedValue: unknown = JSON.parse(storedValue);

    if (isValid === undefined) {
      return parsedValue;
    }

    return isValid(parsedValue)
      ? parsedValue
      : fallbackValue;
  } catch {
    return fallbackValue;
  }
}

export default readStoredValue;
