import fs from 'fs/promises';

export async function runA(): Promise<void> {
    const data = await fs.readFile('./src/2025/inputs/day1.txt', 'utf-8');
    const lines = data
        .split('\n')
        .map((line) => line.trim())
        .map((line) => [line[0], Number(line.slice(1))]);

    let current = 50;
    let count = 0;

    for (const [direction, value] of lines) {
        if (direction === 'R') {
            current += value as number;
        } else {
            current -= value as number;
        }

        current = (current + 100) % 100;

        console.log(`${direction}:${value} => ${current}`);

        if (current === 0) {
            count += 1;
        }
    }
    console.log(`Count: ${count}`);
}

export async function runB(): Promise<void> {
    const data = await fs.readFile('./src/2025/inputs/day1.txt', 'utf-8');
    const lines = data
        .split('\n')
        .map((line) => line.trim())
        .map((line) => [line[0], Number(line.slice(1))]);

    let current = 50;
    let count = 0;

    for (const [direction, value] of lines) {
        const last = current;

        if (direction === 'R') {
            current += value as number;
        } else {
            current -= value as number;
        }

        while (current < 0) {
            current += 100;
        }

        current = current % 100;

        console.log(`${direction}:${value} => ${current}`);

        if ((value as number) >= 100) {
            count += Math.floor((value as number) / 100);
            console.log(`click: ${count}`);
        } if (current === 0) {
            count += 1;
            console.log(`click: ${count}`);
        }else if (last !== 0 && direction === 'L' && last < current) {
            count += 1;
            console.log(`click: ${count}`);
        } else if (last !== 0 && direction === 'R' && last > current) {
            count += 1;
            console.log(`click: ${count}`);
        }
    }
    console.log(`Count: ${count}`);
}
