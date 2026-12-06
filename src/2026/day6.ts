import fs from 'node:fs/promises';

interface Node {
    id: number;
    con: Node[];
}

function findShortestPath(start: number, end: number, nodes: Record<number, Node>) {
    const queue: { c: Node; path: Node[] }[] = [{ c: nodes[start], path: [nodes[start]] }];

    while (queue.length > 0) {
        const current = queue.shift()!;

        if (current.c.id === end) {
            return current.path;
        }

        for (const n of current.c.con) {
            if (!current.path.some((p) => p.id === n.id) && !queue.some((q) => q.c.id === n.id)) {
                queue.push({ c: n, path: [...current.path, n] });
            }
        }
    }

    throw new Error(`"No path from ${start} to ${end}`);
}

function findInGrid(ids: number[], grid: Node[][]) {
    const results: Record<number, { x: number; y: number }> = {};

    for (let y = 0; y < grid.length; ++y) {
        for (let x = 0; x < grid[0].length; ++x) {
            if (ids.includes(grid[y][x].id)) {
                results[grid[y][x].id] = { x, y };
            }
        }
    }

    return results;
}

export async function runA(): Promise<void> {
    const lines = (await fs.readFile('./src/2026/inputs/day6.txt', 'utf-8')).split('\r\n').map((l) => l.trim());

    const nodes: Record<number, Node> = {};

    for (const l of lines) {
        const id = Number(l.split('-')[0]);
        const connections = l
            .split('-')[1]
            .split(',')
            .map((n) => Number(n));

        nodes[id] ??= { id, con: [] };

        for (const c of connections) {
            if (!nodes[c]) {
                nodes[c] = { id: c, con: [] };
            }

            nodes[id].con.push(nodes[c]);
            nodes[c].con.push(nodes[id]);
        }
    }

    const corners = Object.values(nodes).filter((c) => c.con.length === 2);
    const sides = Object.values(nodes).filter((c) => c.con.length === 3);
    const inner = Object.values(nodes).filter((c) => c.con.length === 4);

    if (
        corners.length !== 4 ||
        sides.length / 4 !== Math.floor(sides.length / 4) ||
        inner.length !== (sides.length / 4) * (sides.length / 4)
    ) {
        // Doesn't look like a square grid. We messed up something
        throw new Error('Not a square grid');
    }

    // populate a grid to comb it out
    const unplaced = { ...nodes };
    const size = sides.length / 4 + 2;
    const grid: (Node | null)[][] = Array.from({ length: size }, () => []);
    for (let y = 0; y < grid.length; ++y) {
        grid[y] = Array.from({ length: size }, () => null);
    }

    // Top row
    grid[0][0] = corners[0];
    delete unplaced[corners[0].id];
    // one of the the corners will be diagonal, and we don't know which.
    // Get the path to 2 corners. The shortest will definitely be a side.
    const sidePath = [
        findShortestPath(corners[0].id, corners[1].id, nodes),
        findShortestPath(corners[0].id, corners[2].id, nodes)
    ].sort((a, b) => a.length - b.length)[0];
    for (let x = 1; x < sidePath.length; ++x) {
        if (!unplaced[sidePath[x].id]) {
            throw new Error(`Placed id ${sidePath[x].id} more than once`);
        }
        grid[0][x] = sidePath[x];
        delete unplaced[sidePath[x].id];
    }

    for (let y = 1; y < grid.length; ++y) {
        for (let x = 0; x < grid[0].length; ++x) {
            // Now filling from top down, there should only be 1 candidate for each cell
            const above = grid[y - 1][x]!;
            const potential = above.con.map((n) => unplaced[n.id]).filter((n) => !!n);
            if (potential.length !== 1) {
                throw new Error(`Expected 1 node, found ${potential.length}`);
            }
            if (!unplaced[potential[0].id]) {
                throw new Error(`Placed id ${potential[0].id} more than once`);
            }

            grid[y][x] = potential[0];
            delete unplaced[potential[0].id];
        }
    }

    if (Object.keys(unplaced).length > 0) {
        throw new Error("Didn't place all nodes");
    }

    const centerNode = grid[Math.floor(size / 2)][Math.floor(size / 2)];
    console.log(centerNode?.id);

    /// Start of part 2

    const nodeLocations = findInGrid([1, 2, 3, 2026], grid as Node[][]);

    // From here I got lucky.
    // When viewing the above in the debugger I could see the grid was already in the correct orientation,
    // but it needed to be shifted by 20,26. I shifted it in my head, submitted, and we're set.

    // The following is an attempt to solve it with code, but I didn't use it.

    /*
    The light with ID 1 goes at coordinates 47,30.
    The light with ID 2 goes at coordinates 29,59.
    The light with ID 3 goes at coordinates 56,35.
    */
    const expected = [
        { id: 1, c: { x: 47, y: 30 } },
        { id: 2, c: { x: 29, y: 59 } },
        { id: 3, c: { x: 56, y: 35 } }
    ];

    // for each rotation / mirror...

    const offsets = expected.map((e) => {
        const n = nodeLocations[e.id];
        return { x: n.x - e.c.x, y: n.y - e.c.y };
    });

    // If all of the offsets are the same, we found the correct rotation/mirror.
    // Return the correctly translated 2026 coord
    if (offsets.every((o) => o.x === offsets[0].x) && offsets.every((o) => o.y === offsets[0].y)) {
        console.log(`${nodeLocations[2026].x - offsets[0].x},${nodeLocations[2026].y - offsets[0].y}`);
    }

    // ok maybe I cant be bothered to run every rotation/mirror right now.
    // For my input, the above gives the correct answer
}
