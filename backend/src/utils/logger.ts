export function logger(...args: any[]) {
  console.log(`[${new Date().toISOString()}]`, ...args);
}
