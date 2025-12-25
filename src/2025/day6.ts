import fs from "fs/promises";

export async function runA(): Promise<void> {

    const data = await fs.readFile("./src/2025/inputs/day6.txt", "utf-8");
    const lines = data.split("\r\n");

    const values = lines.slice(0, lines.length - 1).map(l => l.split(' ').filter(i => i).map(Number));
    const ops = lines[lines.length - 1]!.split(' ').filter(i => i);

    let sum = 0;

    for (let i = 0; i < ops.length; ++i) {
        if (ops[i] === '+') {
            let s = 0;
            for (let j = 0; j < values.length; ++j) {
                s += values[j]![i]!;
            }
            sum += s;
        } else {
            let p = 1;
            for (let j = 0; j < values.length; ++j) {
                p *= values[j]![i]!;
            }
            sum += p;
        }
    }

    // 6957525317641
    console.log(sum);

}

export async function runB(): Promise<void> {
    // well this wont be fun
    const data = await fs.readFile("./src/2025/inputs/day6.txt", "utf-8");
    const lines = data.split("\r\n");

    const opsLine = lines[lines.length - 1];

    // Add a '.' at each true delimiter
    for (let i = 1; i < opsLine!.length; ++i) {
        if (opsLine![i] != ' ') {
            for (let j = 0; j < lines.length - 1; ++j) {
                lines[j] = lines[j]!.substring(0, i - 1) + '.' + lines[j]!.substring(i)
            }
        }
    }

    const values = lines.slice(0, lines.length - 1).map(l => l.split('.'));
    const ops = lines[lines.length - 1]!.split(' ').filter(i => i);

    let sum = 0;

    for (let i = 0; i < ops.length; ++i) {
        const valLen = values[0]![i]!.length;
        const rotatedVals = [];
        for (let x = 0; x < valLen; ++x) {
            let v = 0;
            for (let j = 0; j < values.length; ++j) {
                const char = values[j]![i]![x]!;
                if (char !== ' ') {
                    v = (v * 10) + Number(char)
                }
            }
            rotatedVals.push(v);
        }

        if (ops[i] === '+') {
            const s = rotatedVals.reduce((accumulator, currentValue) => {
                return accumulator + currentValue;
            }, 0);
            sum += s;
        }
        else {
            const p = rotatedVals.reduce((accumulator, currentValue) => {
                return accumulator * currentValue;
            }, 1);
            sum += p;
        }

    }
    
    // 13215665360076
    console.log(sum);
}
