/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */

// Slightly cheated on this one.
// Got a minimal problematic example from Reddit:
// ```
//     A is at 0,0
//     D is at 2,0
//     A is between B and C
//     D is between B and E
//     C is between D and E
// ```
// That failed here. Asked google why, it said "maybe you're using Int instead of Real". That fixed it.

// Typescript hates this file, and I'm not sure why

import { init, Arith, RatNum } from 'z3-solver';
import fs from 'node:fs/promises';

interface Coord {
    x: number;
    y: number;
}

interface At {
    id: string;
    pos: Coord;
}

interface Between {
    id: string;
    idA: string;
    idB: string;
}

interface Offset {
    id: string;
    idA: string;
    offset: Coord;
}

type Rule = At | Between | Offset;

function parseLine(line: string): Rule {
    let match: RegExpMatchArray | null;
    // BWG is at 15008,13926
    if ((match = line.match(/^(.*) is at (\d+),(\d+)$/))) {
        return { id: match[1], pos: { x: Number(match[2]), y: Number(match[3]) } };
    }
    // MC is between GCSW and JM
    else if ((match = line.match(/^(.+) is between (.+) and (.+)$/))) {
        return { id: match[1], idA: match[2], idB: match[3] };
    }
    // ND is -193,-193 from PDMWH
    else if ((match = line.match(/^(.+) is ([-+]\d+),([-+]\d+) from (.+)$/))) {
        return { id: match[1], offset: { x: Number(match[2]), y: Number(match[3]) }, idA: match[4] };
    }

    throw new Error('Unknown line: ' + line);
}

export async function run() {
    const lines = (await fs.readFile('./src/2026/inputs/day7.txt', 'utf-8')).split('\r\n').map((l) => l.trim());
    const rules = lines.map((l) => ({ ...parseLine(l), line: l }));

    const ruleIds = new Set<string>(rules.map((r) => r.id));
    for (const rule of rules) {
        if ('idA' in rule) {
            ruleIds.add(rule.idA);
        }
        if ('idB' in rule) {
            ruleIds.add(rule.idB);
        }
    }

    const { Context } = await init();
    const ctx = Context('main');
    const solver = new ctx.Solver();

    const constraints: Record<string, [Arith, Arith]> = {};

    for (const id of ruleIds) {
        // Even z3 didn't find a unique solution at first because I used Int instead of Real.
        // I _assume_ the integer math is causing it to pick bad midpoints sometimes,
        // even though all positions are integers.
        // Even removing the divide from the constraint didn't help - then it just hung

        const x = ctx.Real.const(`${id}_x`);
        const y = ctx.Real.const(`${id}_y`);

        constraints[id] = [x, y];
    }

    for (const rule of rules) {
        if ('pos' in rule) {
            solver.add(constraints[rule.id][0].eq(rule.pos.x));
            solver.add(constraints[rule.id][1].eq(rule.pos.y));
        } else if ('offset' in rule) {
            solver.add(constraints[rule.id][0].eq(constraints[rule.idA][0].add(rule.offset.x)));
            solver.add(constraints[rule.id][1].eq(constraints[rule.idA][1].add(rule.offset.y)));
        } else if ('idB' in rule) {
            solver.add(constraints[rule.id][0].eq(constraints[rule.idA][0].add(constraints[rule.idB][0]).div(2)));
            solver.add(constraints[rule.id][1].eq(constraints[rule.idA][1].add(constraints[rule.idB][1]).div(2)));
        }
    }

    if ((await solver.check()) === 'sat') {
        const model = solver.model();
        // console.log(`${model.eval(constraints[`B`][0], true)}, ${model.eval(constraints[`B`][1], true)}`)
        // console.log(`${model.eval(constraints['SHOVEL'][0], true)}, ${model.eval(constraints['SHOVEL'][1], true)}`)
        // console.log(`${model.eval(constraints['X'][0])}, ${model.eval(constraints['X'][1])}`)
        // console.log(`${model.eval(constraints['B'][0]).asNumber()}, ${model.eval(constraints['B'][1]).asNumber()}`)
        console.log(`${(model.eval(constraints['X'][0]) as RatNum).asNumber()}, ${(model.eval(constraints['X'][1]) as RatNum).asNumber()}`);
        // console.log(`${model}`)
    }
}
