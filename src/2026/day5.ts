/* eslint-disable no-cond-assign */
import fs from 'node:fs/promises';

interface Button {
    op: '*' | '/' | 'bksp' | '->' | 'oct' | 'digit';
    p1?: number;
    p2?: number;
}

function parseButton(b: string): Button {
    let match;
    if ((match = b.match(/^\[(\d)\]$/))) {
        return { op: 'digit', p1: Number(match[1]) };
    } else if ((match = b.match(/^\[(\d)->(\d)\]$/))) {
        return { op: '->', p1: Number(match[1]), p2: Number(match[2]) };
    } else if ((match = b.match(/^\[bksp\]$/))) {
        return { op: 'bksp' };
    } else if ((match = b.match(/^\[oct\]$/))) {
        return { op: 'oct' };
    } else if ((match = b.match(/^\[\*(\d)\]$/))) {
        return { op: '*', p1: Number(match[1]) };
    } else if ((match = b.match(/^\[\/(\d)\]$/))) {
        return { op: '/', p1: Number(match[1]) };
    }
    throw new Error('Unknown button: ' + b);
}

function performButtonPress(input: number, b: Button) {
    switch (b.op) {
        case 'bksp':
            return Number(input.toString().slice(0, -1));
        case 'digit':
            return Number(input.toString() + b.p1!.toString());
        case 'oct':
            return Number(input.toString(8));
        case '*':
            return input * b.p1!;
        case '/':
            return Math.floor(input / b.p1!);
        case '->':
            return Number(input.toString().replaceAll(b.p1!.toString(), b.p2!.toString()));
    }
}

function findNumbers(input: number, buttons: Button[], maxPresses: number): number[] {
    if (maxPresses === 0) {
        return [input];
    }

    const newNumbers = new Set(
        buttons.map((b) => findNumbers(performButtonPress(input, b), buttons, maxPresses - 1)).flat()
    );
    return [...newNumbers];
}

export async function runA(): Promise<void> {
    const data = await fs.readFile('./src/2026/inputs/day5.txt', 'utf-8');

    const buttons = data.split(' ').map((b) => parseButton(b.trim()));

    const numbers = findNumbers(0, buttons, 3);

    const sum = numbers.reduce((a, n) => a + n, 0);

    console.log(sum);
}

function performRestrainedButtonPress(input: number, b: Button) {
    const next = performButtonPress(input, b);
    if (next >= 10000) {
        return input;
    }
    return next;
}

const cache: Record<number, Record<number, number[]>> = {};

function findRestrainedNumbers(input: number, buttons: Button[], maxPresses: number): number[] {
    if (maxPresses === 0) {
        return [input];
    }

    if (cache[input] && cache[input][maxPresses]) {
        return cache[input][maxPresses];
    }

    const allNextValues = new Set(
        buttons
            .map((b) => findRestrainedNumbers(performRestrainedButtonPress(input, b), buttons, maxPresses - 1))
            .flat()
    );

    const nextValues = [...allNextValues];
    cache[input] = cache[input] ?? {};
    cache[input][maxPresses] = nextValues;
    return nextValues;
}

export async function runB(): Promise<void> {
    const data = await fs.readFile('./src/2026/inputs/day5.txt', 'utf-8');

    const buttons = data.split(' ').map((b) => parseButton(b.trim()));

    // 12 button presses was enough to hit an upper bound, and it ran fairly quickly.
    const numbers = findRestrainedNumbers(0, buttons, 12);

    const sum = numbers.reduce((a, n) => a + n, 0);

    console.log(sum);
}

// The above worked fine to get the correct result,
// but immediately after finishing I thought of a better algorithm
// and decided to try it out.
export async function runBFaster(): Promise<void> {
    const data = await fs.readFile('./src/2026/inputs/day5.txt', 'utf-8');

    const buttons = data.split(' ').map((b) => parseButton(b.trim()));

    const values = new Set<number>([0]);
    let nextValues = new Set<number>([0]);

    do {
        // for each value we found from the last iteration, see what happens when we push each button.
        const next = buttons.map((b) => [...nextValues].map((v) => performRestrainedButtonPress(v, b))).flat();

        nextValues = new Set<number>();
        for (const n of next) {
            if (!values.has(n)) {
                values.add(n);
                nextValues.add(n);
            }
        }
    } while (nextValues.size > 0);

    const sum = [...values].reduce((a, n) => a + n, 0);

    console.log(sum);
}
