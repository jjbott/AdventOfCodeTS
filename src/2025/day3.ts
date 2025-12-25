import fs from 'fs/promises';
import winston from 'winston';

const logger = winston.createLogger({
    level: 'info',
    transports: [new winston.transports.File({ filename: 'day3-debug.log' }), new winston.transports.Console()],
    format: winston.format.printf(({ message }) => message as string)
});

export async function runA(): Promise<void> {
    const data = await fs.readFile('./src/day3.txt', 'utf-8');
    const lines = data.split('\r\n').map((l) => l.split('').map((n) => Number(n)));

    let sum = 0;

    for (const l of lines) {
        const num = [0, 0];
        for (let i = 0; i < l.length; i++) {
            if (l[i] > num[0] && i < l.length - 1) {
                num[0] = l[i];
                num[1] = l[i + 1];
            } else if (l[i] > num[1]) {
                num[1] = l[i];
            }
        }
        sum += 10 * num[0] + num[1];
    }

    console.log(sum);
}

export async function runB(): Promise<void> {
    const data = await fs.readFile('./src/2025/inputs/day3.txt', 'utf-8');
    const lines = data.split('\r\n'); // .map((l) => l.split('').map((n) => Number(n)));

    let sum = 0;

    // Spitballing. This ended up being nonsense.
    // 1213141516171819
    // 789
    // 121
    // * consider 314, it's higher, so use it
    // *** this is a bug, dummy. 213 needs to be considered first
    //    314
    // * 141 is considered at each position, and discard
    // * 415 is considered, and is greater at position 0
    //      415

    for (const l of lines) {

        // final logic is basically:
        // * Use the first 12 digits as our initial "max" number.
        // * For each digit start at index 1:
        //     * Check replacing that digit (and X chars after, as needed) with each position in our curent max.
        //     * take the max of all new numbers found, and set that as our new max.

        // Ex, for line `9191432`, using 3 digit joltages.
        // Initial candidate is 919
        // Consider the substring starting at index 1: `191432`
        //     New Candidates:
        //         `191` (replaced at index 0 of current max)
        //         (no other candidates, because the digits would end up at the same place, or sliding to the right, which would be bad)
        //     None greater than 919, so no change.
        // Consider the substring starting at index 2: `91432`
        //     New Candidates:
        //         `914` (replaced at index 0 of current max)
        //         `991` (replaced at index 1 of current max)
        //     991 > 919, so new max is 991
        // Consider the substring starting at index 3: `1432`
        //     New Candidates:
        //         `143` (replaced at index 0 of current max)
        //         `914` (replaced at index 1 of current max)
        //         `991` (replaced at index 2 of current max)
        //     None greater than 991, so no change.
        // Consider the substring starting at index 4: `432`
        //     New Candidates:
        //         `432` (replaced at index 0 of current max)
        //         `943` (replaced at index 1 of current max)
        //         `994` (replaced at index 2 of current max)
        //     944 > 991, so new max is 994
        // Keep on truckin, check remaining cases
        // Max is 994 at the end


        logger.info('Processing line:');
        logger.info(l);
        let num = l.substring(0, 12);
        let digitIndexes = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

        for (let i = 1; i < l.length; i++) {
            const remainingChars = l.length - i;
            const startIndex = Math.max(0, 12 - remainingChars);

            let max = num;
            let maxIndexes = [...digitIndexes];

            for (let j = startIndex; j < num.length; j++) {
                logDebug(l, digitIndexes);

                const fixed = num.substring(0, j);
                const potentialReplace = num.substring(j, num.length);
                logDebug(l, digitIndexes, j, 'P');

                const candidate = l.substring(i, i + potentialReplace.length);
                // console.log('C: ' + ' '.repeat(i) + candidate);
                logger.debug('C: ' + ' '.repeat(i) + candidate + '\n');

                if (i <= digitIndexes[j]) {
                    // this can be at the top of the loop, but it's here so I can see the above values when debugging

                    // don't place digits further back than they started.
                    // Ex: for a 3 digit case, with line `12345`, and num `123`
                    // we should never consider the new string `112`, because `12` can't slide backwards like that. Uh. does that make sense?
                    // console.log('ignored');
                    logger.debug('ignored\n');
                    break;
                }

                if (candidate > potentialReplace) {
                    const t = fixed + candidate;
                    if (t > max) {
                        max = t;
                        // console.log(`${i} ${j} ${potentialReplace} ${candidate} ${max}`);
                        logger.debug(`${i} ${j} ${potentialReplace} ${candidate} ${max}\n`);
                        maxIndexes = [...digitIndexes];
                        for (let d = j; d < 12; ++d) {
                            maxIndexes[d] = i + (d - j);
                        }
                    }
                    // break;
                }
            }
            num = max;
            digitIndexes = [...maxIndexes];
        }
        logDebug(l, digitIndexes, 0, 'F');

        sum += Number(num);
    }

    // 170371185255900 . Phew first try
    console.log(sum);
    logger.info(sum);
}

// Write a candidate number, with each char in the position of the original line.
// Ex: for line `12131415` and candidate `245`:
// line: `12131415`
//  log: ` 2   4 5`
function logDebug(l: string, digitIndexes: number[], start: number = 0, type: string = 'D'): void {
    let debug = ' '.repeat(l.length);
    for (let x = start; x < 12; x++) {
        debug = debug.substring(0, digitIndexes[x]) + l[digitIndexes[x]] + debug.substring(digitIndexes[x] + 1);
    }
    logger.debug(type + ': ' + debug);
}
