import fs from 'node:fs/promises';

// separate interfaces to make sure we don't somehow have `acc op acc` or `number op number`
interface Instruction1 {
    op: '+' | '-';
    operand1: 'acc';
    operand2: number;
    comp?: '<' | '>';
    val?: number;
}

interface Instruction2 {
    op: '+' | '-';
    operand1: number;
    operand2: 'acc';
    comp?: '<' | '>';
    val?: number;
}

export type Instruction = Instruction1 | Instruction2;

export function parseInstr(line: string): Instruction {
    const match = line.match(
        /acc = ((?:[-+]?\d+)|(?:acc)) ([+-]) ((?:[-+]?\d+)|(?:acc))(?: if acc ([<>]) ([+-]?\d+))?/
    );
    if (!match) {
        throw new Error('Invalid line');
    }

    if (match[1] === 'acc') {
        return {
            operand1: 'acc',
            op: match[2],
            operand2: Number(match[3]),
            comp: match[4],
            val: Number(match[5])
        } as Instruction;
    } else {
        return {
            operand1: Number(match[1]),
            op: match[2],
            operand2: 'acc',
            comp: match[4],
            val: Number(match[5])
        } as Instruction;
    }
}

function processInstr(acc: number, instr: Instruction) {
    if (instr.comp === '<' && acc >= instr.val!) {
        return acc;
    }

    if (instr.comp === '>' && acc <= instr.val!) {
        return acc;
    }

    if (instr.operand1 === 'acc') {
        if (instr.op === '+') {
            return acc + instr.operand2;
        }

        if (instr.op === '-') {
            return acc - instr.operand2;
        }
    } else {
        if (instr.op === '+') {
            return acc + instr.operand1;
        }

        if (instr.op === '-') {
            return instr.operand1 - acc;
        }
    }

    throw new Error('Invalid instruction');
}

function runProgram(input: number, instrs: Instruction[]) {
    for (const instr of instrs) {
        input = processInstr(input, instr);
    }
    return input;
}

export async function runA() {
    const lines = (await fs.readFile('./src/2026/inputs/day11.txt', 'utf-8')).split('\r\n').map((l) => l.trim());

    const instrs = lines.map(parseInstr);

    let acc = 2026;

    for (const instr of instrs) {
        acc = processInstr(acc, instr);
    }

    console.log(acc);
}

function findAllInputs(instr: Instruction, output: number): number[] {
    let input = 0;

    if (instr.operand1 === 'acc') {
        if (instr.op === '+') {
            // in + op == out
            input = output - instr.operand2;
        } else if (instr.op === '-') {
            // in - op == out
            input = output + instr.operand2;
        }
    } else {
        if (instr.op === '+') {
            // op + in = out
            input = output - instr.operand1;
        }

        if (instr.op === '-') {
            // op - in = out
            input = instr.operand1 - output;
        }
    }

    if (!instr.comp) {
        return [input];
    }

    const validInputs: number[] = [];

    if (instr.comp === '<') {
        if (input < instr.val!) {
            validInputs.push(input);
        }

        if (output >= instr.val!) {
            validInputs.push(output);
        }
    }

    if (instr.comp === '>') {
        if (input > instr.val!) {
            validInputs.push(input);
        }

        if (output <= instr.val!) {
            validInputs.push(output);
        }
    }

    return validInputs;
}

function buildRanges(numbers: number[]): Range[] {
    const sorted = numbers.toSorted((a, b) => a - b);
    const ranges: Range[] = [[sorted[0], sorted[0]]];
    sorted.shift();
    for (const n of sorted) {
        if (n === ranges[ranges.length - 1][1] + 1) {
            ranges[ranges.length - 1][1] = n;
        } else {
            ranges.push([n, n]);
        }
    }
    return ranges;
}

function printRanges(ranges: Range[]) {
    console.log(ranges.map((r) => `[${r[0]},${r[1]}]`).join(','));
}

export async function runB() {
    // Hm. I'm tempted to try z3 again. Last time was a disaster so I'm not going to...

    const lines = (await fs.readFile('./src/2026/inputs/day11.txt', 'utf-8')).split('\r\n').map((l) => l.trim());

    const instrs = lines.map(parseInstr);

    let vals = [2026];

    for (let i = instrs.length - 1; i >= 0; --i) {
        const instr = instrs[i];

        const inputs = [];
        for (const o of vals) {
            inputs.push(findAllInputs(instr, o));
        }
        const flattened = inputs.flat();
        const next = [...new Set<number>(flattened)];
        console.log(lines[i]);

        // Used to help test RunB_v2. Generates test cases that I know are accurate.
        // Unfortunately this version crashes pretty early, but this still helped.
        const testCase = { l: lines[i], i: buildRanges(next), o: buildRanges(vals) };
        console.log(JSON.stringify(testCase));

        vals = next;

        // I suspect that we never have duplicates somehow..
        if (vals.length !== flattened.length) {
            throw new Error('duplicates found');
        }

        // Validate that we're coming up with valid inputs
        /*
        for(const v of vals) {
            if ( runProgram(v, instrs.slice(i)) !== 2026) {
                throw new Error("bad value");
            }
        }
        */
        console.log(vals.length);
    }

    console.log(vals.length);
}

// TODO: The above generates so many valid inputs that we crash, but it looks like it is 100% correct.
// Good for validation, but can't produce the final value.
// Since we validated that we never have duplicate inputs (at least until we crash),
// there should be a simple math solution.
// We may have to track valid ranges at every step?

// Yep, we do.

export type Range = [number, number];

export function combineRanges(ranges: Range[]) {
    const sorted = ranges.toSorted((a, b) => a[0] - b[0]);
    for (let i = 0; i < sorted.length - 1; ++i) {
        if (sorted[0][1] + 1 >= sorted[1][0]) {
            sorted[1][0] = sorted[0][0];
            sorted.shift();
            --i;
        }
    }

    return sorted;
}

export function findInputRanges(instr: Instruction, [outputMin, outputMax]: Range): Range[] {
    let inputRange: Range | null = null;

    if (instr.operand1 === 'acc') {
        if (instr.op === '+') {
            // in + op == out
            inputRange = [outputMin - instr.operand2, outputMax - instr.operand2];
        } else if (instr.op === '-') {
            // in - op == out
            inputRange = [outputMin + instr.operand2, outputMax + instr.operand2];
        }
    } else {
        if (instr.op === '+') {
            // op + in = out
            inputRange = [outputMin - instr.operand1, outputMax - instr.operand1];
        } else if (instr.op === '-') {
            // op - in = out
            inputRange = [instr.operand1 - outputMax, instr.operand1 - outputMin];
        }
    }

    if (!inputRange) {
        throw new Error('Missing inputRange');
    }

    if (!instr.comp || !instr.val) {
        return [inputRange];
    }

    // inputRange has the max possible input range that was not affected by the `if`

    // Max range that could have possibly passed through the `if`
    let passThrough: Range | null = [outputMin, outputMax];

    // I'm still not confident that I have all of the corner cases below correct
    if (instr.comp === '<') {
        if (instr.val <= passThrough[0]) {
            // all input vals greater than `val, so they'll all pass through
        } else if (passThrough[0] < instr.val && instr.val < passThrough[1]) {
            passThrough[0] = instr.val;
        } else if (passThrough[1] <= instr.val) {
            passThrough = null;
        }

        if (inputRange[1] < instr.val) {
            // All input values less than `val`, all were processed
        } else if (inputRange[0] < instr.val && instr.val < inputRange[1]) {
            // Not all input vals would have been processed, clamp
            inputRange[1] = instr.val - 1;
        } else if (instr.val <= inputRange[0]) {
            // No input values would have been processed
            inputRange = null;
        }
    } else if (instr.comp === '>') {
        if (passThrough[1] <= instr.val) {
            // All input values less than `val`, all will pass though
        } else if (passThrough[0] <= instr.val && instr.val < passThrough[1]) {
            // Not all of the passthrough values would have passed through
            passThrough[1] = instr.val;
        } else if (instr.val <= passThrough[0]) {
            // None of the passthrough values would have passed through
            passThrough = null;
        }

        if (instr.val < inputRange[0]) {
            // All input values greater than `val`, all were processed
        } else if (inputRange[0] < instr.val && instr.val < inputRange[1]) {
            // Not all input vals would have been processed, clamp
            inputRange[0] = instr.val + 1;
        } else if (inputRange[1] <= instr.val) {
            // No input values would have been processed
            inputRange = null;
        }
    }

    const result = [inputRange, passThrough].filter((r) => r !== null);

    return combineRanges(result);
}

function inRange(val: number, range: Range) {
    return val >= range[0] && val <= range[1];
}

// This only checks the inputs given.
// If there are more valid inputs that would produce the outputs, this wont catch it.
// But it's something.
function validateInstr(instr: Instruction, inputs: Range[], outputs: Range[]) {
    for (const i of inputs) {
        for (let n = i[0]; n <= i[1]; ++n) {
            const output = processInstr(n, instr);
            if (!outputs.some((o) => inRange(output, o))) {
                throw new Error('Invalid input/output ranges');
            }
        }
    }
}

function validateInputs(program: Instruction[], inputs: Range[], output: number) {
    for (const i of inputs) {
        for (let n = i[0]; n <= i[1]; ++n) {
            const output = runProgram(n, program);
            if (output !== 2026) {
                throw new Error('Invalid input ranges: ' + n);
            }
        }
    }
}

export async function runB_v2() {
    const lines = (await fs.readFile('./src/2026/inputs/day11.txt', 'utf-8')).split('\r\n').map((l) => l.trim());

    const instrs = lines.map(parseInstr);

    let outputRanges: Range[] = [[2026, 2026]];

    for (let i = instrs.length - 1; i >= 0; --i) {
        const instr = instrs[i];

        console.log(`${i}: ${lines[i]}`);

        let inputRanges: Range[] = [];
        for (const o of outputRanges) {
            inputRanges.push(...findInputRanges(instr, o));
        }

        inputRanges = combineRanges(inputRanges);

        // const testCase = {l:lines[i], i:inputRanges, o: outputRanges };
        // console.log(JSON.stringify(testCase));

        // validateInstr(instr, inputRanges, outputRanges);

        // validateInputs(instrs.slice(i), inputRanges, 2026);

        outputRanges = inputRanges;

        console.log(outputRanges.map((r) => r[1] - r[0] + 1).reduce((a, n) => a + n, 0));
    }

    console.log(outputRanges.map((r) => r[1] - r[0] + 1).reduce((a, n) => a + n, 0));
}
