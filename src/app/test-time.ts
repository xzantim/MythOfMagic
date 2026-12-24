/**
 * When the tests that have a clock of their own begin: at eight in the morning, wherever they run. A
 * new day makes tasks faster (see VisitService), so a test that happened to run just before midnight
 * would measure something else.
 */
export const MORNING = new Date(2027, 2, 10, 8);
