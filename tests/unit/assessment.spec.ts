import { expect, test } from "@playwright/test";
import { categorise, coverage, priorities, profile, uncertain, type Answer } from "@/lib/assessment";
import { getPublic, loadAll } from "@/lib/content/loader";
import { toolSchema, type Assessment, type Methodology } from "@/lib/content/schemas";

/** Result rules of the educational self-assessment (Board 10.20.12, knowledge/03). */
const data = () => structuredClone(loadAll("tools")[0].data) as Assessment;

test.describe("self-assessment rules", () => {
  test("a gap outranks a partial practice, which outranks uncertainty", () => {
    const cases: [Answer, Answer, string][] = [
      ["gap", "aligned", "Reported gap"],
      ["partial", "gap", "Reported gap"],
      ["gap", "unknown", "Reported gap"],
      ["partial", "unknown", "Partial practice"],
      ["partial", "na", "Partial practice"],
      ["unknown", "aligned", "Evidence needed"],
      ["unknown", "na", "Evidence needed"],
      ["na", "na", "Not applicable"],
      ["na", "aligned", "Reported consistent"],
      ["aligned", "aligned", "Reported consistent"],
    ];
    for (const [a, b, expected] of cases) {
      expect(categorise([a, b]), `${a} + ${b}`).toBe(expected);
      expect(categorise([b, a]), `${b} + ${a}`).toBe(expected);
    }
  });

  test("unknown, not applicable and unanswered are never counted as gaps", () => {
    for (const a of ["unknown", "na", null] as Answer[]) {
      for (const b of ["unknown", "na", null, "aligned"] as Answer[]) {
        expect(priorities(profile([a, b])), `${a} + ${b}`).toEqual([]);
      }
    }
  });

  test("priorities list gaps before partial practices, each in canonical order", () => {
    const rows = profile(["partial", "aligned", "gap", "unknown", "aligned", "aligned", "partial", "gap", "unknown", "na"]);
    expect(priorities(rows).map((r) => r.index)).toEqual([1, 3, 0]);
    expect(uncertain(rows).map((r) => r.index)).toEqual([1, 4]);
  });

  test("completion and evidence coverage are separate counts", () => {
    expect(coverage(["aligned", "gap", "unknown", "na", null, null])).toEqual({
      total: 6,
      answered: 4,
      unanswered: 2,
      notApplicable: 1,
      unknown: 1,
      applicable: 3,
      supported: 2,
    });
  });
});

test.describe("self-assessment content", () => {
  test("has 16 prompts in the canonical order and no score field", () => {
    const d = data();
    expect(d.interfaces.flatMap((i) => i.prompts)).toHaveLength(16);
    expect(toolSchema.safeParse({ ...d, score: 0 }).success).toBe(false);
    d.interfaces.reverse();
    expect(toolSchema.safeParse(d).success).toBe(false);
  });

  test("examples come from published case studies and name the client", () => {
    const work = getPublic("work");
    const used = data().interfaces.filter((i) => i.project);
    expect(used).toHaveLength(7);
    for (const i of used) {
      const study = work.find((w) => w.slug === i.project);
      expect(study, i.project).toBeDefined();
      expect(i.example).toContain(study!.data.client);
    }
  });

  test("suggests only worksheets and operations the framework really has", () => {
    const framework = loadAll("frameworks").find((e) => e.slug === "connected-growth")!.data as Methodology;
    const tools = framework.tools.items;
    for (const i of data().interfaces) {
      for (const name of i.tools) {
        const tool = tools.find((t) => t.name === name);
        expect(tool, name).toBeDefined();
        expect(i.operations, `${i.name}: ${name}`).toContain(tool!.operation);
      }
    }
  });
});
