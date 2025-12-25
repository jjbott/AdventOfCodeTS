import fs from "fs/promises";

class Shape {
    id: number;
    shape: string[][];
    count: number;

    constructor(lines: string[]) {
        this.id = Number(lines[0]!.slice(0, -1));
        this.shape = lines.slice(1).map((r) => r.split(''));
        this.count = this.shape.reduce((acc, row) => acc + row.filter((c) => c === '#').length, 0);
    }
}

class Tree {
    size: [number, number];
    counts: number[];

    constructor(line: string) {
        // 38x36: 46 32 39 35 27 29
        this.size = line.split(': ')[0]!.split('x').map(Number) as [number, number];

        this.counts = line
            .split(': ')[1]!
            .split(' ')
            .map(Number);
    }
}


export async function runA(): Promise<void> {

    const chunks = (await fs.readFile("./src/2025/inputs/day12example.txt", "utf-8")).split("\r\n\r\n");

    const shapes : Shape[] = chunks.slice(0, -1) .map(c => new Shape(c.split("\r\n")));
    const trees : Tree[] = chunks.slice(-1)[0]!.split('\r\n').map(l => new Tree(l));

    let possibleCount = 0;

    for (const tree of trees) {
        let spotsNeeded = 0;
        for (let i = 0; i < tree.counts.length; ++i) {
            spotsNeeded += shapes[i]!.count * tree.counts[i]!;
        }
        if ( spotsNeeded <= tree.size[0]! * tree.size[1]!) {
            ++possibleCount;
        }
    }
    

    console.log(possibleCount);    
}
