/* eslint-disable @typescript-eslint/restrict-template-expressions */
/* eslint-disable @typescript-eslint/no-base-to-string */
import { Context, init, Solver, Bool, Expr, Arith } from 'z3-solver';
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

interface Found {
    rule: Rule;
    pos: Coord;
}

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
        if ( 'idA' in rule) {
            ruleIds.add(rule.idA);
        }
        if ( 'idB' in rule) {
            ruleIds.add(rule.idB);
        }
    }

    const { Context } = await init();
    const ctx = new Context('main');
    const solver = new ctx.Solver();

    const constraints : Record<string, [Arith, Arith]> = {}

    for (const id of ruleIds) {

        const x = ctx.Int.const(`${id}_x`);
        const y = ctx.Int.const(`${id}_y`);

        constraints[id] = [x,y];
    }

    for (const rule of rules) {
        if ('pos' in rule) {
            solver.add(constraints[rule.id][0].eq(rule.pos.x));
            solver.add(constraints[rule.id][1].eq(rule.pos.y));
        }
        else if ('offset' in rule) {
            solver.add(constraints[rule.id][0].eq(constraints[rule.idA][0].add(rule.offset.x) ));
            solver.add(constraints[rule.id][1].eq(constraints[rule.idA][1].add(rule.offset.y) ));
        }
        else if ('idB' in rule) {
            solver.add(constraints[rule.id][0].eq((constraints[rule.idA][0].add(constraints[rule.idB][0])).div(2) ));
            solver.add(constraints[rule.id][1].eq((constraints[rule.idA][1].add(constraints[rule.idB][1])).div(2) ));
        }
    }

    solver.add(constraints['X'][0].neq(14134));

    if ((await solver.check()) === 'sat') {
        let model = solver.model();
        //console.log(`${model.eval(constraints[`B`][0], true)}, ${model.eval(constraints[`B`][1], true)}`)
        console.log(`${model.eval(constraints['SHOVEL'][0], true)}, ${model.eval(constraints['SHOVEL'][1], true)}`)
        console.log(`${model.eval(constraints['X'][0])}, ${model.eval(constraints['X'][1])}`)
        const g = 56;

        do {
            model = solver.model();
            const x = Number( `${model.eval(constraints['X'][0])}`);
            console.log(`${x}`);
            solver.add(constraints['X'][0].neq(x));
        } while ((await solver.check()) === 'sat')
    }

    /*
    const grid : any[][] = Array.from({ length: width }, () => Array.from({ length: height }, () => null));

    for (let r = 0; r < height; r++) {
        for (let c = 0; c < width; c++) {
            // Create a boolean variable for each cell in the grid
            grid[c][r] = ctx.Bool.const(`cell_${c}_${r}`);
        }
    }
    return { width, height, grid, solver, ctx };
    */
}
