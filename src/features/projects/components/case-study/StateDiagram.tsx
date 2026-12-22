import type { StateMachine, StateTransition } from "../../types/caseStudy.types";

/**
 * State diagram drawn as an SVG from positions given in the data. The drawing
 * is shown from md up and hidden from assistive technology; the same
 * transitions are written out as a list for phones and screen readers.
 */

const WIDTH = 760;
const NODE = { w: 130, h: 44 };

const Arrow = ({ points }: { points: [number, number][] }) => {
  const [x, y] = points[points.length - 1];
  const [px, py] = points[points.length - 2];
  const angle = (Math.atan2(y - py, x - px) * 180) / Math.PI;
  return (
    <g className="text-primary">
      <polyline points={points.map((p) => p.join(",")).join(" ")} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinejoin="round" />
      <path d="M0,0 L-9,-4.5 L-9,4.5 Z" fill="currentColor" transform={`translate(${x} ${y}) rotate(${angle})`} />
    </g>
  );
};

const Label = ({ at }: { at: NonNullable<StateTransition["drawn"]> }) => (
  <text textAnchor={at.anchor ?? "middle"} className="fill-muted-foreground text-[12.5px]">
    {at.lines.map((line, i) => (
      <tspan key={line} x={at.x} y={at.y + i * 15}>
        {line}
      </tspan>
    ))}
  </text>
);

export const StateDiagram = ({ machine }: { machine: StateMachine }) => {
  const { states, group, transitions, height } = machine;
  const known = new Set([...states.map((s) => s.name), group.label]);
  for (const t of transitions)
    for (const name of [t.from, t.to]) if (!known.has(name)) throw new Error(`State diagram "${machine.title}": unknown state "${name}"`);

  return (
    <figure className="rounded-md border bg-card p-4 sm:p-6">
      <figcaption className="sr-only">{machine.title}, every transition</figcaption>

      <svg viewBox={`0 0 ${WIDTH} ${height}`} aria-hidden="true" className="hidden w-full md:block">
        <rect x={group.x} y={group.y} width={group.w} height={group.h} rx={8} strokeDasharray="4 4" className="fill-background stroke-border" strokeWidth={1.5} />
        <text x={group.x + group.w - 10} y={group.y + 16} textAnchor="end" className="fill-muted-foreground font-mono text-[11px]">
          {group.label}
        </text>

        {states.map(
          (s) =>
            s.start && (
              <g key={s.name}>
                <circle cx={s.x} cy={14} r={5} className="fill-foreground" />
                <Arrow points={[[s.x, 19], [s.x, s.y - NODE.h / 2]]} />
                <text x={s.x + 13} y={18} className="fill-muted-foreground text-[12.5px]">
                  {s.start}
                </text>
              </g>
            ),
        )}
        {transitions.map((t) => (
          <g key={`${t.from}-${t.to}-${t.label}`}>
            <Arrow points={t.points} />
            {t.drawn && <Label at={t.drawn} />}
          </g>
        ))}
        {states.map((s) => (
          <g key={s.name}>
            <rect
              x={s.x - NODE.w / 2}
              y={s.y - NODE.h / 2}
              width={NODE.w}
              height={NODE.h}
              rx={s.end ? NODE.h / 2 : 5}
              strokeWidth={1.5}
              className={s.end ? "fill-secondary stroke-foreground" : "fill-card stroke-primary/50"}
            />
            <text x={s.x} y={s.y + 5} textAnchor="middle" className="fill-foreground text-[14px] font-semibold">
              {s.name}
            </text>
          </g>
        ))}
      </svg>

      <ol className="space-y-3 md:sr-only">
        {states.map(
          (s) =>
            s.start && (
              <li key={s.name}>
                <p className="font-mono text-[12px] text-muted-foreground">Start <span aria-hidden="true">→</span><span className="sr-only">to</span> {s.name}</p>
                <p className="text-[15px] leading-snug">{s.start}</p>
              </li>
            ),
        )}
        {transitions.map((t) => (
          <li key={`${t.from}-${t.to}-${t.label}`}>
            <p className="font-mono text-[12px] text-muted-foreground">
              {t.from} <span aria-hidden="true">→</span><span className="sr-only">to</span> {t.to}
            </p>
            <p className="text-[15px] leading-snug">{t.label}</p>
          </li>
        ))}
      </ol>
    </figure>
  );
};
