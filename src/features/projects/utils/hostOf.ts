/** "https://dltyping.vercel.app/en" -> "dltyping.vercel.app" */
export const hostOf = (url: string) => new URL(url).host;
