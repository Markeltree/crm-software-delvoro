/** Joins class names, skipping falsy values. Small enough to not need a dependency. */
export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}
