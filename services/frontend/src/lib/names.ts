/** Citește câte un nume pe rând; rândurile goale și numele repetate sunt ignorate. */
export function parseNames(text: string): string[] {
  const names = new Map<string, string>()
  for (const line of text.split(/\r?\n/)) {
    const name = line.trim()
    const key = name.toLocaleLowerCase('ro')
    if (name && !names.has(key)) names.set(key, name)
  }
  return [...names.values()]
}
