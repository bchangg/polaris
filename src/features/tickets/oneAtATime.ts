/** Makes a runner that starts each task only once the one before it has finished. */
export function oneAtATime() {
  let last: Promise<unknown> = Promise.resolve();

  return function run<T>(task: () => Promise<T>): Promise<T> {
    const result = last.then(task);
    // A task that fails must not hold up the ones behind it.
    last = result.catch(() => {});
    return result;
  };
}
