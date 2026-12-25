import { RESOURCE_NAMES, TASKS } from './game.data';
import { GameService, QueuedTask, isEndless } from './game.service';
import { QueueLoops } from './view-state';

/** How many times to do a task in the queue, for the buttons and the list. */
export const LOOP_CHOICES: { id: QueueLoops; name: string }[] = [
  { id: '10', name: '×10' },
  { id: '100', name: '×100' },
  { id: '1000', name: '×1,000' },
  { id: 'full', name: 'until full' },
];

/** Turns a choice into what the game service wants to know. */
export function readChoice(choice: QueueLoops): { loops: number | null; untilFull: boolean } {
  return choice === 'full'
    ? { loops: null, untilFull: true }
    : { loops: Number(choice), untilFull: false };
}

/** Everything that the page shows about a task in the queue. */
export function readEntry(game: GameService, entry: QueuedTask) {
  const task = TASKS.find(({ id }) => id === entry.taskId)!;
  const id = entry.untilFull ? 'full' : String(entry.loops);
  const choice = LOOP_CHOICES.find((each) => each.id === id);
  const short = game.shortOf(task);
  const problems = {
    level: `needs level ${task.level}`,
    materials: `waiting for ${short ? RESOURCE_NAMES[short].toLowerCase() : 'materials'}`,
    full: 'waiting for room in the store',
  };
  const problem = game.queueProblem(entry);
  return {
    task,
    loops: entry.loops,
    isEndless: isEndless(entry),
    choice: choice?.id ?? null,
    amount: choice?.name ?? `×${entry.loops}`,
    problem: problem && problems[problem],
  };
}
