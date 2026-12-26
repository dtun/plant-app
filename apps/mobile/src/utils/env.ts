export function isProduction(): boolean {
  return process.env.NODE_ENV === "production";
}

export function isDev(): boolean {
  return !isProduction();
}
