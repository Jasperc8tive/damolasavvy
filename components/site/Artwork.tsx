/**
 * Line artwork from Damola's website source package (homepage, About and
 * Selected Work), redrawn as components. Every drawing is a conceptual
 * illustration: it never shows client work, data or results, so it is hidden
 * from assistive technology and its caption says what it is.
 *
 * Colours come from the tokens through the .ds-art classes in platform.css:
 * a = main line, b = quiet line, c = brass line; fills carry an "f" prefix.
 */
import type { ReactNode } from "react";
import { useId } from "react";
import { cn } from "@/lib/cn";

const range = (n: number) => Array.from({ length: n }, (_, i) => i);

function Art({
  box,
  tone,
  grid = 0,
  className,
  children,
}: {
  box: [width: number, height: number];
  /** Omit for a drawing that takes its background from the page. */
  tone?: "dark" | "light";
  /** Size of the faint background grid; 0 for none. */
  grid?: number;
  className?: string;
  children: ReactNode;
}) {
  const id = useId();
  const [w, h] = box;
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      className={cn("ds-art", className)}
      data-tone={tone}
      aria-hidden="true"
      focusable="false"
    >
      {tone ? <rect width={w} height={h} className="bg" /> : null}
      {grid ? (
        <>
          <defs>
            <pattern id={id} width={grid} height={grid} patternUnits="userSpaceOnUse">
              <path d={`M${grid} 0H0V${grid}`} className="grid" />
            </pattern>
          </defs>
          <rect width={w} height={h} fill={`url(#${id})`} />
        </>
      ) : null}
      {children}
    </svg>
  );
}

/** Figure 001: many paths meeting at one point of understanding. */
export function ConnectedField({ tone = "dark", className }: { tone?: "dark" | "light"; className?: string }) {
  return (
    <Art box={[640, 510]} tone={tone} grid={40} className={className}>
      {range(23).map((i) => {
        const y = 42 + i * 19;
        return (
          <path
            key={i}
            d={`M-18 ${y}C178 ${y} 205 255 320 255S496 ${508 - y} 658 ${508 - y}`}
            className={i % 5 ? "b" : "a"}
            strokeWidth={i % 5 ? 0.75 : 1.3}
            opacity={i % 5 ? 0.74 : 0.85}
          />
        );
      })}
      {[57, 83, 125, 171].map((r) => (
        <circle key={r} cx={320} cy={255} r={r} className="a" strokeWidth={0.7} strokeDasharray="3 6" opacity={0.32} />
      ))}
      <path d="M75 385Q220 40 495 145T627 384" className="c" strokeWidth={1.5} />
      <path d="M60 105Q330 20 544 405" className="c" strokeDasharray="4 5" opacity={0.8} />
      {[
        [75, 385],
        [155, 162],
        [495, 145],
        [544, 405],
      ].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r={5} className="fc" />
      ))}
      <circle cx={320} cy={255} r={42} className="a bg" />
      <circle cx={320} cy={255} r={10} className="fc" />
      <path d="M320 211V188M320 299V322M276 255H253M364 255H387" className="a" opacity={0.7} />
    </Art>
  );
}

/** Background of the author plate while there is no approved photograph. */
export function AuthorField() {
  return (
    <Art box={[500, 600]} tone="dark" grid={40}>
      {range(9).map((i) => (
        <circle
          key={i}
          cx={250}
          cy={255}
          r={36 + i * 27}
          className={i % 4 ? "b" : "a"}
          strokeWidth={i % 4 ? 0.75 : 1.1}
          opacity={0.75}
        />
      ))}
      <path d="M20 470Q150 60 480 180" className="c" strokeWidth={1.5} />
      <path d="M40 110Q330 40 440 430" className="c" strokeDasharray="4 5" opacity={0.8} />
      <circle cx={250} cy={255} r={36} className="a bg" />
      <circle cx={250} cy={255} r={9} className="fc" />
    </Art>
  );
}

/** The same field drawn as one wide band. */
export function FieldBand({ className }: { className?: string }) {
  return (
    <Art box={[500, 220]} className={className}>
      {range(17).map((i) => {
        const y = 14 + i * 12;
        return <path key={i} d={`M0 ${y}C150 ${y} 170 110 250 110S350 ${220 - y} 500 ${220 - y}`} className="b" />;
      })}
      <circle cx={250} cy={110} r={30} className="b bg" />
      <circle cx={250} cy={110} r={5} className="fc" />
    </Art>
  );
}

/** Selected Work opening: many signals, one human decision. */
export function DecisionField() {
  return (
    <Art box={[640, 400]} tone="dark" grid={40}>
      {range(23).map((i) => (
        <path
          key={i}
          d={`M0 ${15 + i * 17}C150 ${15 + i * 17} 200 200 320 200S490 ${389 - i * 17} 640 ${389 - i * 17}`}
          className="b"
        />
      ))}
      <circle cx={320} cy={200} r={68} className="a bg" />
      <circle cx={320} cy={200} r={45} className="b" />
      <circle cx={320} cy={200} r={9} className="fc" />
      <path d="M320 132V70H510" className="c" />
      <text x={510} y={60} textAnchor="end" className="t">
        HUMAN DECISION
      </text>
    </Art>
  );
}

/** A connection with a possible gap (Digital Disconnect Theory). */
export function GapDrawing() {
  return (
    <Art box={[640, 112]}>
      <path d="M28 75H270M370 75H612" className="a" strokeWidth={1.2} />
      <path d="M270 75Q320 -10 370 75" className="c" strokeDasharray="4 5" strokeWidth={1.2} />
      <path d="M28 95H612" className="a" opacity={0.15} />
      <circle cx={270} cy={75} r={6} className="fe" />
      <circle cx={370} cy={75} r={6} className="fe" />
      <circle cx={28} cy={75} r={4} className="fa" />
      <circle cx={612} cy={75} r={4} className="fa" />
      <text x={320} y={20} textAnchor="middle" className="t">
        POTENTIAL GAP
      </text>
    </Art>
  );
}

/** Six layers around one centre (Connected Growth Framework). Labels sit clear of their lines. */
export function LayersDrawing() {
  const layers = ["PEOPLE", "VALUE", "STORY", "CONTENT", "SEARCH", "EXPERIENCE"];
  return (
    <Art box={[640, 150]}>
      {layers.map((name, i) => {
        const left = i < 3;
        const x = left ? 55 : 585;
        const y = 30 + (i % 3) * 45;
        return (
          <g key={name}>
            <path d={`M${x} ${y}L320 75`} className="b" />
            <circle cx={x} cy={y} r={5} className="fa" />
            <text
              x={left ? 67 : 573}
              y={i % 3 === 2 ? y + 20 : y - 8}
              textAnchor={left ? "start" : "end"}
              className="t"
            >
              {name}
            </text>
          </g>
        );
      })}
      <circle cx={320} cy={75} r={31} className="a bg" />
      <circle cx={320} cy={75} r={8} className="fc" />
    </Art>
  );
}

/** One icon per intellectual territory, in their canonical order. */
export function TerritoryIcon({ name }: { name: string }) {
  const icons: Record<string, ReactNode> = {
    People: (
      <>
        <circle cx={30} cy={30} r={24} className="b" />
        <circle cx={30} cy={30} r={15} className="b" />
        <circle cx={30} cy={30} r={5} className="fc" />
      </>
    ),
    Value: <path d="M5 12H55M12 24H48M19 36H41M26 48H34" className="b" />,
    Story: (
      <>
        <circle cx={22} cy={30} r={17} className="b" />
        <circle cx={38} cy={30} r={17} className="b" />
        <circle cx={30} cy={30} r={3} className="fc" />
      </>
    ),
    Content: (
      <>
        <path d="M5 10H20L36 30H55M5 50H20L36 30" className="b" />
        <circle cx={36} cy={30} r={3} className="fc" />
      </>
    ),
    Search: (
      <>
        <circle cx={25} cy={25} r={17} className="b" />
        <path d="M37 37L54 54M8 25H42M25 8V42" className="b" />
      </>
    ),
    Experience: (
      <>
        <rect x={5} y={8} width={50} height={44} className="b" />
        <path d="M5 19H55M25 19V52M25 36H55" className="b" />
      </>
    ),
  };
  return (
    <Art box={[60, 60]} className="ds-territory-icon">
      <g strokeWidth={1.4}>{icons[name]}</g>
    </Art>
  );
}

/* ------------------------------------------------------- Selected Work plates */

const blinds = (
  <>
    <rect x={115} y={45} width={410} height={300} className="a" />
    <rect x={131} y={61} width={378} height={268} className="a" />
    <path d="M320 61V329M540 62V255" className="a" />
    {range(13).map((i) => (
      <path
        key={i}
        d={`M131 ${70 + i * 20}H509`}
        className="a"
        strokeWidth={i % 2 ? 2 : 9}
        opacity={i % 2 ? 0.55 : 0.85}
      />
    ))}
    <circle cx={540} cy={260} r={6} className="fc" />
    <path d="M90 358H550M90 354V362M550 354V362" className="c" strokeWidth={1} />
  </>
);

const skirt = (
  <>
    <path d="M235 72Q320 88 405 72L415 112Q320 126 225 112Z" className="a fb" />
    <path d="M225 112L130 325Q320 375 510 325L415 112Z" className="a" />
    {range(9).map((i) => (
      <path key={i} d={`M${235 + i * 21} 117Q${235 + i * 21} 225 ${155 + i * 41} 330`} className="a" opacity={0.7} />
    ))}
    <path d="M420 90H493M510 325H550" className="c" />
  </>
);

const medspa = (
  <>
    {range(3).map((i) => (
      <g key={i}>
        <rect x={85} y={55 + i * 105} width={185} height={76} className="a" />
        <path d={`M105 ${78 + i * 105}H245M105 ${99 + i * 105}H220M270 ${93 + i * 105}H320`} className="a" />
      </g>
    ))}
    <path d="M320 93V303M320 198H365" className="a" />
    <rect x={365} y={145} width={195} height={106} className="a" />
    <circle cx={462} cy={198} r={25} className="a" />
    <path d="M450 198L459 208 476 185" className="c" strokeWidth={4} />
  </>
);

const desk = (
  <>
    <path d="M100 260L260 165 540 220 380 315Z" className="a fb" />
    <path
      d="M100 260V280L380 336 540 240V220M125 285V350M360 333V385M515 254V315M275 172V140L390 168 390 220M275 140L305 121 418 150 390 168M418 150V200M260 165V110L180 94 180 145M180 94L205 80 285 95 260 110"
      className="a"
    />
    <path d="M190 270L290 210 400 232 300 290Z" className="c" />
  </>
);

const apartments = (
  <>
    <rect x={90} y={85} width={460} height={270} className="a" />
    <path d="M90 105L320 24 550 105M320 85V355M90 205H550" className="a" />
    <rect x={110} y={225} width={180} height={110} className="a" />
    <rect x={340} y={225} width={190} height={110} className="a" />
    <rect x={140} y={125} width={120} height={60} className="a" />
    <rect x={380} y={125} width={120} height={60} className="a" />
    <path d="M420 225V335" className="a" />
    <circle cx={410} cy={280} r={5} className="fc" />
  </>
);

const courses = (
  <>
    <rect x={145} y={40} width={350} height={64} className="a" />
    <circle cx={177} cy={72} r={12} className="a" />
    <path d="M185 80L197 92M215 72H465M320 104V150M125 150H515M125 150V195M320 150V195M515 150V195" className="a" />
    {[55, 250, 445].map((x) => (
      <g key={x}>
        <rect x={x} y={195} width={140} height={112} className="a" />
        <path d={`M${x + 15} 223H${x + 125}M${x + 15} 244H${x + 110}`} className="a" />
        <circle cx={x + 70} cy={280} r={5} className="fc" />
      </g>
    ))}
  </>
);

/* The package has no drawing for the next three projects. They follow the same line style. */
const bottle = (
  <>
    <rect x={278} y={50} width={84} height={52} className="a fb" />
    <path
      d="M292 102V124H348V102M232 124H408Q424 124 424 140V332Q424 348 408 348H232Q216 348 216 332V140Q216 124 232 124Z"
      className="a"
    />
    <path d="M234 190H406M234 330H406M234 190V330M406 190V330" className="a" opacity={0.6} />
    {range(6).map((i) => (
      <path key={i} d={`M234 ${212 + i * 20}H406`} className="a" strokeWidth={1} opacity={0.45} />
    ))}
    <circle cx={320} cy={260} r={30} className="a bg" />
    <circle cx={320} cy={260} r={6} className="fc" />
    <path d="M450 124V348M442 124H458M442 348H458" className="c" strokeWidth={1} />
  </>
);

const shelves = (
  <>
    <rect x={100} y={50} width={440} height={300} className="a" />
    <path d="M100 150H540M100 250H540" className="a" />
    {range(3).flatMap((row) =>
      range(12).map((i) => {
        const h = [72, 60, 80, 66][(i + row * 3) % 4];
        const gap = (i + row) % 7 === 5;
        return gap ? null : (
          <rect
            key={`${row}-${i}`}
            x={118 + i * 34}
            y={150 + row * 100 - h}
            width={24}
            height={h}
            className={(i + row) % 3 ? "a" : "a fb"}
          />
        );
      }),
    )}
    <path d="M300 92Q420 10 478 176" className="c" strokeDasharray="4 5" />
    <circle cx={300} cy={92} r={5} className="fc" />
    <circle cx={478} cy={176} r={5} className="fc" />
  </>
);

const room = (
  <>
    <path d="M110 60H530V340H110ZM330 60V190M330 250V340M110 230H210M270 230H330" className="a" strokeWidth={3} />
    <path d="M330 190A60 60 0 0 1 390 250H330" className="a" strokeWidth={1} opacity={0.7} />
    <rect x={136} y={86} width={120} height={44} className="a fb" />
    <rect x={160} y={152} width={72} height={40} className="a" />
    <rect x={392} y={92} width={108} height={76} className="a fb" />
    <path d="M392 116H500" className="a" />
    <circle cx={446} cy={284} r={30} className="a" />
    {[
      [446, 240],
      [446, 328],
      [402, 284],
      [490, 284],
    ].map(([x, y]) => (
      <circle key={`${x}-${y}`} cx={x} cy={y} r={7} className="a" />
    ))}
    <rect x={136} y={262} width={150} height={52} className="a" />
    <path d="M110 364H530M110 358V370M530 358V370" className="c" strokeWidth={1} />
    <circle cx={330} cy={220} r={5} className="fc" />
  </>
);

/* A gallery wall under one lamp. */
const gallery = (
  <>
    <path d="M60 340H580" className="a" />
    <rect x={90} y={120} width={110} height={150} className="a" />
    <rect x={102} y={132} width={86} height={126} className="a" strokeWidth={1} opacity={0.6} />
    <rect x={240} y={80} width={170} height={200} className="a fb" />
    <rect x={254} y={94} width={142} height={172} className="a" strokeWidth={1} opacity={0.6} />
    <path d="M325 232C286 206 276 176 296 164C310 156 322 166 325 178C328 166 340 156 354 164C374 176 364 206 325 232Z" className="c" />
    <rect x={450} y={96} width={100} height={76} className="a" />
    <rect x={450} y={196} width={100} height={84} className="a" />
    <path d="M325 24V44M305 60Q325 34 345 60Z" className="a" />
    <circle cx={325} cy={64} r={4} className="fc" />
  </>
);

type Plate = { tone: "dark" | "light"; drawing: ReactNode };

/** Keyed by case-study slug, in the order the work is shown. */
const PLATES: Record<string, Plate> = {
  "total-blinds": { tone: "dark", drawing: blinds },
  skirttique: { tone: "light", drawing: skirt },
  rj4: { tone: "dark", drawing: bottle },
  campusshelf: { tone: "light", drawing: shelves },
  "interior-specifics": { tone: "dark", drawing: room },
  "rj4-medspa": { tone: "light", drawing: medspa },
  restination: { tone: "dark", drawing: apartments },
  offisdesign: { tone: "light", drawing: desk },
  "zyonel-academy": { tone: "dark", drawing: courses },
  "logos-and-heart": { tone: "light", drawing: gallery },
};

const ORDER = Object.keys(PLATES);

/** Puts case studies in display order; any without a plate go last. */
export function byPlate<T extends { slug: string }>(items: T[]): T[] {
  const place = (slug: string) => (ORDER.includes(slug) ? ORDER.indexOf(slug) : ORDER.length);
  return [...items].sort((a, b) => place(a.slug) - place(b.slug));
}

/** The drawing for one case study. A project without its own gets the field. */
export function WorkPlate({ slug }: { slug: string }) {
  const plate = PLATES[slug];
  if (!plate) return <DecisionField />;
  return (
    <Art box={[640, 400]} tone={plate.tone} grid={40}>
      <g strokeWidth={2}>{plate.drawing}</g>
    </Art>
  );
}

/**
 * One case study's drawing as a thin sheet lying in isometric view, for the
 * stack that opens /work/. 367 by 219 units, its top corner at (0, 0).
 */
export function WorkSheet({ slug }: { slug: string }) {
  const plate = PLATES[slug];
  return (
    <g className="ds-sheet-art" data-tone={plate?.tone ?? "dark"}>
      <path d="M-141.4 81.6L84.8 212.2 226.2 130.6V137.6L84.8 219.2 -141.4 88.6Z" className="a bg" />
      <g transform="matrix(.3535 .204 -.3535 .204 0 0)">
        <rect width={640} height={400} className="a bg" strokeWidth={2} />
        <g strokeWidth={2.4}>{plate?.drawing}</g>
      </g>
    </g>
  );
}

/**
 * Openings of the Research, theory, framework and self-assessment pages: the
 * same field converging, interrupted or reconnected. `callout` names the point.
 */
export function SystemField({ state, callout }: { state: "open" | "broken" | "restored"; callout?: string }) {
  const broken = state === "broken";
  return (
    <Art box={[640, 420]} tone="dark" grid={32}>
      {range(21).map((i) => {
        const y = 20 + i * 19;
        const end = 420 - y;
        const d = broken
          ? `M0 ${y}C150 ${y} 205 210 288 210M352 210C435 210 490 ${end} 640 ${end}`
          : `M0 ${y}C160 ${y} 200 210 320 210S480 ${end} 640 ${end}`;
        return <path key={i} d={d} className={i % 5 ? "b" : "a"} strokeWidth={i % 5 ? 0.8 : 1.1} opacity={0.8} />;
      })}
      {broken ? (
        <>
          <circle cx={320} cy={210} r={72} className="a" strokeDasharray="4 5" />
          <path d="M288 210H352" className="c" strokeDasharray="3 5" />
          <circle cx={288} cy={210} r={7} className="fe" />
          <circle cx={352} cy={210} r={7} className="fe" />
        </>
      ) : (
        <>
          <circle cx={320} cy={210} r={72} className="a bg" />
          <circle cx={320} cy={210} r={48} className="b" />
          <circle cx={320} cy={210} r={24} className={state === "restored" ? "c" : "b"} />
          <circle cx={320} cy={210} r={8} className="fc" />
        </>
      )}
      {callout ? (
        <>
          <path d="M320 138V72H500" className="c" />
          <text x={500} y={60} textAnchor="end" className="t">
            {callout}
          </text>
        </>
      ) : null}
    </Art>
  );
}

/** A hypothetical situation: what the customer needs and what the business answers. */
export function ScenarioDrawing() {
  return (
    <Art box={[480, 290]} tone="dark" grid={24}>
      <rect x={28} y={72} width={160} height={146} className="a bg" />
      <rect x={292} y={72} width={160} height={146} className="a bg" />
      <path d="M188 145H216M264 145H292" className="a" />
      <path d="M216 145Q240 108 264 145" className="c" strokeDasharray="4 5" />
      <circle cx={216} cy={145} r={5} className="fe" />
      <circle cx={264} cy={145} r={5} className="fe" />
      {[
        [108, "CUSTOMER", "NEED"],
        [372, "BUSINESS", "RESPONSE"],
      ].map(([x, first, second]) => (
        <text key={x} x={x} y={140} textAnchor="middle" className="t">
          {first}
          <tspan x={x} dy={22}>
            {second}
          </tspan>
        </text>
      ))}
    </Art>
  );
}

/** Four blocks on a line; the brass point moves along with the worksheet's place in the set. */
export function ToolGlyph({ index }: { index: number }) {
  return (
    <Art box={[190, 62]} className="ds-tool-glyph">
      {[6, 14, 20, 8].map((y, i) => (
        <rect key={i} x={10 + i * 44} y={y} width={34} height={34} className="a" />
      ))}
      <path d="M2 56H188" className="b" />
      <circle cx={14 + index * 20} cy={56} r={4} className="fc" />
    </Art>
  );
}

/* ---------------------------------------------- Think, Learn, Apply and cards */

export type HubMotif = "field" | "layers" | "plan" | "gap" | "overlap" | "loop";

const layerBox = (name: string, i: number) => {
  const x = 84 + (i % 3) * 164;
  const y = 96 + Math.floor(i / 3) * 124;
  const light = i === 0 || i === 5;
  return (
    <g key={name}>
      <rect x={x} y={y} width={144} height={74} rx={3} className={light ? "fa" : "a fb"} />
      <text x={x + 72} y={y + 42} textAnchor="middle" className={light ? "t on-light" : "t"}>
        {name}
      </text>
    </g>
  );
};

const MOTIF_DRAWINGS: Record<HubMotif, ReactNode> = {
  field: (
    <>
      {range(17).map((i) => (
        <path
          key={i}
          d={`M0 ${48 + i * 19}C170 ${48 + i * 19} 210 200 320 200S470 ${352 - i * 19} 640 ${352 - i * 19}`}
          className={i % 4 ? "b" : "a"}
          strokeWidth={1.2}
        />
      ))}
      <circle cx={320} cy={200} r={50} className="a bg" />
      <circle cx={320} cy={200} r={9} className="fc" />
    </>
  ),
  layers: (
    <>
      <path d="M228 133H248M392 133H412M228 257H248M392 257H412M156 170V220M484 170V220" className="c" strokeDasharray="5 5" />
      {["PEOPLE", "VALUE", "STORY", "CONTENT", "SEARCH", "EXPERIENCE"].map(layerBox)}
    </>
  ),
  plan: (
    <>
      <path d="M280 150H330M280 284H330M430 180V214" className="a" />
      <rect x={100} y={90} width={180} height={124} className="a fb" />
      <rect x={330} y={90} width={210} height={90} className="fa" />
      <rect x={100} y={254} width={180} height={56} className="fc" />
      <rect x={330} y={214} width={210} height={96} className="a fb" />
      <circle cx={305} cy={150} r={7} className="fc" />
    </>
  ),
  gap: (
    <>
      <path d="M50 210H270M370 210H590" className="a" strokeWidth={2} />
      <path d="M270 210Q320 70 370 210" className="c" strokeDasharray="5 6" strokeWidth={1.6} />
      <circle cx={270} cy={210} r={9} className="fe" />
      <circle cx={370} cy={210} r={9} className="fe" />
    </>
  ),
  overlap: (
    <>
      <circle cx={255} cy={200} r={122} className="a" />
      <circle cx={385} cy={200} r={122} className="a" />
      <circle cx={255} cy={200} r={96} className="b" />
      <circle cx={385} cy={200} r={96} className="b" />
      <circle cx={320} cy={200} r={9} className="fc" />
    </>
  ),
  loop: (
    <>
      <circle cx={320} cy={200} r={118} className="a" />
      <circle cx={320} cy={200} r={64} className="b" strokeDasharray="4 6" />
      {[
        [320, 82],
        [438, 200],
        [320, 318],
        [202, 200],
      ].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={12} className="fa" />
      ))}
      <circle cx={320} cy={200} r={9} className="fc" />
    </>
  ),
};

/** Dark drawing for a pathway page or card. */
export function HubDrawing({ motif }: { motif: HubMotif }) {
  return (
    <Art box={[640, 400]} tone="dark" grid={motif === "plan" ? 40 : 0}>
      {MOTIF_DRAWINGS[motif]}
    </Art>
  );
}
