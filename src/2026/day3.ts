import fs from 'node:fs/promises';
import { generatePrimes } from '../util/primes';
import { allFactors } from '../util/factor';

function isSquare(grid: ('.' | '#')[][], y: number, x1: number, x2: number) {
    const len = x2 - x1;
    if (grid.length <= y + len) {
        return false;
    }
    if (grid[y + len][x1] === '#' && grid[y + len][x2] === '#') {
        return true;
    }
    return false;
}

export async function runA(): Promise<void> {
    const data = await fs.readFile('./src/2026/inputs/day3.txt', 'utf-8');
    const grid = data.split('\n').map((l) => [...l]) as ('.' | '#')[][];

    let count = 0;
    for (let y = 0; y < grid.length; ++y) {
        for (let x = 0; x < grid[0].length; ++x) {
            if (grid[y][x] !== '#') {
                continue;
            }

            for (let x2 = x + 1; x2 < grid[0].length; ++x2) {
                if (grid[y][x2] === '#' && isSquare(grid, y, x, x2)) {
                    ++count;
                }
            }
        }
    }

    console.log(count);
}

// The word "rotation" really got me.
// Started down the road of finding all valid rotation angles.
// Was headed towards finding the minimum delta needed for each angle, so I could iterate to look for `#`s.
// eslint-disable-next-line camelcase
export async function runB_nonsense(): Promise<void> {
    // holy crud. ummmmmmmm

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const primes = generatePrimes(200);
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const factors = allFactors(141);

    const data = await fs.readFile('./src/2026/inputs/day3.txt', 'utf-8');
    const grid = data.split('\n').map((l) => [...l]) as ('.' | '#')[][];

    // Lets sweep a quarter circle, and check each angle, and do, um, something
    const maxLength = grid.length;
    let current = [-1, -1];
    const deltas = [] as [number, number][];
    for (let r = 0; r <= Math.PI / 2; r += 0.0000001) {
        const next = [
            Math.floor((maxLength + 0.5) * Math.cos(r) + 0.0),
            Math.floor((maxLength + 0.5) * Math.sin(r) + 0.0)
        ] as [number, number];
        const length = Math.sqrt(next[0] * next[0] + next[1] + next[1]);
        if (current[0] !== next[0] || current[1] !== next[1]) {
            current = next;
            deltas.push(next);
            console.log(`${current[0]},${current[1]}: ${r.toFixed(7)} ${length.toFixed(2)}`);
        }
    }
    console.log(deltas.length);
}

function gridValue(x: number, y: number, grid: ('.' | '#')[][]) {
    if (x < 0) return null;
    if (x >= grid[0].length) return null;
    if (y < 0) return null;
    if (y >= grid.length) return null;
    return grid[y][x];
}

function isSquare2(grid: ('.' | '#')[][], y1: number, x1: number, y2: number, x2: number) {
    // Assuming that [x1,y2] and [x2,y2] have already been checked.
    const delta = [x2 - x1, y2 - y1];

    const pt3 = [x1 - delta[1], y1 + delta[0]];
    const pt4 = [x2 - delta[1], y2 + delta[0]];

    return gridValue(pt3[0], pt3[1], grid) === '#' && gridValue(pt4[0], pt4[1], grid) === '#';
}

// Finally woke up and realized you just need to check all `#`s to the right and below your starting position.
// Can probably find ways to skip more obviously bad scenarios, but it finishes nearly instantly now, so whatever.
export async function runB(): Promise<void> {
    const data = await fs.readFile('./src/2026/inputs/day3.txt', 'utf-8');
    const grid = data.split('\n').map((l) => [...l]) as ('.' | '#')[][];

    let count = 0;
    for (let y = 0; y < grid.length; ++y) {
        for (let x = 0; x < grid[0].length; ++x) {
            if (grid[y][x] !== '#') {
                continue;
            }

            for (let y2 = y; y2 < grid.length; ++y2) {
                for (let x2 = x + 1; x2 < grid[0].length; ++x2) {
                    if (grid[y2][x2] === '#' && isSquare2(grid, y, x, y2, x2)) {
                        ++count;
                    }
                }
            }
        }
    }

    console.log(count);
}
