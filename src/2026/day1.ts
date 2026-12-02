import fs from 'node:fs/promises';

export async function runA(): Promise<void> {
    const data = await fs.readFile('./src/2026/inputs/day1.txt', 'utf-8');
    const numbers = data
        .split('\n')
        .map((line) => line.trim())
        .map(Number) as [number, ...number[]];

    const groups = Object.groupBy(numbers, (n) => n) as [number, [number, ...number[]]][];
    const sorted = Object.values(groups).toSorted((a, b) => b.length - a.length);

    console.log(sorted[0][0]);
    console.log(sorted[1][0]);
    console.log(sorted[2][0]);

    console.log(sorted[0].length);
    console.log(sorted[1].length);
    console.log(sorted[2].length);

    console.log(sorted[0][0] * sorted[1][0] * sorted[2][0]);
}

export async function runB(): Promise<void> {
    const data = await fs.readFile('./src/2026/inputs/day1.txt', 'utf-8');
    const numbers = data
        .split('\n')
        .map((line) => line.trim())
        .map(Number) as [number, ...number[]];

    const groups = Object.groupBy(numbers, (n) => n) as [number, [number, ...number[]]][];
    const sorted = Object.values(groups).toSorted((a, b) => a.length - b.length);

    console.log(sorted[0][0]);
    console.log(sorted[1][0]);
    console.log(sorted[2][0]);

    console.log(sorted[0].length);
    console.log(sorted[1].length);
    console.log(sorted[2].length);

    console.log(sorted[0][0] * sorted[1][0] * sorted[2][0]);
}
