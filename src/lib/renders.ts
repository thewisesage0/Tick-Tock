// Every render is imported through Vite, so the files get hashed names and can be cached for good.
const files = import.meta.glob<string>("../assets/watch/*.webp", {
  eager: true,
  import: "default",
  query: "?url",
});

const byName = new Map(
  Object.entries(files).map(([path, url]) => [path.split("/").pop()!.replace(".webp", ""), url]),
);

export function render(name: string): string {
  const url = byName.get(name);
  if (!url) throw new Error(`Missing render: ${name}`);
  return url;
}

/** `srcSet` for renders that were exported at full and half width. */
export const renderSet = (name: string, width: number) =>
  `${render(`${name}-s`)} ${Math.round(width / 2)}w, ${render(name)} ${width}w`;
