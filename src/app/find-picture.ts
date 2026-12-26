import { Component, computed, input } from '@angular/core';
import { FIND_KINDS, FindKind } from './dig';
import { FIND_LOOKS, FindLook, PALE_FINDS } from './find-looks.data';

/**
 * A drawing of something from the ground. Each tile of its shape is 100 by 100 in the drawing, so a
 * tile of the dig can show its own part, and together the tiles show the whole thing.
 */
@Component({
  selector: 'app-find-picture',
  styles: `
    :host {
      display: block;
    }
    svg {
      display: block;
      width: 100%;
      height: 100%;
    }
    .pale {
      --clay: var(--stone-light);
      --clay-dark: var(--stone);
    }
    .line {
      fill: none;
      stroke-width: 5;
      stroke-linecap: round;
      stroke-linejoin: round;
    }
    .clay {
      fill: var(--clay);
    }
    .clay-dark {
      fill: var(--clay-dark);
    }
    .wood {
      fill: var(--wood);
    }
    .wood-dark {
      fill: var(--wood-dark);
    }
    .stone {
      fill: var(--stone);
    }
    .stone-dark {
      fill: var(--stone-dark);
    }
    .stone-light {
      fill: var(--stone-light);
    }
    .paper {
      fill: var(--paper);
    }
    .paper-dark {
      fill: var(--paper-dark);
    }
    .plan {
      fill: var(--plan);
    }
    .plan-dark {
      fill: var(--plan-dark);
    }
    .plan-line-fill {
      fill: var(--plan-line);
    }
    .weave {
      fill: var(--weave);
    }
    .weave-dark {
      fill: var(--weave-dark);
    }
    .ruby {
      fill: var(--warning);
    }
    .plan-line {
      stroke: var(--plan-line);
    }
    .gold {
      fill: var(--accent);
    }
    .gold-dark {
      fill: var(--accent-deep);
    }
    .light {
      fill: var(--text);
    }
    .shard {
      fill: var(--bonus);
    }
    .gold-line {
      stroke: var(--accent);
    }
    .dark-line {
      stroke: var(--stone-dark);
    }
    .clay-line {
      stroke: var(--clay-dark);
    }
    .wood-line {
      stroke: var(--wood);
    }
    .bone-line {
      stroke: var(--paper);
    }
    .gold-deep-line {
      stroke: var(--accent-deep);
    }
    .thick {
      stroke-width: 14;
    }
    .thin {
      stroke-width: 2.5;
    }
    .faint {
      opacity: 0.35;
    }
  `,
  template: `
    <svg
      [class.pale]="isPale()"
      [attr.viewBox]="viewBox()"
      [style.rotate]="turns() * 90 + 'deg'"
      aria-hidden="true"
    >
      @switch (kind()) {
        @case ('shards') {
          <!-- A pot on its side, with what was in it. -->
          <path class="clay-dark" d="M120 26c-14 0-14-12-34-12v14c14 0 16 8 30 8z" />
          <path
            class="clay"
            d="M14 50C14 24 40 14 72 14c34 0 44 22 66 24v24c-22 2-32 24-66 24-32 0-58-10-58-36z"
          />
          <path
            class="clay-dark"
            d="M14 50c0 26 26 36 58 36 34 0 44-22 66-24v-8c-24 2-40 18-66 18-30 0-50-8-58-22z"
          />
          <path class="clay-dark" d="M134 30h12v40h-12z" />
          <path class="line gold-line" d="M52 16c-8 22-8 46 0 68M70 14c-8 22-8 50 0 72" />
          <path class="light faint" d="M26 40c4-10 14-16 24-18-8 6-14 12-16 20z" />
          <path
            class="shard"
            d="M154 62l14-10 8 16-12 10zM176 40l12 6-4 14-12-6zM160 34l10-4 2 10-10 2zM178 74l12-2-4 12z"
          />
        }
        @case ('cache') {
          <!-- A long chest with a bow in the lid. -->
          <path class="wood-dark" d="M16 40h268v44H16z" />
          <path class="wood" d="M16 42c0-18 10-28 26-28h216c16 0 26 10 26 28z" />
          <path class="wood" d="M22 50h256v13H22zM22 67h256v12H22z" />
          <path class="light faint" d="M36 20h228l6 6H30z" />
          <path class="gold" d="M52 14h16v72H52zM232 14h16v72h-16zM16 40h268v7H16z" />
          <path class="gold" d="M132 32h36v30l-18 10-18-10z" />
          <path class="wood-dark" d="M146 42h8l2 16h-12z" />
        }
        @case ('artefact') {
          @switch (look()) {
            @case ('spoon') {
              <!-- A horn spoon with a bent handle. -->
              <path class="line bone-line thick" d="M50 88c0 52 40 70 132 70" />
              <path
                class="paper-dark"
                d="M12 52c0-26 16-42 38-42s38 16 38 42-16 44-38 44-38-18-38-44z"
              />
              <path
                class="paper"
                d="M22 50c0-20 12-32 28-32s28 12 28 32-12 32-28 32-28-12-28-32z"
              />
              <path class="light faint" d="M32 48c0-12 6-20 16-22-6 8-8 16-6 26z" />
              <circle class="paper-dark" cx="182" cy="158" r="11" />
              <path class="line gold-line" d="M120 146l-4 20M132 149l-4 20" />
            }
            @case ('comb') {
              <!-- A bone comb, and the pin that went with it. -->
              <path class="paper-dark" d="M12 128h176v14H12z" />
              <path class="paper" d="M12 138c0-22 30-32 88-32s88 10 88 32z" />
              <path
                class="paper"
                d="M12 136h14v54H12zM32 136h10v50H32zM48 136h10v50H48zM64 136h10v50H64zM80 136h10v30H80zM96 136h10v50H96zM112 136h10v50h-10zM128 136h10v50h-10zM144 136h10v24h-10zM160 136h10v50h-10zM176 136h12v54h-12z"
              />
              <path
                class="line clay-line"
                d="M40 126c10-10 20-10 30 0s20 10 30 0 20-10 30 0 20 10 30 0"
              />
              <path class="line bone-line" stroke-width="7" d="M34 38l46 54" />
              <circle class="gold" cx="30" cy="32" r="17" />
              <circle class="light faint" cx="25" cy="27" r="6" />
            }
            @case ('lamp') {
              <!-- A clay lamp with a ring to carry it by. -->
              <path class="line clay-line thick" d="M52 116C8 100 10 34 48 30s48 46 20 80" />
              <path
                class="clay"
                d="M14 142c0-24 30-36 72-36 40 0 56 16 100 12 8 0 8 18 0 24-22 14-36 42-90 42-48 0-82-14-82-42z"
              />
              <path
                class="clay-dark"
                d="M14 142c0 28 34 42 82 42 54 0 68-28 90-42-26 6-46 22-92 22-44 0-68-8-80-22z"
              />
              <ellipse class="clay-dark" cx="86" cy="128" rx="38" ry="11" />
              <ellipse class="wood-dark" cx="176" cy="127" rx="9" ry="5" />
              <path class="light faint" d="M26 138c4-12 16-20 32-24-10 8-16 16-18 26z" />
            }
            @case ('jug') {
              <!-- A small jug that fell over. -->
              <path class="line clay-line thick" d="M34 88c-30 30-14 78 34 80" />
              <path
                class="clay"
                d="M18 46l54-34 26 54c4 34 30 34 60 42 44 14 40 78-14 84-60 4-98-26-92-76z"
              />
              <path
                class="clay-dark"
                d="M52 116c-6 50 32 80 92 76 34-4 48-32 42-54-12 26-36 34-64 30-34-4-56-24-70-52z"
              />
              <path class="clay-dark" d="M12 44L70 8l8 12-58 36z" />
              <path class="line gold-line" d="M46 98l46-28M58 128c26 4 60-2 82-24" />
              <path class="light faint" d="M76 118c14 0 28-2 40-8-6 14-22 20-36 20z" />
            }
            @case ('slab') {
              <!-- A carved stone with one corner gone. -->
              <path
                class="stone-dark"
                d="M12 20l14-8 62 4 8 42-10 30 32 18 40 2 30 16-4 60-20 8-138-4-14-12z"
              />
              <path
                class="stone"
                d="M12 20l14-8 62 4 4 40-10 32 32 20 42 0 28 14-4 48-16 6-134-4-14-8z"
              />
              <path class="stone-light" d="M12 20l14-8 62 4 1 8-58-2-8 8-2 130-9-6z" />
              <path class="line dark-line" d="M36 92a50 50 0 1 0 76 32M54 112a24 24 0 1 0 38 20" />
              <circle class="gold" cx="72" cy="134" r="7" />
              <path class="line dark-line" d="M36 42h36M36 58h24M142 134h24M142 150h16" />
            }
            @case ('coins') {
              <!-- Old coins and tokens. One has a hole for a string. -->
              <path class="line wood-line" d="M50 50c-20 40 10 50 0 78" />
              <circle class="gold-dark" cx="52" cy="54" r="40" />
              <circle class="gold" cx="50" cy="50" r="38" />
              <circle class="line wood-line" cx="50" cy="50" r="28" />
              <circle class="wood-dark" cx="50" cy="50" r="9" />
              <circle class="stone-dark" cx="144" cy="150" r="40" />
              <circle class="stone-light" cx="142" cy="146" r="38" />
              <circle class="line dark-line" cx="142" cy="146" r="28" />
              <path
                class="line dark-line"
                d="M142 164v-34M142 144l-12-10M142 144l12-10M142 156l-10-8M142 156l10-8"
              />
              <circle class="clay-dark" cx="58" cy="154" r="36" />
              <circle class="clay" cx="56" cy="150" r="34" />
              <path class="line clay-line" d="M42 138l28 26M70 138l-28 26" />
              <path class="light faint" d="M20 42c4-14 14-22 28-22-10 6-16 12-18 24z" />
            }
            @case ('beads') {
              <!-- Beads of amber and glass on what is left of their string. -->
              <path class="line bone-line" d="M30 14c40 30-20 70 10 110s80 40 146 26" />
              <circle class="gold-dark" cx="44" cy="40" r="24" />
              <circle class="gold" cx="42" cy="37" r="20" />
              <circle class="shard" cx="30" cy="84" r="17" />
              <circle class="gold-dark" cx="46" cy="130" r="30" />
              <circle class="gold" cx="44" cy="126" r="26" />
              <circle class="stone-light" cx="92" cy="154" r="17" />
              <circle class="shard" cx="130" cy="156" r="23" />
              <circle class="gold" cx="170" cy="150" r="17" />
              <path class="line wood-line thin" d="M36 126h16M40 118l8 16M48 118l-8 16" />
              <circle class="light" cx="35" cy="29" r="5" />
              <circle class="light" cx="25" cy="78" r="4" />
              <circle class="light" cx="34" cy="114" r="6" />
              <circle class="light" cx="122" cy="148" r="6" />
              <circle class="light" cx="164" cy="144" r="4" />
            }
            @case ('nails') {
              <!-- Two nails and a broken blade. -->
              <path class="stone-dark" d="M20 14h48v14H20z" />
              <path class="stone" d="M34 26h20l-4 100-6 22-6-22z" />
              <path class="stone-light" d="M34 26h7l1 112-4-14z" />
              <path class="stone-dark" d="M172 128l14 4-10 48-14-4z" />
              <path class="stone" d="M166 144l-4 18-108-14-24-12 26-4z" />
              <path class="stone-light" d="M166 144l-1 7-135-15 26-4z" />
              <path class="wood" d="M14 164l44-2 2 26-42 4z" />
              <path class="stone-light" d="M58 164l70 4 12 8-8 4 6 6-80 2z" />
              <circle class="gold" cx="28" cy="177" r="4" />
              <circle class="gold" cx="46" cy="176" r="4" />
            }
            @case ('shears') {
              <!-- Bronze shears, wide open. The spring that joins the blades is in the corner. -->
              <path
                class="line thick gold-deep-line"
                d="M50 104c-52 20-48 86 0 86 26 0 40-14 46-36"
              />
              <path class="gold" d="M42 112L22 14c24 14 44 50 40 94z" />
              <path class="gold-dark" d="M42 112L22 14c14 30 24 60 28 96z" />
              <path class="gold" d="M90 160l98 18c-14-26-52-46-96-38z" />
              <path class="gold-dark" d="M90 160l98 18c-30-14-62-24-97-28z" />
              <path class="light faint" d="M30 28c14 16 24 40 26 66l-6 2c-2-24-10-46-20-68z" />
            }
            @case ('cloth') {
              <!-- A folded piece of cloth with a fringe. -->
              <path
                class="line bone-line"
                d="M18 176v16M34 178v16M50 180v14M66 180v14M82 180v14M98 180v14M114 180v14M130 180v14M146 178v16M162 176v16M178 172v16"
              />
              <path
                class="weave-dark"
                d="M12 22c20-14 56-12 80-4l2 86 92 8 2 62c-50 14-120 14-178 4z"
              />
              <path class="weave" d="M12 22c20-14 56-12 80-4l-4 80c-22 10-50 10-76 4z" />
              <path class="weave" d="M10 116c50 12 120 4 176-4l2 46c-50 14-120 14-178 4z" />
              <path class="line gold-line" d="M12 42c24-8 50-8 78 0M11 144c56 12 120 10 176-4" />
              <path
                class="line gold-line thin"
                d="M12 58c24-8 50-8 77 0M12 74c24-8 50-8 76 0M11 130c56 12 120 6 176-4"
              />
              <path class="line bone-line" d="M30 88l8-8 8 8-8 8zM58 88l8-8 8 8-8 8z" />
            }
            @case ('book') {
              <!-- A worn book, and the wax seal on a ribbon that kept it shut. No loose paper, because a player could take that for a piece of a blueprint. -->
              <path class="weave-dark" d="M38 70l-16 44 18-4 10 12 6-48z" />
              <path class="weave" d="M58 72l22 36-18 2-6 14-16-48z" />
              <circle class="clay-dark" cx="50" cy="50" r="36" />
              <circle class="clay" cx="48" cy="46" r="33" />
              <circle class="line clay-line" cx="48" cy="46" r="22" />
              <path class="clay-dark" d="M48 32l5 9 10 5-10 5-5 9-5-9-10-5 10-5z" />
              <path class="clay-dark" d="M14 110h172v12H26v52h160v14H22c-14 0-14-78-8-78z" />
              <path class="paper" d="M28 122h152v52H28z" />
              <path
                class="line clay-line thin faint"
                d="M34 134h146M34 144h146M34 154h146M34 164h146"
              />
              <path class="clay" d="M14 104h172v14H20z" />
              <path class="gold" d="M168 104h18v14h-18zM168 174h18v14h-18z" />
              <path class="line gold-line" d="M112 118v78l-8-6" />
            }
            @case ('compass') {
              <!-- A compass with its lid open. -->
              <circle class="gold-dark" cx="50" cy="52" r="42" />
              <circle class="gold" cx="48" cy="49" r="39" />
              <path class="wood" d="M58 22a28 28 0 1 0 14 40 24 24 0 0 1-14-40z" />
              <path class="gold-dark" d="M60 88l28-6 10 26-28 6z" />
              <circle class="gold-dark" cx="114" cy="150" r="45" />
              <circle class="gold" cx="112" cy="146" r="43" />
              <circle class="paper" cx="112" cy="146" r="33" />
              <path class="line wood-line" d="M112 118v6M112 168v6M84 146h6M134 146h6" />
              <path class="ruby" d="M94 128l24 12-12 12z" />
              <path class="stone-dark" d="M130 164l-24-12 12-12z" />
              <path class="line gold-line" d="M158 158c14 2 26 8 30 24" />
            }
            @case ('boat') {
              <!-- A little bronze boat with somebody in it. -->
              <path class="line wood-line" stroke-width="7" d="M30 78l70 92" />
              <path class="gold-dark" d="M34 72c0-16 40-16 42 0l8 52H30z" />
              <circle class="gold" cx="54" cy="38" r="22" />
              <path class="gold-dark" d="M30 34c2-28 46-28 48 0z" />
              <path class="gold" d="M8 112c50 14 130 14 184-8-4 50-30 80-88 80-56 0-84-26-96-72z" />
              <path
                class="gold-dark"
                d="M16 136c14 30 42 48 88 48 46 0 72-18 82-50-50 20-118 20-170 2z"
              />
              <path
                class="line wood-line"
                d="M34 142l8 18M62 148l6 20M94 152v20M126 150l-6 20M156 142l-10 18"
              />
            }
            @case ('mask') {
              <!-- A gold face with its eyes shut, and the ribbon that held it. -->
              <path class="weave-dark" d="M70 128c40-18 60 34 118 6l-6 28c-44 18-76-20-112-6z" />
              <path class="weave" d="M66 146c40-4 50 44 112 32l-4 14c-56 6-80-24-112-20z" />
              <path
                class="gold-dark"
                d="M10 70c0-40 16-58 42-58s42 18 42 58c0 60-18 110-42 116C28 180 10 130 10 70z"
              />
              <path
                class="gold"
                d="M10 70c0-40 16-58 42-58s34 18 34 58c0 56-14 98-34 106C28 170 10 126 10 70z"
              />
              <path
                class="line wood-line"
                d="M22 80c6 8 16 8 22 0M58 80c6 8 16 8 22 0M22 62c6-6 14-6 20-2M60 60c6-4 14-4 20 2M50 84l-4 30h10M38 138c8 6 18 6 26 0"
              />
              <path class="light faint" d="M20 54c2-18 10-28 22-32-8 10-12 20-12 32z" />
            }
            @case ('stool') {
              <!-- A stool on its side. One of its three legs is newer than the others. -->
              <path class="wood-dark" d="M52 116l134 6v16L52 138z" />
              <path class="wood" d="M52 156l130 18-2 16-128-14z" />
              <path class="stone-light" d="M52 40l42 6v15l-42-3z" />
              <path class="wood" d="M34 12h20c8 0 8 176 0 176H34z" />
              <path class="wood-dark" d="M46 12h8c8 0 8 176 0 176h-8z" />
              <path class="weave" d="M36 16c-34 6-34 162 0 168z" />
              <path class="line gold-line" d="M22 48l14 8M14 76l22 8M12 106l24 4M16 138l20 0" />
              <path class="line wood-line" d="M140 122l-6 46" />
            }
            @case ('broom') {
              <!-- A broom, worn down on one side. -->
              <path class="line wood-line thick" d="M26 14l52 104" />
              <path class="light faint" d="M22 18l4-6 34 70-5 3z" />
              <path
                class="paper-dark"
                d="M58 120l42-14c40 8 70 30 88 62l-22 4-8 14-24-4-16 10-20-12-22 8C66 170 56 146 58 120z"
              />
              <path
                class="line bone-line"
                d="M72 126l10 52M82 124l28 56M90 120l54 58M96 116l74 48"
              />
              <path class="line clay-line" stroke-width="8" d="M60 128l44-16M62 140l50-18" />
            }
            @default {
              <!-- A stone lion, lying down. Its head is above its front paws. -->
              <path class="stone" d="M18 186V118c0-16 14-22 30-22h70c40 0 66 24 66 62v28z" />
              <path
                class="stone-dark"
                d="M18 186v-14h110c-14-34 10-52 34-50 14 10 22 24 22 44v20z"
              />
              <path class="stone" d="M126 176c-2-28 14-40 30-40 14 0 24 14 24 40z" />
              <path
                class="stone-dark"
                d="M12 58c0-30 16-46 40-46s40 16 40 46-14 52-40 52-40-22-40-52z"
              />
              <path
                class="stone-light"
                d="M24 60c0-20 10-32 28-32s28 12 28 32-10 34-28 34-28-14-28-34z"
              />
              <path class="stone-light" d="M10 176h54v12H10zM96 176h90v12H96z" />
              <path
                class="line dark-line"
                d="M36 54h8M60 54h8M46 68l6 6 6-6M52 74v6M42 84c6 4 14 4 20 0"
              />
              <path class="line gold-line" d="M22 108c18 12 44 12 64-2" />
              <circle class="gold" cx="52" cy="118" r="8" />
            }
          }
        }
        @case ('page') {
          <!-- A torn piece of a blueprint: white lines on blue. Nothing else in the ground is blue, so that the player knows at once what it is. -->
          <path
            class="plan-dark"
            d="M14 18l170-6 6 176-22-8-16 10-22-8-20 8-24-10-20 10-22-8-28 8z"
          />
          <path class="plan" d="M14 14l170-4 4 172-22-8-16 10-22-8-20 8-24-10-20 10-22-8-26 6z" />
          <path
            class="line plan-line thin faint"
            d="M14 40h170M14 70h170M14 100h172M14 130h172M14 160h172M40 14v164M70 14v164M100 14v162M130 12v164M160 12v162"
          />
          <circle class="line plan-line" cx="100" cy="94" r="44" />
          <circle class="line plan-line" cx="100" cy="94" r="16" />
          <path
            class="line plan-line"
            d="M100 50V34M100 138v16M56 94H40M144 94h16M69 63L58 52M131 63l11-11M69 125l-11 11M131 125l11 11M100 50v28M100 110v28M56 94h28M116 94h28"
          />
          <path
            class="line plan-line thin"
            d="M30 26v44M24 26h12M24 70h12M136 162h36M136 156v12M172 156v12M28 160h40M28 150h24M150 26h22M150 34h22"
          />
          <path class="plan-line-fill" d="M184 10l-24 1 25 24z" />
        }
        @case ('map') {
          <!-- A strip of leather with a trail burnt into it. It isn't paper, so that nobody takes it for a piece of a blueprint. -->
          <path
            class="wood-dark"
            d="M10 30c12-16 22-6 34-14s26-6 44 2c6 16-2 26 2 40s0 22-8 28c-18-4-28 6-42 2s-22 2-32-6c6-18-4-30 2-52z"
          />
          <path
            class="wood"
            d="M14 30c12-14 20-6 32-13s24-5 38 2c5 14-3 24 1 38s0 18-6 23c-16-4-26 5-40 1s-18 2-26-4c5-16-5-28 1-47z"
          />
          <path class="line bone-line" stroke-dasharray="7 9" d="M26 72c2-24 22-8 30-28" />
          <path class="line gold-line" stroke-width="7" d="M58 26l14 14M72 26L58 40" />
        }
        @case ('wonder') {
          <!-- A star whose points reach into all of its five tiles. -->
          <path
            class="gold faint"
            d="M150 60l26 64 64 26-64 26-26 64-26-64-64-26 64-26z"
            transform="rotate(45 150 150)"
          />
          <path class="gold" d="M150 8l32 110 110 32-110 32-32 110-32-110L8 150l110-32z" />
          <path
            class="light"
            d="M150 8l32 110-32 32zM292 150l-110 32-32-32zM150 292l-32-110 32-32zM8 150l110-32 32 32z"
            opacity="0.6"
          />
          <circle class="light" cx="150" cy="150" r="20" />
        }
      }
    </svg>
  `,
})
export class FindPicture {
  readonly kind = input.required<FindKind>();
  /** The id of the artefact that it is, if that's known. Without one, it's a stone lion. */
  readonly artefact = input<string | null>(null);
  /** Which tile of its shape to show, or null for the whole thing. */
  readonly part = input<number | null>(null);
  /** How many quarter turns to the right it lies at. */
  readonly turns = input(0);

  protected readonly look = computed<FindLook>(() => FIND_LOOKS[this.artefact() ?? ''] ?? 'figure');
  protected readonly isPale = computed(() => PALE_FINDS.includes(this.artefact() ?? ''));
  protected readonly viewBox = computed(() => {
    const { shape } = FIND_KINDS.find(({ id }) => id === this.kind())!;
    const part = this.part();
    if (part !== null) return `${shape[part][1] * 100} ${shape[part][0] * 100} 100 100`;
    const size = (side: 0 | 1) => (Math.max(...shape.map((spot) => spot[side])) + 1) * 100;
    return `0 0 ${size(1)} ${size(0)}`;
  });
}
