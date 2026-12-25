import { Injectable, computed, inject, signal } from '@angular/core';
import { FIRST_SHARE, JOBS, JobId, SHARES, Share } from './apprentice.data';
import { PrestigeService } from './prestige.service';

/** What a save holds about the apprentice. */
export interface ApprenticeData {
  jobs: JobId[];
  share: number;
  /** What the apprentice has done in this telling. */
  done: Partial<Record<JobId, number>>;
  met: boolean;
}

/**
 * Which jobs the apprentice has, and how much they may spend. ApprenticeWorker does the work, because
 * it knows the rest of the game. The jobs stay when the player rewrites the myth.
 */
@Injectable({ providedIn: 'root' })
export class ApprenticeService {
  private readonly prestige = inject(PrestigeService);

  /** How many jobs the apprentice can do at once: one for every open seal. */
  readonly places = computed(() => Math.min(JOBS.length, this.prestige.seals()));
  private readonly chosen = signal<JobId[]>([]);
  /** The jobs that the player picked, the oldest first. */
  readonly jobs = computed(() => {
    const places = this.places();
    return places === 0 ? [] : this.chosen().slice(-places);
  });
  readonly share = signal<Share>(FIRST_SHARE);
  readonly done = signal<Partial<Record<JobId, number>>>({});
  /** Whether the player has seen the apprentice's screen. */
  readonly met = signal(false);
  /** Whether the apprentice is there, and the player doesn't know yet. */
  readonly isNew = computed(() => this.places() > 0 && !this.met());
  /** Whether they could do another job. */
  readonly hasTime = computed(() => this.jobs().length < this.places());

  /** Gives the apprentice a job, or takes it away. With no place left it takes that of the oldest one. */
  toggle(id: JobId): void {
    if (this.places() === 0) return;
    const others = this.jobs().filter((job) => job !== id);
    this.chosen.set(this.jobs().includes(id) ? others : [...others, id].slice(-this.places()));
  }

  count(id: JobId, amount: number): void {
    this.done.update((done) => ({ ...done, [id]: (done[id] ?? 0) + amount }));
  }

  startTelling(): void {
    this.done.set({});
  }

  save(): ApprenticeData {
    return { jobs: this.chosen(), share: this.share(), done: this.done(), met: this.met() };
  }

  /** Reads a save. Older ones have nothing here. */
  load(saved: Partial<ApprenticeData> | null | undefined): void {
    const isJob = (id: unknown) => JOBS.some((job) => job.id === id);
    const jobs: unknown[] = Array.isArray(saved?.jobs) ? saved.jobs : [];
    this.chosen.set([...new Set(jobs.filter(isJob) as JobId[])]);
    this.share.set(SHARES.find((share) => share === saved?.share) ?? FIRST_SHARE);
    const done = Object.entries(saved?.done ?? {}).filter(
      ([id, count]) => isJob(id) && typeof count === 'number' && count > 0,
    );
    this.done.set(Object.fromEntries(done));
    this.met.set(saved?.met === true);
  }
}
