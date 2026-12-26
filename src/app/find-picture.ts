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
          <!-- A pot that broke into pieces. The mint glaze and the gold line run on from one to the next. -->
          <path class="clay" d="M8 52C8 26 28 10 56 6l12 22-12 18 14 20-10 28C28 94 8 78 8 52z" />
          <path class="clay-dark" d="M8 52c0 26 20 42 52 42l5-14C36 80 16 72 8 52z" />
          <path class="shard" d="M30 15l15-7 12 22-11 16 13 20-10 28-15-4 9-24-12-20 11-15z" />
          <path class="clay" d="M78 6l44 4 6 24-22 14-34-12z" />
          <path class="shard" d="M76 15l49 7 3 12-54-8z" />
          <path class="clay" d="M78 58l30-6 22 16-10 26-42-2-10-18z" />
          <path class="clay-dark" d="M68 74l10 18 42 2 4-11-42-2z" />
          <path class="line gold-line" d="M80 66l38 6" />
          <path class="clay" d="M140 12l24 6 4 28-26 8-10-20z" />
          <path class="line gold-line" d="M142 28l20 5" />
          <path class="clay-dark" d="M174 14l18-8 2 56-22-6 6-20z" />
          <path class="clay" d="M174 14l9-4 1 44-12-4 6-18z" />
          <path class="clay" d="M142 66l24-4 14 18-22 14-18-8z" />
          <path class="shard" d="M150 64l10-1 8 26-9 5z" />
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
              <!-- A bone comb that broke in two. -->
              <path class="paper" d="M12 14c26-6 34 24 34 50 0 22-2 38-6 56l-14 10-12-10z" />
              <path
                class="paper"
                d="M40 26h48v10H42zM44 44h46v10H45zM45 62h30v10H45zM44 80h46v10H44zM42 98h40v10H42z"
              />
              <path class="line clay-line" d="M24 30c10 8 10 16 0 24s-10 16 0 24 10 16 2 26" />
              <path class="paper" d="M64 142l14-12c40-16 104-10 110 14v4H70z" />
              <path
                class="paper"
                d="M74 146h10v42H74zM92 146h10v44H92zM110 146h10v26h-10zM128 146h10v44h-10zM146 146h10v44h-10zM164 146h10v34h-10zM180 146h8v44h-8z"
              />
              <path class="paper-dark" d="M68 144h120v7H72z" />
              <path class="line clay-line" d="M90 138c10-8 20-8 30 0s20 8 30 0 16-6 24-2" />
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
            @case ('coin') {
              <!-- An old coin with a quarter broken off. -->
              <path
                class="gold-dark"
                d="M92 14a88 88 0 1 0 98 98l-22-2-12 8-20-10-22 8-20-6-10-20 8-20-12-20 10-18z"
              />
              <path
                class="gold"
                d="M86 11a86 86 0 1 0 98 98l-20-3-12 8-20-10-20 8-20-6-10-20 8-20-12-20 10-18z"
              />
              <path class="line wood-line" d="M72 36a66 66 0 1 0 86 92" />
              <path
                class="line wood-line"
                d="M50 92l8 16 18 2-14 13 5 19-17-10-17 10 5-19-14-13 18-2z"
              />
              <path class="line wood-line" d="M96 148h36M100 162h20" />
              <path class="light faint" d="M22 84c6-28 22-44 42-50-16 14-26 30-32 56z" />
            }
            @case ('pendant') {
              <!-- A drop of glass in a gold ring, on a long cord. -->
              <path
                class="line wood-line"
                stroke-width="7"
                d="M92 122C50 130 14 110 14 66c0-30 14-50 36-50s36 18 36 42c0 26-22 40-36 58-8 14 0 40 46 40"
              />
              <circle class="gold-dark" cx="140" cy="148" r="43" />
              <circle class="gold" cx="138" cy="145" r="41" />
              <circle class="clay-dark" cx="138" cy="145" r="31" />
              <circle class="gold-dark" cx="138" cy="145" r="28" />
              <path class="clay" d="M112 154c10 26 48 24 54-6-12 16-36 20-54 6z" />
              <path class="light faint" d="M116 142c2-14 12-20 24-20-10 6-14 12-16 22z" />
              <circle class="light" cx="150" cy="134" r="5" />
              <path class="gold-dark" d="M86 112l18 4 4 14-18 6-10-10z" />
            }
            @case ('nail') {
              <!-- A long iron nail, bent. -->
              <path class="stone-dark" d="M12 20l12-10h52l10 10v14H12z" />
              <path class="stone-light" d="M12 20l12-10h52l10 10z" />
              <path
                class="stone"
                d="M36 34h28v66c0 28 14 36 40 38l84 16-84 12c-46 0-68-22-68-60z"
              />
              <path
                class="stone-light"
                d="M36 34h9v70c0 32 20 50 60 54l83-4-84 12c-46 0-68-22-68-60z"
              />
              <path class="line clay-line faint" d="M54 60v12M60 116l8 12M116 148l16 4" />
            }
            @case ('stick') {
              <!-- A thin stick that broke in two. -->
              <path class="clay-dark" d="M22 14l20-6 26 112-10-4-6 12-8-6z" />
              <path class="clay" d="M22 14l10-3 24 107-4 10-8-6z" />
              <path class="clay-dark" d="M82 138l12 2 2-12 88 34 4 18-14 2-96-32z" />
              <path class="clay" d="M82 138l12 2 2-12 88 34 2 9-108-26z" />
              <path class="line gold-line" d="M30 46l18-5M33 58l18-5" />
              <path class="light faint" d="M26 18l5-1 8 36-5 1z" />
            }
            @case ('knife') {
              <!-- A knife that snapped. The tip lies apart from the rest. -->
              <path class="wood-dark" d="M20 14l30-4 18 74-30 8z" />
              <path class="wood" d="M20 14l20-3 18 76-20 5z" />
              <circle class="gold" cx="36" cy="34" r="5" />
              <circle class="gold" cx="46" cy="70" r="5" />
              <path class="gold-dark" d="M28 92l48-12 4 13-48 12z" />
              <path class="stone" d="M38 104l34-9 14 48-14 4 2 14-18 10z" />
              <path class="stone-light" d="M62 98l10-3 14 48-10 3z" />
              <path class="stone" d="M104 142l12 8 4 12 14 12c24 4 42 0 56-10-20-20-50-30-82-34z" />
              <path class="stone-light" d="M108 130c32 4 62 14 82 34-24-12-54-20-86-22z" />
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
              <!-- The cover of an old book, lying face down. The top of one side is torn off. -->
              <path
                class="clay-dark"
                d="M14 14l70-2 14 6 8 90 16-4 14 10 18-10 16 8 18-6 2 82-72 2-20-4-84 4z"
              />
              <path class="clay" d="M14 14l70-2 2 172-72 4z" />
              <path class="clay" d="M108 112l14-4 14 10 18-10 16 8 16-5 2 71-78 3z" />
              <path class="line gold-line" d="M26 28l46-2 2 146-48 2zM120 130v44l56-2" />
              <path class="gold" d="M50 72l16 26-16 28-16-28z" />
              <path class="line gold-line" d="M90 40l8 1M90 70l10 1M91 122l12 1M91 156l12 1" />
              <path class="gold" d="M174 168h14v14h-14zM14 174h14v14H14zM14 14h14v14H14z" />
              <path class="light faint" d="M34 40l28-2v6l-28 2z" />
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
          <!-- A piece torn from a blueprint: white lines on blue. The plan goes on past the torn edges, so that the player sees there is more of it. Nothing else in the ground is blue. -->
          <path
            class="plan-line-fill"
            d="M14 14L172 12L183 34L169 54L184 78L173 100L190 124L174 144L180 164L160 168L150 186L128 172L108 189L86 176L64 190L42 176L14 189z"
          />
          <path
            class="plan"
            d="M14 14L170 12L177 30L163 50L178 74L167 96L184 120L168 140L174 160L154 164L144 182L122 168L102 185L80 172L58 186L36 172L14 183z"
          />
          <path
            class="line plan-line thin faint"
            d="M17 40L167 40M17 70L172 70M17 100L167 100M17 130L172 130M17 160L161 160M40 16L40 171M70 16L70 175M100 16L100 181M130 15L130 170M160 15L160 160"
          />
          <path
            class="line plan-line"
            d="M63 180A88 88 0 0 1 161 53M108 176A50 50 0 0 1 165 94M124 138a16 16 0 1 1 32 0a16 16 0 1 1 -32 0M155 144L168 150M146 153L151 164M134 153L127 168M125 144L59 172M125 132L59 104M134 123L106 57M146 123L170 66M155 132L179 122"
          />
          <path class="line plan-line thin" d="M22 176V22h144M32 34h40M32 44h26M32 54h32" />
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
