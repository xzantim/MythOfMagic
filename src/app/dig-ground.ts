import { Component, ElementRef, computed, inject, input, signal, viewChild } from '@angular/core';
import { RUINS } from './archaeology.data';
import {
  DIG_SIZE,
  Dig,
  FIND_KINDS,
  FindKind,
  Tool,
  canStrike,
  findAt,
  glimmerAt,
  hintAt,
  isWhole,
  turnsOf,
  wholeFinds,
} from './dig';
import { FeedbackService } from './feedback.service';
import { FindPicture } from './find-picture';
import { GameService } from './game.service';
import { SoundService } from './sound.service';
import { ToolIcon } from './tool-icon';

/** One tile of the ground, with everything that the template needs to draw it. */
interface Tile {
  index: number;
  open: boolean;
  slab: boolean;
  hint: number;
  /** What is in it. The template only gets it once the tile is open, even when the dig is over. */
  find: {
    kind: FindKind;
    artefact: string | null;
    /** Null for an artefact in an old save, which has another shape: each tile shows all of it. */
    part: number | null;
    turns: number;
    chipped: boolean;
  } | null;
  /** Whether the player can see into it although it is still covered, and if something is there. */
  known: 'find' | 'empty' | null;
  whole: boolean;
  /** The gold line around a whole find, as a box-shadow on the outer sides of its tiles. */
  sides: string | null;
  /** Whether the ground above it, or on its left, is still there and throws a shadow on it. */
  below: boolean;
  beside: boolean;
  canStrike: boolean;
  label: string;
}

/** The last use of a tool, for as long as its movement takes. */
interface Hit {
  key: number;
  tool: Tool;
  tile: number;
  /** The tiles that it opened, with how many tiles away from the hit they are. */
  opened: Map<number, number>;
}

const rowOf = (tile: number) => Math.floor(tile / DIG_SIZE);
const columnOf = (tile: number) => tile % DIG_SIZE;

/** The ground of a dig: the tiles, what lies under them, and what moves when a tool hits them. */
@Component({
  imports: [FindPicture, ToolIcon],
  selector: 'app-dig-ground',
  styleUrl: './dig-ground.css',
  templateUrl: './dig-ground.html',
})
export class DigGround {
  private readonly game = inject(GameService);
  private readonly feedback = inject(FeedbackService);
  private readonly sounds = inject(SoundService);
  private readonly ground = viewChild.required<ElementRef<HTMLElement>>('ground');

  readonly dig = input.required<Dig>();
  readonly tool = input.required<Tool>();

  protected readonly size = DIG_SIZE;
  /** The bits of earth that fly off a tile, as the angles that they fly at. */
  protected readonly crumbs = [20, 95, 160, 230, 310];
  protected readonly hit = signal<Hit | null>(null);
  protected readonly earth = computed(
    () => RUINS.find(({ id }) => id === this.dig().ruin)?.earth ?? null,
  );
  protected readonly glimmer = computed(() => glimmerAt(this.dig()));
  /** The middle of a wonder that the player has just uncovered. Light comes out of it. */
  protected readonly shine = computed(() => {
    const wonder = this.dig().finds.find(({ kind }) => kind === 'wonder');
    return wonder && isWhole(this.dig(), wonder) ? wonder.tiles[2] : null;
  });

  protected readonly tiles = computed<Tile[]>(() => {
    const dig = this.dig();
    return Array.from({ length: DIG_SIZE * DIG_SIZE }, (_, index) => {
      const open = dig.open.includes(index);
      const slab = !open && dig.slabs.includes(index);
      const find = findAt(dig, index);
      const whole = !!find && isWhole(dig, find);
      const kind = FIND_KINDS.find(({ id }) => id === find?.kind);
      const hint = hintAt(dig, index);
      const turns = find ? turnsOf(find) : null;
      const place = `Row ${rowOf(index) + 1}, column ${columnOf(index) + 1}`;
      // A screen reader must not give away more than the screen does.
      const known = open || !dig.known.includes(index) ? null : find ? 'find' : 'empty';
      const inside = known === 'find' ? ', something in it' : known ? `, empty, ${hint} near` : '';
      const covered = (slab ? 'slab' : 'covered') + inside;
      const damaged = find?.chipped ? ', damaged' : '';
      const seen = kind && open ? kind.name + damaged : open ? `${hint} near` : covered;
      const isTop = rowOf(index) === 0;
      const isLeft = columnOf(index) === 0;
      const isRight = columnOf(index) === DIG_SIZE - 1;
      // The line is on the sides where the next tile doesn't belong to the same find.
      const line = (atEdge: boolean, next: number, offset: string) =>
        whole && (atEdge || !find.tiles.includes(next)) ? [`inset ${offset} var(--accent)`] : [];
      const sides = [
        ...line(isTop, index - DIG_SIZE, '0 2px'),
        ...line(isRight, index + 1, '-2px 0'),
        ...line(false, index + DIG_SIZE, '0 -2px'),
        ...line(isLeft, index - 1, '2px 0'),
      ];
      return {
        index,
        open,
        slab,
        hint,
        find:
          find && open
            ? {
                kind: find.kind,
                artefact: find.artefact ?? null,
                part: turns === null ? null : find.tiles.indexOf(index),
                turns: turns ?? 0,
                chipped: find.chipped,
              }
            : null,
        known,
        whole,
        sides: sides.join() || null,
        below: open && (isTop || !dig.open.includes(index - DIG_SIZE)),
        beside: open && (isLeft || !dig.open.includes(index - 1)),
        canStrike: canStrike(dig, this.tool(), index),
        label: `${place}: ${seen}`,
      };
    });
  });

  /** Whether this tile belongs to a find that the last hit finished. */
  protected isJustWhole(tile: Tile): boolean {
    const opened = this.hit()?.opened;
    return (
      tile.whole &&
      !!opened &&
      findAt(this.dig(), tile.index)!.tiles.some((each) => opened.has(each))
    );
  }

  protected strike(tile: number): void {
    const tool = this.tool();
    const before = this.dig().open;
    const wholeBefore = wholeFinds(this.dig()).length;
    this.game.strikeAt(tool, tile);
    this.sounds.play(tool);
    const dig = this.game.dig();
    if (dig && wholeFinds(dig).length > wholeBefore) this.sounds.play('find');
    if (!this.feedback.isOn()) return;

    const after = dig?.open ?? before;
    const opened = after
      .filter((each) => !before.includes(each))
      .map((each): [number, number] => [
        each,
        Math.abs(rowOf(each) - rowOf(tile)) + Math.abs(columnOf(each) - columnOf(tile)),
      ]);
    this.hit.update((last) => ({ key: (last?.key ?? 0) + 1, tool, tile, opened: new Map(opened) }));
    if (tool === 'pick') this.shake();
  }

  /** The pickaxe is heavy, so the whole ground feels it. */
  private shake(): void {
    // Some people get dizzy from movement. The tests have no real screen, so no matchMedia either.
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const steps = ['0 0', '-3px 2px', '3px -2px', '-2px -1px', '1px 1px', '0 0'];
    this.ground().nativeElement.animate?.(
      steps.map((translate) => ({ translate })),
      { duration: 260, delay: 90 },
    );
  }

  /** Where the middle of a tile is, as a share of the ground. */
  protected left(tile: number): string {
    return `${((columnOf(tile) + 0.5) / DIG_SIZE) * 100}%`;
  }
  protected top(tile: number): string {
    return `${((rowOf(tile) + 0.5) / DIG_SIZE) * 100}%`;
  }
}
