import fs from 'node:fs/promises';

type Color = 'r' | 'o' | 'y' | 'g' | 'b' | 'v';
type Code = '?' | Color;

function checkSingleColorPeriod(code: Code[], period: number, index: number) {
    const color = code[index] as Color;
    for (let i = index % period; i < code.length; i += period) {
        if (code[i] !== '?' && code[i] !== color) {
            return false;
        }
    }
    return true;
}

function checkColorPeriod(code: Code[], period: number, check: boolean = true) {
    const solution = [...code];

    for (let i = 0; i < code.length; ++i) {
        if (code[i] !== '?') {
            if (!checkSingleColorPeriod(code, period, i)) {
                return false;
            }
            for (let j = i % period; j < code.length; j += period) {
                // safety net
                if (solution[j] !== '?' && solution[j] !== solution[i]) {
                    throw new Error('invalid period found somehow');
                }
                solution[j] = solution[i];
            }
        }
    }

    // Check the solution, replacing each ? with 'r'
    if (
        check &&
        !checkColorPeriod(
            solution.map((s) => (s === '?' ? 'r' : s)),
            period,
            false
        )
    ) {
        throw new Error('invalid solution found somehow');
    }

    return solution;
}

function formatSolution(code: Code[], period: number) {
    const formatted = [];
    for (let i = 0; i < code.length; ++i) {
        formatted.push(code[i]);
        if ((i + 1) % period === 0) {
            formatted.push('_');
        }
    }
    return formatted.join('');
}

export async function runA(): Promise<void> {
    const data = await fs.readFile('./src/2026/inputs/day4.txt', 'utf-8');
    const codes = data.split('\r\n').map((l) => [...l]) as Code[][];

    const solutions = [] as [Code[], number, string][];

    let count = 0;
    for (const code of codes) {
        const colorCount = Object.keys(
            Object.groupBy(
                code.filter((c) => c !== '?'),
                (c) => c
            )
        ).length;
        if (colorCount === 0 || colorCount === 1) {
            count++;

            solutions.push([code, 1, code.join('')]);

            // console.log(`${code.join('')} 1`);

            continue;
        }

        // Most of the debugging code in here was tracking down a bug caused by missing `=` here. Oops
        for (let period = colorCount; period <= code.length; ++period) {
            if (period === code.length) {
                // If we made it this far, no need to check.
                // The instructions will be the length of the entire code
                count += period;
                solutions.push([code, period, code.join('')]);
                // console.log(`${code.join('')} ${len}`);
            } else {
                const solution = checkColorPeriod(code, period);
                if (solution) {
                    count += period;
                    solutions.push([code, period, formatSolution(solution, period)]);
                    // console.log(`${code.join('')}\t${len}\t${formatSolution(solution, len)}`);
                    break;
                }
            }
        }
    }

    // Debugging code
    /*
    // Output all solutions so I can scan for bad ones.
    solutions.sort((a,b) => a[1]-b[1]);
    for(const solution of solutions) {
        await fs.appendFile('C:/repos/AdventOfCodeTS/src/2026/inputs/day4.log', `${solution[0].join('')}\t${solution[1]}\t${solution[2]}\r\n`);
        console.log(`${solutions[i][0].join('')}\t${solutions[i][1]}\t${solutions[i][2]}`);
    }
    */

    // Debugging code
    /*
    // Make sure every code has a corresponding entry in the solutions 
    for(let i = 0; i < codes.length; ++i) {
        const code = codes[i].join('');
        const solution = solutions[i][0].join('');
        if ( code !== solution ) {
            console.log(`${i} ${code} ${solution}`);
        }
    }

    // make sure the solution sum matches what we expect
    const sum = solutions.reduce((a, s) => a + s[1], 0);
    console.log(sum);
    */
    console.log(count);
}

// This is just `runA` with the code parser tweaked to ignore newlines.
// I could refactor since most of the code is the same, but nah
export async function runB(): Promise<void> {
    const data = await fs.readFile('./src/2026/inputs/day4.txt', 'utf-8');
    const codes = data
        .replaceAll('\r', '')
        .replaceAll('\n', '')
        .split('\r\n')
        .map((l) => [...l]) as Code[][];

    const solutions = [] as [Code[], number, string][];

    let count = 0;
    for (const code of codes) {
        const colorCount = Object.keys(
            Object.groupBy(
                code.filter((c) => c !== '?'),
                (c) => c
            )
        ).length;
        if (colorCount === 0 || colorCount === 1) {
            count++;

            continue;
        }

        for (let period = colorCount; period <= code.length; ++period) {
            if (period === code.length) {
                // If we made it this far, no need to check.
                // The instructions will be the length of the entire code
                count += period;
                solutions.push([code, period, code.join('')]);
                // console.log(`${code.join('')} ${len}`);
            } else {
                const solution = checkColorPeriod(code, period);
                if (solution) {
                    count += period;
                    solutions.push([code, period, formatSolution(solution, period)]);
                    // console.log(`${code.join('')}\t${len}\t${formatSolution(solution, len)}`);
                    break;
                }
            }
        }
    }

    // Debugging code
    /*
    // Output all solutions so I can scan for bad ones.
    solutions.sort((a,b) => a[1]-b[1]);
    for(const solution of solutions) {
        await fs.appendFile('C:/repos/AdventOfCodeTS/src/2026/inputs/day4.log', `${solution[0].join('')}\t${solution[1]}\t${solution[2]}\r\n`);
        console.log(`${solutions[i][0].join('')}\t${solutions[i][1]}\t${solutions[i][2]}`);
    }
    */

    // Debugging code
    /*
    // Make sure every code has a corresponding entry in the solutions 
    for(let i = 0; i < codes.length; ++i) {
        const code = codes[i].join('');
        const solution = solutions[i][0].join('');
        if ( code !== solution ) {
            console.log(`${i} ${code} ${solution}`);
        }
    }

    // make sure the solution sum matches what we expect
    const sum = solutions.reduce((a, s) => a + s[1], 0);
    console.log(sum);
    */

    console.log(count);
}
