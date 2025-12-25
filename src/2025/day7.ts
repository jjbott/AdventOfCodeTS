import fs from "fs/promises";

interface pos {
    x: number;
    y: number;
}

export async function runA(): Promise<void> {

    const data = await fs.readFile("./src/2025/inputs/day7.txt", "utf-8");
    const grid = data.split("\r\n").map((r) => r.split(""));

    // start at y=1, one below the 'S'
    const start: pos = { y: 1, x: grid[0]!.indexOf('S') };

    let count = 0;

    const queue: pos[] = [start];

    while (queue.length > 0) {
        const p = queue.shift()!;

        if (grid[p.y]![p.x]! === '|') {
            // this position already has a beam, so no need to reprocess it
            continue;
        }

        grid[p.y]![p.x] = '|';


        const next = { y: p.y + 1, x: p.x };
        // dont go off the edge of the map...
        if (next.y < grid.length) {
            // split if possible
            if (grid[next.y]![next.x]! === '^') {
                ++count;
                queue.push({ y: next.y, x: next.x - 1 });
                queue.push({ y: next.y, x: next.x + 1 });
            } else {
                queue.push(next);
            }
        }
    }

    for (let y = 0; y < grid.length; ++y) {
        console.log(grid[y]?.join(''));
    }

    console.log(count);
}

// Yeah, tried the naive approch by extending the above and it predictably is taking forever
export async function runB_Bad(): Promise<void> {
    const data = await fs.readFile("./src/2025/inputs/day7.txt", "utf-8");
    const grid = data.split("\r\n").map((r) => r.split(""));

    // start at y=1, one below the 'S'
    const start: pos = { y: 1, x: grid[0]!.indexOf('S') };

    let count = 0;

    const queue: pos[] = [start];

    while (queue.length > 0) {
        const p = queue.shift()!;

        // Dont kill paths. Each one is its own timeline
        //if ( grid[p.y]![p.x]! === '|') {
        // this position already has a beam, so no need to reprocess it
        //continue;
        //}

        grid[p.y]![p.x] = '|';

        const next = { y: p.y + 1, x: p.x };
        // dont go off the edge of the map...
        if (next.y < grid.length) {
            // split if possible
            if (grid[next.y]![next.x]! === '^') {
                queue.push({ y: next.y, x: next.x - 1 });
                queue.push({ y: next.y, x: next.x + 1 });
            } else {
                queue.push(next);
            }
        } else {
            // timeline finished, count it
            ++count;
        }
    }

    //for(let y = 0; y < grid.length; ++y) {
    //    console.log(grid[y]?.join(''));
    // }

    console.log(count);

}


// I think we need to keep our nodes, but track the nubmer of times each was seen. hm
//    |
//   |^|
//  |^2^| // middle node was hit twice. 2nd instance doesnt need to propagate
// |^2^2^| // how to count timelines though? These 2s are techincally 3s, but since we'd stop propogation above we'd only see 2.
// | | | | // at the bottom are 4 beams, but this is 8 timelines. Right?
// I'm thinking we're going to be be adding up timelines from the bottom up, but I'm not seeing it right now


//    8
//   4^4
//  1^4^1 
// 1^3^3^1 // not seeing how you could possibly calculate this is isolation, so that's not right. 
// 1 1 1 1

// Maybe it's just a memoization thing.
// yeah I think so.
// But results need to bubble up. Need some recursion. coolcoolcool.


function posToKey(p: pos): number {
    return (p.x << 16) + p.y;
}

/*
.......S.......
...............
......2^.......
.....1^1^......
*/

export async function runB(): Promise<void> {

    const data = await fs.readFile("./src/2025/inputs/day7.txt", "utf-8");
    const grid = data.split("\r\n").map((r) => r.split(""));

    // start at y=1, one below the 'S'
    const start: pos = { y: 1, x: grid[0]!.indexOf('S') };

    // no queue anymore. we're going depth first
    //const queue: pos[] = [start];

    // key is from posToKey
    const results: Record<number, number> = {};

    const processNode = (p: pos): number => {
        const key = posToKey(p);

        if (results[key] !== undefined) {
            // We've already processed this grid cell, so just reuse that.
            return results[key];
        }

        grid[p.y]![p.x] = '|';

        let val = 1;

        const next = { y: p.y + 1, x: p.x };
        // dont go off the edge of the map...
        if (next.y < grid.length) {
            // split if possible
            if (grid[next.y]![next.x]! === '^') {
                val = processNode({ y: next.y, x: next.x - 1 }) + processNode({ y: next.y, x: next.x + 1 });
                
            } else {
                val = processNode(next);
            }
        }
        //console.log(`${p.x} ${p.y} ${val}`)
        results[key] = val
        return val;
    }

    console.log(processNode(start))

    for (let y = 0; y < grid.length; ++y) {
        console.log(grid[y]?.join(''));
    }
}
