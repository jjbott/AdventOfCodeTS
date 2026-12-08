import fs from 'node:fs/promises';

export async function runA(): Promise<void> {
    const lines = (await fs.readFile('./src/2026/inputs/day8.txt', 'utf-8')).split('\r\n').map((l) => l.trim());

    const seed = lines[0].split(' ')[1].trim();
    const start = Number(lines[1].split(' ')[2].trim());
    const len = Number(lines[2].split(' ')[2].trim());

    let str = seed;
    for (let n = 1; str.length < start + len; ++n) {
        for (let i = 0; i < n; ++i) {
            str += str[n * 2 - 2 - i];
        }
    }

    console.log(str);
    console.log(str.substring(start - 1, start + len - 1));
}

function getSourcePos(pos: number, seedLen: number) {
    if( pos < seedLen) return pos;

    /*
      01234567
    0 0
      0 
    1 21

    2 432
    3 6543
    4 07654
      9 8 7 6 5
  */

    const k = Math.floor((-1 + Math.sqrt(1 + 8 * (pos - seedLen))) / 2);
    const startPos = Math.floor((k * (k+1))/2);
    // the string at level k came from pos [((k)*2)...(k)]
    const n = (((k)*2)-(pos-(startPos+seedLen)));

    return n;
}

function getChar(pos: number, seed: string) {
    do {
        pos = getSourcePos(pos, seed.length);
    } while (pos >= seed.length);

    return seed[pos];
}

export async function runB(): Promise<void> {
    const lines = (await fs.readFile('./src/2026/inputs/day8.txt', 'utf-8')).split('\r\n').map((l) => l.trim());

    const seed = lines[0].split(' ')[1].trim();
    const start = Number(lines[1].split(' ')[2].trim()) + 100000000000000;
    const len = Number(lines[2].split(' ')[2].trim());

    let str = "";
    for(let pos = start; pos < (start + len); ++pos) {
        str += getChar(pos - 1, seed);
    }

    console.log(str);
}
