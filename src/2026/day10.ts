/* eslint-disable @typescript-eslint/no-unused-vars */
// Implemented A* (I think) for phase 2. It took a couple minutes, but it ground through it well enough.
// There's probably a cooler way...

import { PriorityQueue } from '@datastructures-js/priority-queue';
import fs from 'node:fs/promises';
import { styleText } from 'node:util';

type Cell = '.' | '#' | '@' | 'S';

interface Coord {
    x: number;
    y: number;
}
function coordToKey(c: Coord) {
    return `${c.x}_${c.y}`;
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

function heuristic(step: {nexts: Coord[], path: Coord[][]}, ends: Coord[]){
    const distances : number[] = [];
    for(let i = 0; i < step.nexts.length; ++i){
        distances.push(Math.abs(ends[i].x - step.nexts[i].x) + Math.abs(ends[i].y - step.nexts[i].y));
    }
    return step.path.length + Math.max(...distances);
}

// A version of the above bfs that works with multiple starts/ends.
// Way too slow for most of the mazes, but worked well enough to validate the first one.
function bfs2(starts: Coord[], ends: Coord[], grid: Cell[][]) {
    const seen = new Set<string>([coordsToKey(starts)]);
    interface Step {
        nexts: Coord[];
        path: Coord[][];
    }
    const queue: Step[] = [{ nexts: [...starts], path: [] }];

    while (queue.length > 0) {
        const step = queue.shift()!;

        let done = true;
        for(const n of step.nexts){
            const foundEnd = ends.some(e => e.x === n.x && e.y === n.y);
            if ( !foundEnd) {
                done = false;
                break;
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
            if ( tryNexts.length > starts.length) {
                throw new Error("Too many nexts");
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

// This is half from memory, but I got some help from the Google. It may not quite be A*, but it eventually worked well enough.
function aStar(starts: Coord[], ends: Coord[], grid: Cell[][]) {
    const seen = new Map<string, number>();
    seen.set(coordsToKey(starts), 0);

    interface Step {
        nexts: Coord[];
        path: Coord[][];
    }
    const queue = new PriorityQueue<Step>((a,b) => heuristic(a, ends) - heuristic(b, ends), [{ nexts: [...starts], path: [] }]);

    while(queue.size() > 0) {
        const step = queue.pop()!;

        let done = true;
        for(const n of step.nexts){
            const foundEnd = ends.some(e => e.x === n.x && e.y === n.y);
            if ( !foundEnd) {
                done = false;
                break;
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
            if ( tryNexts.length > starts.length) {
                throw new Error("Too many nexts");
            }
            const key = coordsToKey(tryNexts);
            if (!seen.has(key) || (seen.get(key)! > step.path.length + 1)) {
                seen.set(key, step.path.length + 1);
                queue.push({nexts: tryNexts, path: [...step.path, tryNexts]});
            }
        }
    }

    return null;
}

function print(maze: Cell[][], pathPoints: Coord[], endPoints: Coord[]) {
    const path = new Set(pathPoints.map(coordToKey));
    const end = new Set(endPoints.map(coordToKey));
    for(let y = 0; y < maze.length; ++y) {
        let str = '';
        for(let x = 0; x < maze[0].length; ++x) {
            if ( end.has(coordToKey({x,y}))) {
                str += styleText("blue", '$');
            } 
            else if ( path.has(coordToKey({x,y}))) {
                str += styleText("red", '@');
            }
            else {
                str += maze[y][x];
            }
        }
        console.log(str);
    }
}

export async function runB() {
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

        // Correlate starts with ends
        const goals : Map<Coord, Coord> = new Map();
        for(const start of starts) {
            for(const end of ends) {
                if ( bfs(start, end, maze))
                {
                    goals.set(start, end);
                }
            }
        }

        const sortedStarts = [...goals.keys()]
        const sortedEnds = [...goals.values()]

        // just making sure they line up
        for(let i = 0; i < sortedStarts.length; ++i) {
            if ( goals.get(sortedStarts[i]) !== sortedEnds[i]) {
                throw new Error("Correlated starts and ends incorrectly");
            }
        }

        const path = aStar(sortedStarts, sortedEnds, maze);

        // Debugging code to print out mazes and compare against bfs
        /* const path2 = bfs2(sortedStarts, sortedEnds, maze);

        for(let i = 0; i < path!.length; ++i) {
            const p = path!.slice(0, i).flat();
            print(maze, p, path![i]);
            console.log();
        }
        console.log();
        console.log();
        console.log();

        for(let i = 0; i < path2!.length; ++i) {
            const p = path2!.slice(0, i).flat();
            print(maze, p, path2![i]);
            console.log();
        } */

        minLengths.push(path!.length);
    }

    console.log(minLengths.reduce((a, l) => a * l, 1));
}


