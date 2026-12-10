import fs from 'node:fs/promises';

type Cell = '.' | '#' | '@' | 'S';

interface Coord {
    x: number;
    y: number;
}
function coordToKey(c: Coord) {
    return `${c.x}_${c.y}`;
}
function coordFromKey(k: string) {
    const numbers = k.split('_');
    return { x: Number(numbers[0]), y: Number(numbers[1]) };
}

const dirs: Coord[] = [
    { x: -1, y: 0 },
    { x: 1, y: 0 },
    { x: 0, y: -1 },
    { x: 0, y: 1 }
];

function bfs(start: Coord, end: Coord, grid: Cell[][]) {
    const seen = new Set<string>(coordToKey(start));
    interface Step {
        next: Coord;
        path: Coord[];
    }
    const queue: Step[] = [{ next: start, path: [] }];

    while (queue.length > 0) {
        const step = queue.shift()!;

        if (step.next.x === end.x && step.next.y === end.y) {
            return step.path;
        }

        const candidates = dirs
            .map((d) => ({ x: step.next.x + d.x, y: step.next.y + d.y }))
            .filter((c) => grid[c.y][c.x] !== '#' && !seen.has(coordToKey(c)));

        for (const c of candidates) {
            seen.add(coordToKey(c));
            queue.push({ next: c, path: [...step.path, c] });
        }
    }

    return null;
}

export async function runA() {
    const chunks = (await fs.readFile('./src/2026/inputs/day10.txt', 'utf-8')).split('\r\n\r\n');
    const mazes = chunks.map(
        (c) =>
            c
                .split('\r\n')
                .map((l) => l.trim())
                .map((l) => [...l]) as Cell[][]
    );

    const minLengths: number[] = [];

    for (const maze of mazes) {
        const starts: Coord[] = [];
        const ends: Coord[] = [];

        for (let y = 0; y < maze.length; ++y) {
            for (let x = 0; x < maze[0].length; ++x) {
                if (maze[y][x] === '@') {
                    starts.push({ x, y });
                } else if (maze[y][x] === 'S') {
                    ends.push({ x, y });
                }
            }
        }

        const lengths: number[] = [];
        for (const s of starts) {
            for (const e of ends) {
                const path = bfs(s, e, maze);

                if (path) {
                    console.log(path.length);
                    lengths.push(path.length);
                    break;
                }
            }
        }

        const sum = lengths.reduce((a,l) => a + l, 0);
        console.log("sum: " + sum);
        minLengths.push(sum);
    }

    console.log(minLengths.reduce((a, l) => a * l, 1));
}

function coordsToKey(coords: Coord[]):string {
    return coords.map(coordToKey).join(":");
}

function bfs2(starts: Coord[], ends: Coord[], grid: Cell[][]) {
    const seen = new Set<string>([coordsToKey(starts)]);
    interface Step {
        nexts: Coord[];
        path: Coord[][];
    }
    const queue: Step[] = [{ nexts: starts, path: [] }];

    while (queue.length > 0) {
        const step = queue.shift()!;

        let done = true;
        for(const n of step.nexts){
            const foundEnd = ends.some(e => e.x === n.x && e.y === n.y);
            if ( !foundEnd) {
                done = false;
                break;
            }
            else {
                const g = 56;
            }
        }
        if ( done ) {
            return step.path;
        }

        for(const d of dirs ){
            // Try moving each in the direction
            const tryNexts = step.nexts.map(n => ({x: n.x + d.x, y: n.y + d.y}));
            for(let i = 0; i < step.nexts.length; ++i) {
                const tryNext = tryNexts[i]
                if ( grid[tryNext.y][tryNext.x] === '#') {
                    // Reset position if it hit a wall
                    tryNexts[i] = step.nexts[i];
                }
            }
            const key = coordsToKey(tryNexts);
            if (!seen.has(key)) {
                seen.add(key);
                queue.push({nexts: tryNexts, path: [...step.path, tryNexts]});
            }
        }
    }

    return null;
}

export async function runB() {
    const chunks = (await fs.readFile('./src/2026/inputs/day10_example.txt', 'utf-8')).split('\r\n\r\n');
    const mazes = chunks.map(
        (c) =>
            c
                .split('\r\n')
                .map((l) => l.trim())
                .map((l) => [...l]) as Cell[][]
    );

    const minLengths: number[] = [];

    for (const maze of mazes) {
        const starts: Coord[] = [];
        const ends: Coord[] = [];

        for (let y = 0; y < maze.length; ++y) {
            for (let x = 0; x < maze[0].length; ++x) {
                if (maze[y][x] === '@') {
                    starts.push({ x, y });
                } else if (maze[y][x] === 'S') {
                    ends.push({ x, y });
                }
            }
        }

        const path = bfs2(starts, ends, maze);
        minLengths.push(path!.length);
    }

    console.log(minLengths.reduce((a, l) => a * l, 1));
}



