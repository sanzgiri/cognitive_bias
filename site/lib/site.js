export const SITE_NAME = 'Cognitive Bias Encyclopedia';
export const SITE_DESCRIPTION =
  'A searchable encyclopedia of cognitive biases, heuristics, and recurring errors in judgment.';
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://cognitivebias.netlify.app';
export const CREATOR_NAME = 'Ashutosh Sanzgiri';
export const CREATOR_URL = 'https://github.com/sanzgiri';

export function absoluteUrl(pathname = '/') {
  return new URL(pathname, SITE_URL).toString();
}
