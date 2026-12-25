/**
 * How the endings with paintings look: over the whole screen, one painting and one part of the text at
 * a time.
 */
export const ENDING_STYLES = `
  dialog {
    box-sizing: border-box;
    width: 100vw;
    max-width: none;
    height: 100dvh;
    max-height: none;
    margin: 0;
    padding: 1.5rem 1.25rem calc(1.5rem + env(safe-area-inset-bottom));
    border: none;
    background: radial-gradient(circle at 50% 20%, #33425a, var(--background) 65%);
    color: var(--text);
    overflow-y: auto;
  }
  .inside {
    display: grid;
    gap: 1.25rem;
    align-content: center;
    justify-items: center;
    max-width: 40rem;
    min-height: 100%;
    margin: 0 auto;
  }
  app-painting {
    box-sizing: border-box;
    width: min(100%, 84vh);
    border: 1px solid #f4bd5866;
    border-radius: 8px;
    box-shadow: 0 6px 24px #00000080;
    animation: appear 1.2s ease-out;
  }
  /* Room for the longest part, so that the button stays under the finger. */
  .words {
    align-content: center;
    min-height: 13.5rem;
  }
  p {
    max-width: 34rem;
    margin: 0;
    font-family: var(--story-font);
    font-size: 1.3125rem;
    line-height: 1.55;
    animation: appear 1.2s ease-out;
  }
  button {
    min-width: 10rem;
  }
  @keyframes appear {
    from {
      opacity: 0;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    p,
    app-painting {
      animation: none;
    }
  }
`;
