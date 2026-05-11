"use client";

import { useEffect, useRef, useState } from "react";

type Mode = "focus" | "short" | "long";

const DURATIONS: Record<Mode, number> = {
  focus: 25 * 60,
  short: 5 * 60,
  long: 15 * 60,
};

const LABELS: Record<Mode, string> = {
  focus: "FOCUS",
  short: "SHORT",
  long: "LONG",
};

function formatTime(total: number) {
  const m = Math.floor(total / 60)
    .toString()
    .padStart(2, "0");
  const s = (total % 60).toString().padStart(2, "0");
  return [m, s] as const;
}

function playChime() {
  try {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    const ctx = new Ctx();
    const now = ctx.currentTime;
    [660, 880].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "square";
      osc.frequency.value = freq;
      const start = now + i * 0.18;
      gain.gain.setValueAtTime(0.06, start);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.35);
      osc.connect(gain).connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.4);
    });
  } catch {
    // ignore audio failures
  }
}

export default function Home() {
  const [mode, setMode] = useState<Mode>("focus");
  const [secondsLeft, setSecondsLeft] = useState(DURATIONS.focus);
  const [isRunning, setIsRunning] = useState(false);
  const [completed, setCompleted] = useState(0);
  const finishedRef = useRef(false);

  useEffect(() => {
    if (!isRunning) return;
    const id = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          finishedRef.current = true;
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [isRunning]);

  useEffect(() => {
    if (secondsLeft === 0 && finishedRef.current) {
      finishedRef.current = false;
      setIsRunning(false);
      playChime();
      if (mode === "focus") setCompleted((c) => c + 1);
    }
  }, [secondsLeft, mode]);

  function switchMode(next: Mode) {
    if (next === mode) return;
    setMode(next);
    setSecondsLeft(DURATIONS[next]);
    setIsRunning(false);
  }

  function toggle() {
    if (secondsLeft === 0) {
      setSecondsLeft(DURATIONS[mode]);
      setIsRunning(true);
      return;
    }
    setIsRunning((r) => !r);
  }

  function reset() {
    setSecondsLeft(DURATIONS[mode]);
    setIsRunning(false);
  }

  const [mm, ss] = formatTime(secondsLeft);
  const total = DURATIONS[mode];
  const progress = 1 - secondsLeft / total;

  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm">
        <h1 className="text-center text-[10px] tracking-[0.3em] text-cream/80 mb-4">
          LO-FI&nbsp;POMODORO
        </h1>

        <div className="flex justify-center mb-4">
          <CoffeeCup steam={isRunning} />
        </div>

        <div className="relative">
          {/* outer pixel frame */}
          <div
            className="absolute inset-0 -m-1 bg-cream"
            style={{
              clipPath:
                "polygon(0 4px, 4px 4px, 4px 0, calc(100% - 4px) 0, calc(100% - 4px) 4px, 100% 4px, 100% calc(100% - 4px), calc(100% - 4px) calc(100% - 4px), calc(100% - 4px) 100%, 4px 100%, 4px calc(100% - 4px), 0 calc(100% - 4px))",
            }}
            aria-hidden
          />
          <div className="relative bg-dusk text-cream p-5 scanlines overflow-hidden">
            <div className="flex justify-center gap-1 mb-4">
              {(["focus", "short", "long"] as Mode[]).map((m) => (
                <button
                  key={m}
                  onClick={() => switchMode(m)}
                  className={`text-[8px] px-3 py-2 transition-colors ${
                    mode === m
                      ? "bg-cream text-night"
                      : "bg-night/60 text-mist hover:bg-night"
                  }`}
                >
                  {LABELS[m]}
                </button>
              ))}
            </div>

            <div className="text-center my-4 select-none">
              <div className="display text-cream leading-none text-[88px]">
                <span>{mm}</span>
                <span className={isRunning ? "colon-blink" : ""}>:</span>
                <span>{ss}</span>
              </div>
            </div>

            <div className="mx-auto mb-5 w-full h-3 bg-night/70 relative">
              <div
                className="absolute inset-y-0 left-0 bg-amber transition-[width] duration-700"
                style={{ width: `${Math.round(progress * 100)}%` }}
              />
            </div>

            <div className="flex justify-center gap-2 mb-3">
              <button
                onClick={toggle}
                className="text-[10px] bg-cream text-night px-5 py-3 hover:bg-amber transition-colors active:translate-y-px"
              >
                {isRunning ? "PAUSE" : "START"}
              </button>
              <button
                onClick={reset}
                className="text-[10px] bg-night/70 text-cream px-5 py-3 hover:bg-night transition-colors active:translate-y-px"
              >
                RESET
              </button>
            </div>

            <div className="text-center text-[8px] text-mist/80 mt-3 tracking-widest">
              {completed} {completed === 1 ? "CUP" : "CUPS"} BREWED
            </div>
          </div>
        </div>

        <p className="text-center text-[8px] text-mist/50 mt-6 tracking-widest">
          PRESS START. SIP SLOWLY.
        </p>
      </div>
    </main>
  );
}

function CoffeeCup({ steam }: { steam: boolean }) {
  const PD = "#4a3220";
  const P = "#6f4e37";
  const C = "#f5e8c8";
  const S = "#c9b8d4";
  const H = "#e6a4b4";

  return (
    <svg
      viewBox="0 0 24 24"
      width="176"
      height="176"
      shapeRendering="crispEdges"
      style={{ imageRendering: "pixelated" }}
      role="img"
      aria-label="A steaming pixel-art coffee cup"
    >
      {steam && (
        <>
          <g className="steam-a">
            <rect x="7" y="6" width="1" height="1" fill={S} />
            <rect x="8" y="5" width="1" height="1" fill={S} />
            <rect x="7" y="4" width="1" height="1" fill={S} />
            <rect x="8" y="3" width="1" height="1" fill={S} />
            <rect x="7" y="2" width="1" height="1" fill={S} />
          </g>
          <g className="steam-b">
            <rect x="11" y="6" width="1" height="1" fill={S} />
            <rect x="12" y="5" width="1" height="1" fill={S} />
            <rect x="11" y="4" width="1" height="1" fill={S} />
            <rect x="12" y="3" width="1" height="1" fill={S} />
            <rect x="11" y="2" width="1" height="1" fill={S} />
            <rect x="12" y="1" width="1" height="1" fill={S} />
          </g>
          <g className="steam-c">
            <rect x="15" y="6" width="1" height="1" fill={S} />
            <rect x="16" y="5" width="1" height="1" fill={S} />
            <rect x="15" y="4" width="1" height="1" fill={S} />
            <rect x="16" y="3" width="1" height="1" fill={S} />
            <rect x="15" y="2" width="1" height="1" fill={S} />
          </g>
        </>
      )}

      {/* top rim */}
      <rect x="4" y="8" width="14" height="1" fill={PD} />
      {/* coffee surface */}
      <rect x="4" y="9" width="14" height="1" fill={P} />
      <rect x="5" y="9" width="2" height="1" fill="#8a6549" />
      {/* under-rim shadow */}
      <rect x="4" y="10" width="14" height="1" fill={PD} />

      {/* cup body */}
      <rect x="4" y="11" width="14" height="7" fill={C} />
      <rect x="4" y="11" width="1" height="7" fill={PD} />
      <rect x="17" y="11" width="1" height="7" fill={PD} />
      <rect x="4" y="18" width="14" height="1" fill={PD} />

      {/* handle */}
      <rect x="18" y="11" width="2" height="1" fill={PD} />
      <rect x="19" y="12" width="1" height="4" fill={PD} />
      <rect x="18" y="16" width="2" height="1" fill={PD} />

      {/* heart on cup */}
      <rect x="9" y="13" width="1" height="1" fill={H} />
      <rect x="11" y="13" width="1" height="1" fill={H} />
      <rect x="13" y="13" width="1" height="1" fill={H} />
      <rect x="8" y="14" width="7" height="1" fill={H} />
      <rect x="9" y="15" width="5" height="1" fill={H} />
      <rect x="10" y="16" width="3" height="1" fill={H} />
      <rect x="11" y="17" width="1" height="1" fill={H} />

      {/* saucer */}
      <rect x="2" y="19" width="20" height="1" fill={PD} />
      <rect x="2" y="20" width="20" height="1" fill={C} />
      <rect x="3" y="21" width="18" height="1" fill={PD} />
    </svg>
  );
}
