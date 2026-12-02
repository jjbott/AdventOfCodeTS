import fs from 'node:fs/promises';

export async function runA(): Promise<void> {
    const data = await fs.readFile('./src/2026/inputs/day2.txt', 'utf-8');

    const waypoints = 'roygbv';
    const waypointToInt = Object.fromEntries([...waypoints].map((m, i) => [m, i]));

    const program = [...data.trim()].map((d) => waypointToInt[d]);

    /*
    \012345
    0612345
    1561234
    2456123
    3345612
    4234561
    5123456
    */

    let pos = 0;
    let prev = 0;
    program.forEach((p) => {
        if (p <= prev) {
            let delta = p - prev;
            while (delta <= 0) delta += 6;
            pos += delta;
        } else {
            pos += p - prev;
        }
        prev = p;
    });

    console.log(pos);
}

export async function runB(): Promise<void> {
    const data = await fs.readFile('./src/2026/inputs/day2.txt', 'utf-8');

    const waypoints = 'roygbv';
    const waypointToInt = Object.fromEntries([...waypoints].map((m, i) => [m, i]));

    const originalProgram = [...data.trim()].map((d) => waypointToInt[d]);

    /*
    0 -> 6
    5 -> 5
    4 -> 4
    ...
    */

    // This bad version was off by only 1, which confused the heck out of me.
    // But makes sense. We start with `5`s instead of `0`s. Eventually we transition from `1`s to `0`s, which we don't want.
    // End result is we have a `1 => 0` in the sequence that should have been a `0 => 0`.
    // We traveled 5 instead of 6, off by 1.
    // const sortedProgram = originalProgram.toSorted((a, b) => (6-a) - (6-b));

    const sortedProgram = originalProgram.toSorted((a, b) => (b === 0 ? 6 : b) - (a === 0 ? 6 : a));

    let pos = 0;
    let prev = 0;
    console.log(sortedProgram[0]);
    sortedProgram.forEach((p) => {
        if (p !== prev) {
            console.log(p);
        }
        if (p <= prev) {
            let delta = p - prev;
            while (delta <= 0) delta += 6;
            pos += delta;
        } else {
            pos += p - prev;
        }
        prev = p;
    });

    console.log(pos);
}
