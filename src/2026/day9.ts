// Definitely did a lot of Googling for part 2, because I'm not super familiar with z3.
// Included some chatting with AI, but mainly around perf and syntax: no broad solutioning.
// z3 may have been a bad choice, but I don't see an algorithm that'd solve it right now...

import fs from 'node:fs/promises';
import { init, Bool, BitVec } from 'z3-solver';

type Cell = 'F' | 'L' | 'J' | '7' | '|' | '-' | '#' | '.';

function getCell(x: number, y: number, grid: Cell[][]) {
    if (x < 0) return null;
    if (x >= grid[0].length) return null;
    if (y < 0) return null;
    if (y >= grid.length) return null;
    return grid[y][x];
}

/*
| takes 2 microseconds to print.
- takes 3 microseconds to print.
F takes 5 microseconds to print.
7 takes 7 microseconds to print.
L takes 11 microseconds to print.
J takes 13 microseconds to print.
*/
const timing: Record<Cell, number> = {
    '|': 2,
    '-': 3,
    F: 5,
    '7': 7,
    L: 11,
    J: 13,
    '#': -1,
    '.': -1
};

function print(grid: Cell[][]) {
    for (const l of grid) {
        console.log(l.join(''));
    }
}

function getTime(grid: Cell[][]) {
    let time = 0;
    for (let y = 0; y < grid.length; ++y) {
        for (let x = 0; x < grid[0].length; ++x) {
            const cell = getCell(x, y, grid)!;
            const cellTime = timing[cell];
            if (cellTime > 0) {
                const cost = cellTime * (1 + 1000 * x + y);
                // console.log(`${x},${y} ${cell} ${cellTime} ${cost}`);
                time += cost;
            }
        }
    }

    return time;
}

export async function runA(): Promise<Cell[][]> {
    const data = (await fs.readFile('./src/2026/inputs/day9.txt', 'utf-8')).split('\r\n').map((l) => l.trim());
    const grid = data.map((l) => [...l]) as Cell[][];

    let found: number;
    do {
        found = 0;
        for (let y = 0; y < grid.length; ++y) {
            for (let x = 0; x < grid[0].length; ++x) {
                const cell = getCell(x, y, grid)!;
                if (cell === '.') {
                    const left = getCell(x - 1, y, grid);
                    const right = getCell(x + 1, y, grid);
                    const up = getCell(x, y - 1, grid);
                    const down = getCell(x, y + 1, grid);

                    let leftConn = left === 'F' || left === 'L' || left === '-'; // || left === '.';
                    let rightConn = right === '7' || right === 'J' || right === '-'; // || right === '.';
                    let upConn = up === '7' || up === 'F' || up === '|'; // || up === '.';
                    let downConn = down === 'J' || down === 'L' || down === '|'; // || down === '.';

                    const maybeLeftConn = left === '.';
                    const maybeRightConn = right === '.';
                    const maybeUpConn = up === '.';
                    const maybeDownConn = down === '.';

                    const definite = [downConn, leftConn, rightConn, upConn];
                    // const maybe = [maybeDownConn, maybeLeftConn, maybeRightConn, maybeUpConn];

                    if (definite.filter((d) => d).length < 2) {
                        leftConn ||= maybeLeftConn;
                        rightConn ||= maybeRightConn;
                        upConn ||= maybeUpConn;
                        downConn ||= maybeDownConn;
                    }

                    if (leftConn && upConn && !rightConn && !downConn) {
                        grid[y][x] = 'J';
                        ++found;
                    } else if (leftConn && downConn && !rightConn && !upConn) {
                        grid[y][x] = '7';
                        ++found;
                    } else if (leftConn && rightConn && !downConn && !upConn) {
                        grid[y][x] = '-';
                        ++found;
                    } else if (rightConn && upConn && !leftConn && !downConn) {
                        grid[y][x] = 'L';
                        ++found;
                    } else if (rightConn && downConn && !leftConn && !upConn) {
                        grid[y][x] = 'F';
                        ++found;
                    } else if (upConn && downConn && !leftConn && !rightConn) {
                        grid[y][x] = '|';
                        ++found;
                    }
                }
            }
        }
    } while (found > 0);

    let time = 0;
    for (let y = 0; y < grid.length; ++y) {
        for (let x = 0; x < grid[0].length; ++x) {
            const cell = getCell(x, y, grid)!;
            const cellTime = timing[cell];
            if (cellTime > 0) {
                const cost = cellTime * (1 + 1000 * x + y);
                // console.log(`${x},${y} ${cell} ${cellTime} ${cost}`);
                time += cost;
            }
        }
    }

    print(grid);
    console.log(time);

    return grid;
}

export async function runB(): Promise<void> {
    const grid = await runA();

    // Huh.

    /*
    F    -    7    #    F    7
    L    [7-] .    .    [LJ] [|J]
    F    .    .    J    F    [7J]
    L    .    .    7    [L|] .
    F    [J-] .    .    .    [|7]
    L    -    J    #    L    J
    */

    // I don't want to use Z3 again.

    // I think I'm going to use Z3 again.

    const { Z3, Context } = await init();
    Z3.global_param_set('verbose', '10');
    // Z3.global_param_set('parallel.enable', 'true');
    // Z3.global_param_set('parallel.threads.max', '8');

    const ctx = Context('main');
    const solver = new ctx.Solver();

    // solver.set('smt.arith.solver', 2);

    const distances: BitVec[][] = Array.from({ length: grid.length }, () =>
        Array.from({ length: grid[0].length }, () => ctx.BitVec.val(1, 16))
    );
    const bools = Array.from({ length: grid.length }, (y) =>
        Array.from({ length: grid[0].length }, () => ({ d: ctx.Bool.val(false), r: ctx.Bool.val(false) }))
    );

    for (let y = 0; y < bools.length; ++y) {
        for (let x = 0; x < bools[0].length; ++x) {
            bools[y][x] = {
                d: ctx.Bool.const(`B_${x}_${y}_d`),
                r: ctx.Bool.const(`B_${x}_${y}_r`)
            };
            distances[y][x] = ctx.BitVec.const(`BV_${x}_${y}`, 16);
        }
    }

    for (let y = 0; y < bools.length; ++y) {
        for (let x = 0; x < bools[0].length; ++x) {
            switch (grid[y][x]) {
                case '.':
                    {
                        // Each unknown will only have 2 'true' values
                        // const vals = Object.values(bools[y][x]).map((b) => ctx.If(b, ctx.Int.val(1), ctx.Int.val(0)));
                        // solver.add(ctx.Sum(...vals).eq(2));
                        const b: [Bool, ...Bool[]] = [bools[y][x].r, bools[y][x].d];
                        if (x > 0) {
                            b.push(bools[y][x - 1].r);
                        }
                        if (y > 0) {
                            b.push(bools[y - 1][x].d);
                        }
                        solver.add(ctx.PbEq(b, Array.from(b, () => 1) as [number, ...number[]], 2));
                    }
                    break;
                case '#':
                    // No connections
                    if (x > 0) {
                        solver.add(bools[y][x - 1].r.eq(false));
                    }
                    if (y > 0) {
                        solver.add(bools[y - 1][x].d.eq(false));
                    }
                    solver.add(bools[y][x].d.eq(false));
                    solver.add(bools[y][x].r.eq(false));
                    break;
                case '-':
                    if (x > 0) {
                        solver.add(bools[y][x - 1].r.eq(true));
                    }
                    if (y > 0) {
                        solver.add(bools[y - 1][x].d.eq(false));
                    }
                    solver.add(bools[y][x].d.eq(false));
                    solver.add(bools[y][x].r.eq(true));
                    break;
                case '7':
                    if (x > 0) {
                        solver.add(bools[y][x - 1].r.eq(true));
                    }
                    if (y > 0) {
                        solver.add(bools[y - 1][x].d.eq(false));
                    }
                    solver.add(bools[y][x].d.eq(true));
                    solver.add(bools[y][x].r.eq(false));
                    break;
                case 'F':
                    if (x > 0) {
                        solver.add(bools[y][x - 1].r.eq(false));
                    }
                    if (y > 0) {
                        solver.add(bools[y - 1][x].d.eq(false));
                    }
                    solver.add(bools[y][x].d.eq(true));
                    solver.add(bools[y][x].r.eq(true));
                    break;
                case 'J':
                    if (x > 0) {
                        solver.add(bools[y][x - 1].r.eq(true));
                    }
                    if (y > 0) {
                        solver.add(bools[y - 1][x].d.eq(true));
                    }
                    solver.add(bools[y][x].d.eq(false));
                    solver.add(bools[y][x].r.eq(false));
                    break;
                case 'L':
                    if (x > 0) {
                        solver.add(bools[y][x - 1].r.eq(false));
                    }
                    if (y > 0) {
                        solver.add(bools[y - 1][x].d.eq(true));
                    }
                    solver.add(bools[y][x].d.eq(false));
                    solver.add(bools[y][x].r.eq(true));
                    break;
                case '|':
                    if (x > 0) {
                        solver.add(bools[y][x - 1].r.eq(false));
                    }
                    if (y > 0) {
                        solver.add(bools[y - 1][x].d.eq(true));
                    }
                    solver.add(bools[y][x].d.eq(true));
                    solver.add(bools[y][x].r.eq(false));
                    break;
            }

            // Can't connect off the edges
            if (x === bools[0].length - 1) {
                solver.add(bools[y][x].r.eq(false));
            }
            if (y === distances.length - 1) {
                solver.add(bools[y][x].d.eq(false));
            }
        }
    }

    const validPositionCount = grid.length * grid[0].length - grid.flatMap((g) => g).filter((c) => c === '#').length;

    for (let y = 0; y < distances.length; ++y) {
        for (let x = 0; x < distances[0].length; ++x) {
            // Upper left corner is the seed for all distance values.
            // Idea is that everything connected will have a "distance to seed" value.

            if (x === 1 && y === 0) {
                solver.add(distances[y][x].eq(ctx.BitVec.val(0, 16)));

                solver.add(
                    ctx.Or(
                        ctx.And(bools[y][x - 1].r, distances[y][x - 1].eq(ctx.BitVec.val(validPositionCount - 1, 16))),
                        ctx.And(bools[y][x].r, distances[y][x + 1].eq(ctx.BitVec.val(validPositionCount - 1, 16))),
                        ctx.And(bools[y][x].d, distances[y + 1][x].eq(ctx.BitVec.val(validPositionCount - 1, 16)))
                    )
                );
            } else if (grid[y][x] !== '#') {
                solver.add(distances[y][x].uge(1));
                //solver.add(distances[y][x].lt(grid.length * grid[0].length));
                const constraints = [];
                if (x > 0) {
                    constraints.push(ctx.And(bools[y][x - 1].r, distances[y][x].eq(distances[y][x - 1].add(1))));
                }
                if (y > 0) {
                    constraints.push(ctx.And(bools[y - 1][x].d, distances[y][x].eq(distances[y - 1][x].add(1))));
                }
                if (x < distances[0].length - 1) {
                    constraints.push(ctx.And(bools[y][x].r, distances[y][x].eq(distances[y][x + 1].add(1))));
                }
                if (y < distances.length - 1) {
                    constraints.push(ctx.And(bools[y][x].d, distances[y][x].eq(distances[y + 1][x].add(1))));
                }

                if (constraints.length > 0) {
                    solver.add(ctx.Or(...constraints));
                }
            }
        }
    }

    // Ended up writing the state to a file, and using the native version to solve it...
    await fs.writeFile('./src/2026/inputs/day9_stmlib2.txt', solver.toSmtlib2());
    // Used cmd: `z3.exe -smt2 -model verbose=10 .\src\2026\inputs\day9_stmlib2.txt > log.txt
    // ... So anything beyond here didn't get used for the final result

    const check = await solver.check();
    console.log(check);
    if (check === 'sat') {
        // we did it?
        const model = solver.model();

        const newGrid: Cell[][] = [];
        for (let y = 0; y < bools.length; ++y) {
            let str = '';
            for (let x = 0; x < bools[0].length; ++x) {
                const vals = {
                    u: (y > 0 && model.eval(bools[y - 1][x].d).toString()) === 'true',
                    l: (x > 0 && model.eval(bools[y][x - 1].r).toString()) === 'true',
                    d: model.eval(bools[y][x].d).toString() === 'true',
                    r: model.eval(bools[y][x].r).toString() === 'true'
                };

                // console.log(`${model.eval(bools[y][x].u)}`);

                if (vals.u && vals.l) str += 'J';
                if (vals.u && vals.r) str += 'L';
                if (vals.d && vals.l) str += '7';
                if (vals.d && vals.r) str += 'F';
                if (vals.u && vals.d) str += '|';
                if (vals.l && vals.r) str += '-';
                if (!vals.u && !vals.r && !vals.l && !vals.d) str += '#';

            }
            console.log(str);
            newGrid.push([...str] as Cell[]);
        }
        console.log();

        console.log(getTime(newGrid));
        /*
        for (let y = 0; y < bools.length; ++y) {
            let str = '';
            for (let x = 0; x < bools[0].length; ++x) {
                const val = (model.eval(distances[y][x], true) as IntNum).value();

                str += val.toString().padStart(4) + ' ';
            }
            console.log(str);
        }
*/
    }
}

// Use after runB saves off the z3 stuff, z3 solves it, and writes the solution to a file
export async function parse() {
    const data = (await fs.readFile('./src/2026/inputs/day9_part2_solve.txt')).toString();
    const lines = data.split("\r\n");
    const bools : Record<string, boolean> = {};
    
    for (let i = 0; i < lines.length; ++i) {
        //   (define-fun B_99_108_r () Bool
        const match = lines[i].match(/\(define-fun (B_(\d+)_(\d+)_([dr])) \(\) Bool/);
        if ( match ) {
            bools[match[1]] = lines[i+1].includes('true');
        }
    }

    const newGrid: Cell[][] = [];
    for (let y = 0; y < 140; ++y) {
        let str = '';
        for (let x = 0; x < 140; ++x) {
            const vals = {
                u: (y > 0 && bools[`B_${x}_${y - 1}_d`]),
                l: (x > 0 && bools[`B_${x - 1}_${y}_r`]),
                d: bools[`B_${x}_${y}_d`],
                r: bools[`B_${x}_${y}_r`]
            };

            // console.log(`${model.eval(bools[y][x].u)}`);

            if (vals.u && vals.l) str += 'J';
            else if (vals.u && vals.r) str += 'L';
            else if (vals.d && vals.l) str += '7';
            else if (vals.d && vals.r) str += 'F';
            else if (vals.u && vals.d) str += '|';
            else if (vals.l && vals.r) str += '-';
            else if (!vals.u && !vals.r && !vals.l && !vals.d) str += '#';
            else {
                throw new Error("Bad state");
            }
        }
        newGrid.push([...str] as Cell[]);
    }

    print(newGrid);

    console.log(getTime(newGrid));
}
