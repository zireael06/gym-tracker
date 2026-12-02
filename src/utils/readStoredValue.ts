function readStoredValue<T>(
  key: string,
  fallbackValue: T,
  isValid: (value: unknown) => boolean = () => true,
): T {
  const storedValue = localStorage.getItem(key);

  if (storedValue === null) {
    return fallbackValue;
  }

  try {
    const parsedValue: unknown = JSON.parse(storedValue);

    return isValid(parsedValue) ? (parsedValue as T) : fallbackValue;
  } catch {
    return fallbackValue;
  }
}

export default readStoredValue;
