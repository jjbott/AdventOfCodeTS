import fs from 'fs/promises';

export async function runA(): Promise<void> {
    const data = await fs.readFile('./src/025/inputs/day2.txt', 'utf-8');
    const ranges = data.split(',').map((r) => r.split('-').map((n) => Number(n)));

    let sum = 0;

    for (let [start, end] of ranges) {
        console.log(`Processing range ${start}-${end}`);

        let startStr = start.toString();
        let endStr = end.toString();

        // If start and end are the same length and both have odd length, we won't find any matches. So skip em.
        if (startStr.length === endStr.length && startStr.length % 2 !== 0 && endStr.length % 2 !== 0) {
            continue;
        }

        // Adjust starts with odd lengths to be the next valid even-length number
        // Ex: 999 -> 1000
        if (startStr.length > 1 && startStr.length % 2 !== 0) {
            start = Number('1' + '0'.repeat(startStr.length));
        }
        //12345
        // 9999
        // Similar for ends with odd lengths, but go the other way
        if (startStr.length > 1 && endStr.length % 2 !== 0) {
            end = Number('9'.repeat(endStr.length - 1));
        }

        startStr = start.toString();
        endStr = end.toString();

        if (startStr.length !== endStr.length) {
            // do something special here, if we hit it, I think.
            const g = 56;
        }

        let x: number;
        if (startStr.length === 1) {
            // For a range like `9-12`, we can't use `9` as the seed because that'd miss 11.
            // So use 1 any time we have a single digit
            x = 1;
        } else {
            // chop `start` in half for the seed
            x = Number(startStr.substring(0, startStr.length / 2));
        }

        while (true) {
            // double it up
            const candidate = Number(x.toString() + x.toString());
            if (candidate > end) {
                break;
            }

            if (candidate >= start && candidate <= end) {
                console.log(`Found ${candidate}`);
                sum += candidate;
            }

            // increase the "seed", trying again until we blow past "end"
            x += 1;
        }
    }

    console.log(sum);
}

export async function runB(): Promise<void> {
    const data = await fs.readFile('./src/2025/inputs/day2.txt', 'utf-8');
    const ranges = data.split(',').map((r) => r.split('-').map((n) => Number(n)));

    let sum = 0;

    // We'll find the same ids multiple times, so use a Set to ignore duplicates
    // Ex: 1111_1111, 11_11_11_11, 1_1_1_1_1_1_1_1 are all the same id
    const found = new Set<number>();

    for (const [start, end] of ranges) {
        console.log(`Processing range ${start}-${end}`);

        const startStr = start.toString();
        const endStr = end.toString();

        if (startStr.length !== endStr.length) {
            // do something special here, if we hit it, I think.
            const g = 56;
        }

        // we'll use the `start` as a seed
        let x: number;
        if (startStr.length === 1) {
            // For a range like `9-12`, we can't use `9` as the seed because that'd miss 11.
            // So use 1 any time we have a single digit
            x = 1;
        } else {
            // Trim the last digit off of `start` until it's a length that either divides into `start` or `end`. That'll be our starting point.
            let c = startStr.slice(0, -1);
            while ((startStr.length % c.length !== 0) || (endStr.length % c.length !== 0)) {
                c = c.slice(0, -1);
            }
            x = Number(c);
        }

        if (x < 10) {
            // For a range like `9-12`, we can't use `9` as the seed because that'd miss 11.
            // So use 1 any time we have a single digit
            // Yes this is duplicate logic.
            x = 1;
        }

        while (x.toString().length >= 1) {
            // Copy the candidate "seed". We'll use it to iterate
            let y = x;

            // This used to be `while (endStr.length === y.toString())`.
            // The intent was that we'd (for example) iterate 1 through 9 and stop. 
            // The assumption being that we started with a seed that is as long as possible, to continuing to `10` would be bad.

            // In reality that was nonsense. 
            // Example range: '990-1100`
            // Using `9` We'd find `999` correctly. 
            // But since continuing to `10` leaves us with a seed that divides into the end range, we need to continue in order to find `1010`.
            while (endStr.length % y.toString().length === 0) {
                const candidates: number[] = [];

                let isValid = false;
                // Duplicate `y` until its length >= startStr.length
                // This will be our first candidate.
                let c = y.toString();
                while (c.length < startStr.length) {
                    isValid = true;
                    c += y;
                }

                // Make sure we've duplicated the string at least once
                // Otherwise, for example, it'll use `1` as a potential candidate for `1-20`, and it's not.
                if (isValid) {
                    candidates.push(Number(c));
                }

                if (startStr.length < endStr.length) {
                    // if start and end are different lengths, we may have another candidate to try
                    // Ex: `1-21`
                    // The above would find `1` but throw it away.
                    // This will go further to find `11` as a valid candidate
                    while (c.length < endStr.length) {
                        c += y;
                    }
                    candidates.push(Number(c));
                }

                let inRange = false;

                for (const candidate of candidates) {

                    if (candidate <= end) {
                        inRange = true;
                    }

                    if (candidate >= start && candidate <= end && !found.has(candidate)) {
                        console.log(`Found ${candidate}`);
                        sum += candidate;
                        found.add(candidate);
                    }
                }

                // No candidates were in range, so break out since further iterations could only be worse.
                if ( !inRange ) {
                    break;
                }

                // Add 1 to our seed and keep on truckin.
                y += 1;
            }

            if (x < 10) {
                break;
            }

            // Trim the last digit off of of our original seed.
            x = Number(x.toString().slice(0, -1));

            if (x < 10) {
                // For a range like `9-12`, we can't use `9` as the seed because that'd miss 11.
                // So use 1 any time we have a single digit
                // Yes this is duplicate logic.
                x = 1;
            }
        }
    }

    // 31898925905
    // 31898925685
    console.log(sum);
}