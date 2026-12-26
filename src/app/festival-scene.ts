import { Component, computed, input } from '@angular/core';
import type { FestivalId } from './festivals.data';
import { NightScene, Scene, clumps, dot, dots } from './night-scene';

/** A cottage that stands at 86. */
const house = (x: number, width: number, height: number): string =>
  `M${x} 88V${86 - height}h${width}v${height + 2}z`;
const roof = (x: number, width: number, height: number, top: number): string =>
  `M${x - 4} ${86 - height + 1}L${x + width / 2} ${86 - height - top}L${x + width + 4} ${86 - height + 1}z`;
/** The same roof with snow on it, which hangs over the edge a little. */
const snow = (x: number, width: number, height: number, top: number): string => {
  const eaves = 86 - height;
  return `M${x - 5} ${eaves + 1}L${x + width / 2} ${eaves - top - 2}L${x + width + 5} ${eaves + 1}q-3 4-6 0-4 3-7-1L${x + width / 2} ${eaves - top + 7}L${x + 8} ${eaves}q-3 4-7 1-3 3-6 0z`;
};
/** A person who stands at a point: a cloak and a head. */
const person = (x: number, y: number, size: number): string =>
  `M${x - size * 0.3} ${y}q0-${size * 0.75} ${size * 0.3}-${size * 0.75}t${size * 0.3} ${size * 0.75}z` +
  dot(x, y - size * 0.84, size * 0.17);
/** A paper lantern that hangs from a point, or floats there. */
const paperLantern = (x: number, y: number, size: number): string =>
  `M${x - size * 0.4} ${y}h${size * 0.8}q${size * 0.5} ${size * 0.6} 0 ${size * 1.2}h-${size * 0.8}q-${size * 0.5}-${size * 0.6} 0-${size * 1.2}z`;
const flags = (points: [number, number][]): string =>
  points.map(([x, y]) => `M${x - 4} ${y}h8l-4 8z`).join('');

const COTTAGES: [number, number, number, number][] = [
  [58, 38, 24, 18],
  [106, 46, 30, 22],
  [218, 42, 27, 20],
  [270, 34, 22, 17],
];

/** What the valleys look like while each festival is on. */
export const FESTIVAL_SCENES: Record<FestivalId, Scene> = {
  // Ribbons round a pole, and trees in blossom.
  flowers: {
    back: 'M58 88V56h5v32zM252 88V58h5v30z',
    body: person(118, 87, 22) + person(140, 88, 18) + person(186, 88, 20) + person(208, 87, 23),
    tints: [
      ['#a85f86', clumps(60, 44, 17) + clumps(44, 54, 12) + clumps(76, 54, 12)],
      ['#d98cae', clumps(57, 41, 12) + clumps(42, 52, 8) + clumps(73, 52, 8)],
      [
        '#f6c3d6',
        clumps(53, 37, 5) +
          clumps(63, 35, 3.5) +
          clumps(40, 49, 4) +
          clumps(57, 48, 3.5) +
          clumps(72, 49, 4),
      ],
      ['#a85f86', clumps(254, 48, 16) + clumps(239, 57, 11) + clumps(269, 57, 11)],
      ['#d98cae', clumps(251, 45, 11) + clumps(237, 55, 8) + clumps(266, 55, 8)],
      [
        '#f6c3d6',
        clumps(247, 41, 5) +
          clumps(257, 39, 3.5) +
          clumps(235, 53, 4) +
          clumps(252, 52, 3.5) +
          clumps(265, 53, 4),
      ],
      ['#e6d6b0', 'M160 88V14h4v74z'],
      ['#e8705a', 'M162 16q-34 14-43 54l2 1q12-38 41-52zM162 16q18 22 23 56h2q-4-36-23-57z'],
      ['#6fc2a5', 'M162 16q-18 22-22 57h2q5-34 21-55zM162 16q34 14 45 52l2-1q-10-38-45-53z'],
      ['#f7ef9d', dot(162, 13, 5) + dots(2, [100, 92], [152, 94], [226, 92], [284, 93])],
      ['#f3a6c4', dots(2, [86, 95], [128, 95], [174, 92], [246, 95], [30, 94])],
    ],
    rim: 'M112 84q0-12 5-13M180 85q0-11 5-12',
    light: dots(1.4, [96, 40], [218, 34], [146, 50], [184, 56]),
  },
  // A fire on the hill that you can see from nine valleys.
  midsummer: {
    back: 'M-20 88q80-26 180-28t180 28z',
    body: person(84, 87, 24) + person(106, 86, 20) + person(214, 86, 22) + person(238, 87, 25),
    shade: 'M82 87q0-16 2-18 6 2 6 18zM212 86q0-14 2-16 6 2 6 16z',
    tints: [
      [
        '#b83a24',
        'M157 8q2 20 14 30 5-6 4-14 14 16 13 30 5-3 6-9 8 22-6 42h-52q-14-18-4-38 2 6 7 8-3-14 4-24 2 6 5 8-3-18 9-33z',
      ],
      [
        '#e8602f',
        'M159 18q4 18 15 28 4-4 4-9 9 14 7 26 3-2 4-6 5 16-5 30h-46q-10-14-3-30 3 6 6 7-2-14 4-21 2 5 4 6 0-18 10-31z',
      ],
      [
        '#f59a3c',
        'M160 36q3 13 11 20 3-3 3-6 6 10 4 19l3-3q2 11-5 21h-32q-7-10-1-21l4 4q0-10 5-15l3 4q0-12 5-23z',
      ],
      ['#ffe08a', 'M160 56q8 14 8 22 0 8-8 8t-8-8q0-6 3-10 2 3 3 3-1-8 2-15z'],
      ['#6b4524', 'M130 90l56-9 1 5-56 8zM190 90l-56-9-1 5 56 8z'],
      [
        '#e8705a',
        flags([
          [36, 27],
          [68, 27],
          [252, 27],
          [284, 27],
        ]),
      ],
      [
        '#6fc2a5',
        flags([
          [52, 30],
          [268, 30],
        ]),
      ],
    ],
    rim: 'M92 72l12-6M222 71l-8-6',
    lines: 'M20 88V22M84 88V22M20 22q32 16 64 0M236 88V22M300 88V22M236 22q32 16 64 0',
    light: dots(1.5, [142, 26], [178, 18], [150, 10], [188, 34], [132, 42], [168, 6], [196, 54]),
  },
  // Sheaves in the stubble, a full cart, and the mill still going.
  harvest: {
    back: 'M242 88l6-46h20l6 46z',
    body: 'M118 74h64l-6 12h-52zM184 74l22-6 1 3-22 7z',
    shade: 'M260 42h8l6 46h-12z',
    stone: 'M244 42l14-12 14 12z',
    tints: [
      ['#c98f35', 'M112 74q6-24 38-24t38 24z'],
      ['#e8b85a', 'M118 70q8-18 32-18 10 0 16 3-30 0-40 15z'],
      [
        '#d9a040',
        'M34 88l5-18-7-12q12 6 20 0l-7 12 5 18zM66 88l5-18-7-12q12 6 20 0l-7 12 5 18zM210 88l5-18-7-12q12 6 20 0l-7 12 5 18z',
      ],
      ['#8a4f24', 'M38 69h9v3h-9zM70 69h9v3h-9zM214 69h9v3h-9z'],
      ['#e0702c', dot(94, 86, 6) + dot(103, 87, 5) + dot(196, 88, 5)],
      ['#5c8f63', 'M93 80h3v3h-3zM102 82h2v3h-2zM195 83h2v3h-2z'],
    ],
    rim: 'M258 38L232 18M258 38l26-20M258 38l-24 24M258 38l24 24M120 76h60M20 94h30M60 96h40M200 95h34M250 94h40',
    lines:
      dot(134, 84, 7) +
      dot(168, 84, 7) +
      'M258 38L236 14l-6 6 26 20M258 38l28-18-6-7-24 22M258 38l-28 18 6 7 24-22M258 38l22 26 7-6-26-22',
    light: 'M253 62h9v11h-9z' + dots(1.4, [100, 48], [206, 40], [58, 44]),
  },
  // Hundreds of lights let go from the bridge.
  lanterns: {
    grain: 'wood',
    back: 'M-10 88V66h30l8-10 8 10h20v22zM264 88V68h20l8-10 8 10h30v20z',
    body: 'M66 88q94-52 188 0h-26q-68-36-136 0z',
    stone: 'M66 86q94-54 188 0l-4 1q-90-48-180 0z',
    pale: 'M20 91q140-7 280 0-20 8-140 8T20 91z',
    tints: [
      ['#3f5f94', 'M28 91q132-6 264 0-22 7-132 7T28 91z'],
      ['#ffb45c', paperLantern(110, 22, 10) + paperLantern(186, 12, 12) + paperLantern(236, 30, 9)],
      ['#ff8a5c', paperLantern(146, 30, 9) + paperLantern(210, 36, 8) + paperLantern(84, 42, 8)],
      ['#ffe0a0', dots(2, [110, 30], [186, 22], [236, 37], [146, 37], [210, 42], [84, 48])],
      ['#ffb45ccc', 'M104 92h12l-3 4h-6zM176 93h12l-3 4h-6zM222 91h10l-3 4h-5z'],
      ['#0a131c', person(136, 66, 17) + person(152, 63, 15) + person(178, 64, 18)],
    ],
    rim: 'M70 84q90-48 180 0M44 95h22M130 96h20M250 94h24',
    light:
      dots(
        1.6,
        [128, 10],
        [162, 20],
        [214, 14],
        [256, 16],
        [72, 24],
        [274, 34],
        [110, 89],
        [182, 90],
        [227, 88],
      ) + 'M8 72h5v7H8zM290 73h5v7h-5z',
  },
  // A candle in every window, a tree in the square, and snow on the roofs.
  midwinter: {
    grain: 'wood',
    back: 'M-10 88V70h24l8-9 8 9h14v18zM306 88V70h24v18z',
    body: COTTAGES.map(([x, width, height]) => house(x, width, height)).join(''),
    shade: COTTAGES.map((each) => roof(...each)).join(''),
    pale: COTTAGES.map((each) => snow(...each)).join('') + 'M-400 88q200-6 560-2t600-1v14h-1160z',
    tints: [
      ['#25523c', 'M186 18l11 18h-5l11 18h-6l13 22h-48l13-22h-6l11-18h-5z'],
      [
        '#4f9068',
        'M185 20l-10 16q6 2 11-1 5 3 9 0zM182 38l-10 17q7 3 13-1 7 4 13 0l-6-12zM178 58l-13 17q10 3 19-1 9 4 18 0l-7-13z',
      ],
      ['#dfeaf0', 'M186 17l-6 10q5 1 7-1 3 1 4-1zM174 48q4 3 8 0l-3-6zM162 72q6 4 11 0l-4-8z'],
      ['#6b4524', 'M182 76h8v11h-8z'],
      ['#e86a6a', dots(2, [180, 42], [194, 50], [176, 62], [200, 68])],
      [
        '#ffe08a',
        dots(2, [190, 34], [182, 53], [190, 64], [172, 72]) +
          'M186 8l2.4 5 5.5.6-4.1 3.7 1.2 5.4-5-2.8-5 2.8 1.2-5.4-4.1-3.7 5.5-.6z',
      ],
      [
        '#ffffffcc',
        dots(
          1.2,
          [28, 40],
          [90, 14],
          [136, 12],
          [152, 40],
          [212, 28],
          [240, 14],
          [300, 36],
          [262, 34],
          [206, 8],
          [100, 44],
          [12, 60],
        ),
      ],
      ['#c9d6da', dot(38, 84, 6.5) + dot(38, 74, 4.5)],
      ['#e86a6a', 'M33.5 77h9v2.2h-9z'],
    ],
    rim: '',
    lines: 'M44 82l7-5M32 82l-7-5',
    light:
      'M66 68h7v9h-7zM81 68h7v9h-7zM114 64h8v10h-8zM136 64h8v10h-8zM226 66h7v9h-7zM244 66h7v9h-7zM277 70h6v8h-6zM290 70h6v8h-6z',
  },
};

export const FESTIVAL_SKIES: Record<FestivalId, string> = {
  flowers: '#7f8fc0',
  midsummer: '#c4703f',
  harvest: '#b8873a',
  lanterns: '#5a56a8',
  midwinter: '#4f7fa8',
};

/** A picture of a festival, for the top of its page. */
@Component({
  imports: [NightScene],
  selector: 'app-festival-scene',
  styles: `
    :host {
      display: block;
    }
  `,
  template: `<app-night-scene [scene]="scene()" [sky]="sky()" />`,
})
export class FestivalScene {
  readonly of = input.required<FestivalId>();
  protected readonly scene = computed(() => FESTIVAL_SCENES[this.of()]);
  protected readonly sky = computed(() => FESTIVAL_SKIES[this.of()]);
}
