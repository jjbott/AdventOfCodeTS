import fs from 'fs/promises';

type Button = number[];

export async function runA(): Promise<void> {
    const data = await fs.readFile('./src/2025/inputs/day10.txt', 'utf-8');
    const machines = data
        .split('\r\n')
        .map((line) => line.split(' '))
        .map((line) => ({
            target: line[0]
                .slice(1, -1)
                .split('')
                .map((c) => c === '#'),
            buttons: line.slice(1, -1).map((b) => b.slice(1, -1).split(',').map(Number)) as Button[],
            joltages: line.slice(-1).map((j) => j.slice(1, -1).split(',').map(Number))
        }));

    // const g = 56;

    let count = 0;

    for (const machine of machines) {
        const initial = Array(machine.target.length).fill(false) as boolean[];

        const queue = machine.buttons.map((b, i) => ({
            state: [...initial],
            press: i,
            pressed: new Set<number>()
        }));

        let minLength = Infinity;

        while (queue.length > 0) {
            const current = queue.shift()!;

            if (minLength <= current.pressed.size + 1) {
                break;
            }

            for (const b of machine.buttons[current.press]) {
                current.state[b] = !current.state[b];
            }

            current.pressed.add(current.press);

            if (current.state.every((v, i) => v === machine.target[i])) {
                console.log(`Found solution with buttons: ${[...current.pressed].join(',')}`);
                if (minLength > current.pressed.size) {
                    minLength = current.pressed.size;
                }
                break;
            }

            for (let i = current.press + 1; i < machine.buttons.length; ++i) {
                queue.push({
                    state: [...current.state],
                    press: i,
                    pressed: new Set<number>(current.pressed)
                });
            }
        }

        count += minLength;
    }

    console.log(count);
}

function pushButton(state: number[], button: Button, count: number = 1): number[] {
    const newState = [...state];
    for (const b of button) {
        newState[b] = newState[b] - count;
    }
    return newState;
}

function* spread(value: number, count: number, maxPer: number[]): Generator<number[]> {
    if (count <= 1) {
        if ( value <= maxPer[0]) {
            yield [value];
        }
        return;
    }

    if ( value > maxPer.reduce((a, b) => a + b, 0)) {
        return;
    }

    if (value === 0) {
        yield Array(count).fill(0);
        return;
    }

    for (let i = Math.min(value, maxPer[0]); i >= 0; --i) {
        for (const s of spread(value - i, count - 1, maxPer.slice(1))) {
            yield [i, ...s];
        }
    }
}

interface Machine {
    // No "target", only using this type in part 2
    buttons: Button[];
    joltages: number[];
}

interface Result {
    pushCount: number[];
    buttons: Button[];
}

function solveMachine(machine: Machine, depth: number = 0): {minCount: number, result: Result[]} | null {

    // General idea is:
    // * Find an "easy" joltage to solve. I used "the joltage that is affected by the fewest buttons"
    // * For that set of buttons, we know we need to click a combination of that the joltage amount of times.
    // * So, for every valid combination:
    //     * Create a new machine, copying the current.
    //     * Apply the button clicks to the new machine.
    //     * If this machine is now solved, check if it's the best so far. Store it off if so
    //     * Remove the buttons we just clicked from the new machine. 
    //       We know that clicking them any more times would make the joltage too high, so they're now irrelevant
    //     * Recursively perform the above for the new machine.
    //         * If the recursion found a valid solution, check if the total count of our clicks plus the found clicks is less than the minimum. If so, store it off.    


    // since now a machine can be derived from a larger machine, some of the below
    // could be precalculated once and reused.
    // But I can't brain that right now. If its too slow, think about doing that, ok?
    // Narrator: He never did

    const buttonsByIndex: Record<number, number[]> = {};
    for (let i = 0; i < machine.buttons.length; ++i) {
        for (const b of machine.buttons[i]) {
            buttonsByIndex[b] = buttonsByIndex[b] ?? [];
            buttonsByIndex[b].push(i);
        }
    }
    const easiestIndexes = Object.entries(buttonsByIndex)
        .sort((a, b) => a[1].length - b[1].length)
        .map((e) => [Number(e[0]), e[1]] as [number, number[]]);

    const easiestTarget = machine.joltages[easiestIndexes[0][0]];

    const maxClicksPerButton = Array(machine.buttons.length).fill(0) as number[];
    for (let i = 0; i < machine.buttons.length; ++i) {
        maxClicksPerButton[i] = Math.min(...machine.buttons[i].map((b) => machine.joltages[b]));
    }

    let minCount = null;
    const minButtons = easiestIndexes[0][1].map(i => machine.buttons[i]);

    let minResultChain = [] as Result[];

    let spreadCount = 0;
    for (const s of spread(
        easiestTarget,
        easiestIndexes[0][1].length,
        easiestIndexes[0][1].map((i) => maxClicksPerButton[i])
    )) {
        ++spreadCount;

        if ( spreadCount % 10000 === 0) {
            console.log(`        ${depth}:${spreadCount}`);
        }

        if (s.reduce((a, b) => a + b, 0) !== easiestTarget) {
            throw new Error('I broke it');
        }

        let state = [...machine.joltages];

        for (let i = 0; i < s.length; ++i) {
            const buttonIndex = easiestIndexes[0][1][i];
            state = pushButton(state, machine.buttons[buttonIndex], s[i]);
        }
        
        if (state.some((v) => v < 0)) {
            //throw new Error('ya blew it!')
            // `maxClicksPerButton` can't guarantee we'll be good, since it focuses solely on the "easy" index.
            // Other indexes could go negative. If so, this is a dead end.
            continue;
        }

        if (state.every((v) => v === 0)) {
            const count = s.reduce((a, b) => a + b, 0);
            if ( (minCount ?? Infinity) > count ) {
                minCount = count;
                minResultChain = [{pushCount: [...s], buttons: minButtons}];
            }
            //throw new Error('holy cow you did it. now what?')
            continue; 
        }

        if ( machine.buttons.length <= 1 ) {
            // can't iterate any more, dead end.
            continue;
        }

        const newButtons = [];
        for (let i = 0; i < machine.buttons.length; ++i) {
            // for the current version of the "spread", we can not click these buttons anymore.
            // Otherwise `easiestIndexes` would get too much voltage
            if (!easiestIndexes[0][1].includes(i)) {
                newButtons.push(machine.buttons[i]);
            }
        }

        const result = solveMachine({
            buttons: newButtons,
            joltages: state
        }, depth + 1);

        if ( result !== null ) {
            const count = result.minCount + s.reduce((a, b) => a + b, 0);
            if ( (minCount ?? Infinity) > count ) {

                minCount = count;
                minResultChain = [{pushCount: [...s], buttons: minButtons}, ...result.result];
            }
            //throw new Error('holy cow you did it. now what?')
            continue; 
        }
        
    }

    if (minCount !== null) {
        return { minCount, result: minResultChain };
    }

    return null;
}

export async function runB(): Promise<void> {
    const data = await fs.readFile('./src/2025/inputs/day10.txt', 'utf-8');
    const machines = data
        .split('\r\n')
        .map((line) => line.split(' '))
        .map((line) => ({
            target: line[0]
                .slice(1, -1)
                .split('')
                .map((c) => c === '#'),
            buttons: line.slice(1, -1).map((b) => b.slice(1, -1).split(',').map(Number)) as Button[],
            joltages: line.slice(-1)[0].slice(1, -1).split(',').map(Number)
        }));

    let count = 0;

    for (const machine of machines) {

        console.log(machine.joltages.join(','));
        const c = solveMachine(machine);
        if ( c === null) {
            throw new Error('No solution found');
        }
        console.log(`     ${c.minCount}`);
        for ( const r of c.result ) {
            for( let i = 0; i < r.pushCount.length; ++i ) {
                if ( r.pushCount[i] > 0 ) {
                    console.log(`         Button ${r.buttons[i].join(',')} x ${r.pushCount[i]}`);
                }
            }
        }
        count += c.minCount;
    }

    // 5052 // too low
    // 16978 thank goodness
    console.log(count);
}
