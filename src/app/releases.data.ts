import { VERSION } from './version';

/** One version of the game, and what a player will notice about it. */
export interface Release {
  version: string;
  /** The day it went live, as year-month-day. */
  date: string;
  /** What it's about, in a sentence or two. */
  about: string;
  /**
   * The changes, most important first. Everybody can read these from the first minute, so they
   * mustn't give the story away.
   */
  changes: string[];
}

/** Every version with a number, newest first. The first one here has to be the VERSION itself. */
export const RELEASES: Release[] = [
  {
    version: VERSION,
    date: '2026-12-25',
    about:
      'This is the first version with a number. The whole story is in it, and testers are playing it before the real release. These are the biggest changes from the days before it.',
    changes: [
      'Crafting is a skill now. It levels up as you make things, and at a higher level you make better items more often.',
      'The story has five new short scenes between its chapters.',
      'There’s a lot more to do after the Waking. The Story tab shows you where to start once you get there.',
      'Each chapter has a painting, the people who give you quests have faces, and there’s new music.',
      'The tutorial is shorter and takes about 15 minutes. Some of it has moved to tips that appear when you first need them.',
      'The task queue works properly: tasks start when it’s their turn, and you can choose how many times each one runs.',
      'Settings has a list of what’s new, and the credits.',
    ],
  },
];
