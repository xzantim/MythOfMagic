/** The version of the game. Raise it here for a release, and say what's new in releases.data.ts. */
export const VERSION = '0.104.0';

/**
 * Which build this is, such as 'a1b2c3d'. GitHub fills it in when it builds the game (deploy.yml),
 * because several builds can go live under one version. On your own computer it's empty.
 */
declare const BUILD_ID: string | undefined;
export const BUILD = typeof BUILD_ID === 'undefined' ? '' : BUILD_ID;
