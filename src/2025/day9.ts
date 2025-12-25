import fs from 'fs/promises';

function calcArea(a: [number, number], b: [number, number]): number {
    return (Math.abs(a[0] - b[0]) + 1) * (Math.abs(a[1] - b[1]) + 1);
}

export async function runA(): Promise<void> {
    const data = await fs.readFile('./src/2025/inputs/day9.txt', 'utf-8');
    const points = data
        .split('\r\n')
        .map((line) => line.split(',').map(Number))
        .toSorted((a, b) => b[0] - a[0] || b[1] - a[1]) as [number, number][];

    // const minX = Math.min(...points.map((p) => p[0]));
    // const maxX = Math.max(...points.map((p) => p[0]));
    // const minY = Math.min(...points.map((p) => p[1]));
    // const maxY = Math.max(...points.map((p) => p[1]));
    // const width = maxX - minX + 1;
    // const height = maxY - minY + 1;

    let maxArea = 0;
    // let maxPoints: [number, number][] = [];

    for (let i = 0; i < points.length - 1; ++i) {
        const a = points[i];
        for (let j = i + 1; j < points.length; ++j) {
            const b = points[j];

            const area = calcArea(a, b);
            if (area > maxArea) {
                maxArea = area;
                // maxPoints = [a, b];
            }
        }
    }

    console.log(maxArea);
}

interface Point {
    i: number;
    fakePos: [number, number];
    type: string;
    pos: [number, number];
}
/*
▝
▙
▛
▗
▟
▘
▖
▜
*/

function isBoxValid(p1: Point, p2: Point, points: Point[]): boolean {
    const sorted = [p1, p2].toSorted((a, b) => a.pos[0] - b.pos[0] || a.pos[1] - b.pos[1]);

    const validTl = ['▙', '▗', '▟', '▜'];
    const validBr = ['▙', '▛', '▘', '▜'];

    const validBl = ['▝', '▛', '▟', '▜'];
    const validTr = ['▙', '▛', '▟', '▖'];

    const validT = ['▙', '▟'];
    const validB = ['▛', '▜'];
    const validL = ['▟', '▜'];
    const validR = ['▙', '▛'];

    
    /* if ( sorted[0].fakePos[0] === 27 && sorted[0].fakePos[1] === 275
        && sorted[1].fakePos[0] === 435 && sorted[1].fakePos[1] === 247
    ) {
        const g = 56;
    } */


    if (sorted[0].pos[1] < sorted[1].pos[1]) {
        // TL to BR
        if (!validTl.includes(sorted[0].type) || !validBr.includes(sorted[1].type)) {
            return false;
        }
    } else {
        // BL to TR
        if (!validBl.includes(sorted[0].type) || !validTr.includes(sorted[1].type)) {
            return false;
        }
    }

    const minX = Math.min(sorted[0].pos[0], sorted[1].pos[0]);
    const maxX = Math.max(sorted[0].pos[0], sorted[1].pos[0]);
    const minY = Math.min(sorted[0].pos[1], sorted[1].pos[1]);
    const maxY = Math.max(sorted[0].pos[1], sorted[1].pos[1]);

    const pointsWithin = points.filter(
        (p) =>
            p !== sorted[0] &&
            p !== sorted[1] &&
            p.pos[0] >= minX &&
            p.pos[0] <= maxX &&
            p.pos[1] >= minY &&
            p.pos[1] <= maxY
    );



    if (pointsWithin.some((p) => p.pos[0] > minX && p.pos[0] < maxX && p.pos[1] > minY && p.pos[1] < maxY)) {
        // we have points that are within gthe box, not on an edge. That'll never work.
        return false;
    }

    // top 
    if ( pointsWithin.filter((p) => p.pos[1] === minY).some( p => !validT.includes(p.type) ) ) {
        return false;
    }

    // autosuggest is adding these on its own pretty well

    // bottom
    if ( pointsWithin.filter((p) => p.pos[1] === maxY).some( p => !validB.includes(p.type) ) ) {
        return false;
    }

    // left
    if ( pointsWithin.filter((p) => p.pos[0] === minX).some( p => !validL.includes(p.type) ) ) {
        return false;
    }

    // right
    if ( pointsWithin.filter((p) => p.pos[0] === maxX).some( p => !validR.includes(p.type) ) ) {
        return false;
    }

    /*
    if ( sorted[0].fakePos[0] === 125 && sorted[0].fakePos[1] === 375) {
        const g = 56;
    }
    */

    // I see the map, but I'm going make a generic check for cases I know I don't have
    // top outside
    const topOutside = points.filter( p => p.pos[1] < minY && p.pos[0] >= minX && p.pos[0] <= maxX );
    for( const p of topOutside ) {
        const prev = points[(p.i - 1 + points.length) % points.length];
        const next = points[(p.i + 1) % points.length];
        if ( prev.pos[0] === p.pos[0] && prev.pos[1] > maxY ) {
            return false;
        }
        if ( next.pos[0] === p.pos[0] && next.pos[1] > maxY ) {
            return false;
        }
    }

    // bottom outside
    const bottomOutside = points.filter( p => p.pos[1] > maxY && p.pos[0] >= minX && p.pos[0] <= maxX );
    for( const p of bottomOutside ) {
        const prev = points[(p.i - 1 + points.length) % points.length];
        const next = points[(p.i + 1) % points.length];
        if ( prev.pos[0] === p.pos[0] && prev.pos[1] < minY ) {
            return false;
        }
        if ( next.pos[0] === p.pos[0] && next.pos[1] < minY ) {
            return false;
        }
    }

    /*
    if ( sorted[0].fakePos[0] === 121 && sorted[0].fakePos[1] === 129
        && sorted[1].fakePos[0] === 373 && sorted[1].fakePos[1] === 369
    ) {
        const g = 56;
    }
    */

    // right outside
    const rightOutside = points.filter( p => p.pos[0] > maxX && p.pos[1] >= minY && p.pos[1] <= maxY );
    for( const p of rightOutside ) {
        const prev = points[(p.i - 1 + points.length) % points.length];
        const next = points[(p.i + 1) % points.length];
        if ( prev.pos[1] === p.pos[1] && prev.pos[0] < minX ) {
            return false;
        }
        if ( next.pos[1] === p.pos[1] && next.pos[0] < minX ) {
            return false;
        }
    }

    // left outside
    const leftOutside = points.filter( p => p.pos[0] < minX && p.pos[1] >= minY && p.pos[1] <= maxY );
    for( const p of leftOutside ) {
        const prev = points[(p.i - 1 + points.length) % points.length];
        const next = points[(p.i + 1) % points.length];
        if ( prev.pos[1] === p.pos[1] && prev.pos[0] > maxX ) {
            return false;
        }
        if ( next.pos[1] === p.pos[1] && next.pos[0] > maxX ) {
            return false;
        }
    }


    return true;
}

export async function runB(): Promise<void> {
    const data = await fs.readFile('./src/2025/inputs/day9.txt', 'utf-8');
    const points = data
        .split('\r\n')
        .map((line, i) => ({ i, fakePos: [0, 0] as [number, number], type: '?', pos: line.split(',').map(Number) as [number, number] }));

    // const minX = Math.min(...points.map((p) => p.pos[0]));
    // const maxX = Math.max(...points.map((p) => p.pos[0]));
    // const minY = Math.min(...points.map((p) => p.pos[1]));
    // const maxY = Math.max(...points.map((p) => p.pos[1]));
    // const width = maxX - minX + 1;
    // const height = maxY - minY + 1;

    // Can I compress the nodes to make debugging easier? Lets try
    let fakeX = -1;
    let lastX = 0;
    for (const p of points.toSorted((a, b) => a.pos[0] - b.pos[0])) {
        if (p.pos[0] > lastX) {
            fakeX++;
            // Make sure to leave a gap, but only if there was a gap before
            // Don't think there are any cases like this, but just in case...
            if (p.pos[0] > lastX + 1) {
                fakeX++;
            }
        }
        p.fakePos[0] = fakeX;
        lastX = p.pos[0];
    }

    let fakeY = -1;
    let lastY = 0;
    for (const p of points.toSorted((a, b) => a.pos[1] - b.pos[1])) {
        if (p.pos[1] > lastY) {
            fakeY++;
            // Make sure to leave a gap, but only if there was a gap before
            // Don't think there are any cases like this, but just in case...
            if (p.pos[1] > lastY + 1) {
                fakeY++;
            }
        }

        p.fakePos[1] = fakeY;
        lastY = p.pos[1];
    }

    // end of grid compression. It works!

    // ┌┐
    // └┘
    for (const p of points) {
        const next = points[(p.i + 1) % points.length];
        const prev = points[(p.i - 1 + points.length) % points.length];

        let nextDir = '';
        if (p.pos[0] === next.pos[0]) {
            if (p.pos[1] < next.pos[1]) {
                nextDir = 'D';
            } else {
                nextDir = 'U';
            }
        } else {
            if (p.pos[0] < next.pos[0]) {
                nextDir = 'R';
            } else {
                nextDir = 'L';
            }
        }

        let prevDir = '';
        if (p.pos[0] === prev.pos[0]) {
            if (p.pos[1] < prev.pos[1]) {
                prevDir = 'D';
            } else {
                prevDir = 'U';
            }
        } else {
            if (p.pos[0] < prev.pos[0]) {
                prevDir = 'R';
            } else {
                prevDir = 'L';
            }
        }

        // console.log(prev.type + prevDir + nextDir);

        // not sure "inside" vs "outside is correct for the generic case, but it works for my input.
        switch (prevDir + nextDir) {
            case 'RU':
                p.type = '▝';
                break;
            case 'UR':
                p.type = '▙';
                break;
            case 'RD':
                p.type = '▛';
                break;
            case 'DR':
                p.type = '▗';
                break;
            case 'LU':
                p.type = '▟';
                break;
            case 'UL':
                p.type = '▘';
                break;
            case 'LD':
                p.type = '▖';
                break;
            case 'DL':
                p.type = '▜';
                break;
            default:
                throw new Error(`Unexpected direction pair: ${prevDir}${nextDir}`);
        }
    }


    let maxArea = 0;
    let maxPoints: [Point, Point];
    for (let i = 0; i < points.length - 1; ++i) {
        const a = points[i];
        for (let j = i + 1; j < points.length; ++j) {
            const b = points[j];

            if (!isBoxValid(a, b, points)) {
                continue;
            }

            const area = calcArea(a.pos, b.pos);
            if (area > maxArea) {
                console.log(`New max area ${area} from points ${a.fakePos[0]},${a.fakePos[1]},${a.type} and ${b.fakePos[0]},${b.fakePos[1]},${b.type}`);
                maxArea = area;
                maxPoints = [a, b];
            }
        }
    }

    
    // 4664572758 // too high
    // 409713260 // too low. Just a tried a value from the logs
    // 4582748407 // too high
    // 4566760900 // no.
    // 74699075 // no
    // 409713260 // no // 409713260 from points 465,265,▛ and 27,279,▝
    // 1534043700 // yesssssss // 1534043700 from points 57,307,▝ and 435,247,▟

//  465,265.  21,255
     
    console.log(maxArea);

    // Create grid for visualization
    const maxFakeX = Math.max(...points.map((p) => p.fakePos[0]));
    const maxFakeY = Math.max(...points.map((p) => p.fakePos[1]));

    const grid: string[][] = [];
    for (let y = 0; y <= maxFakeY; ++y) {
        grid.push(new Array(maxFakeX + 1).fill('.') as string[]);
    }

    for (const p of points) {
        grid[p.fakePos[1]][p.fakePos[0]] = p.type;

        // draw lines between each point

        const n = points[(p.i + 1) % points.length];

        // huh. Autosuggest told me about Math.sign. That's handy
        const deltaX = Math.sign(n.fakePos[0] - p.fakePos[0]);
        const deltaY = Math.sign(n.fakePos[1] - p.fakePos[1]);

        const linePoint = [p.fakePos[0] + deltaX, p.fakePos[1] + deltaY];
        while (linePoint[0] !== n.fakePos[0] || linePoint[1] !== n.fakePos[1]) {
            grid[linePoint[1]][linePoint[0]] = deltaX === 0 ? '│' : '─';
            linePoint[0] += deltaX;
            linePoint[1] += deltaY;
        }
    }

    grid[maxPoints![0].fakePos[1]][maxPoints![0].fakePos[0]] = '*';
    grid[maxPoints![1].fakePos[1]][maxPoints![1].fakePos[0]] = '*';

    const out = await fs.open('./src/day9-map.txt', 'w');
    for (const row of grid) {
        await out.write(row.join('') + '\n');
    }
    await out.close();
}
