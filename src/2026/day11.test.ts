import { describe, expect, it } from 'vitest';
import { Range, combineRanges, findInputRanges, parseInstr } from './day11';

describe('findInputRanges', () => {
    it.each([
        // I have more test cases, but leaving them out because they contain bits of my input
        // From example
        {"l":"acc = 4765 - acc if acc < 2382","i":[[2380,2381],[2384,2385]],"o":[[2384,2385]]},
        {"l":"acc = acc + 1 if acc > 2380","i":[[2380,2380],[2383,2384]],"o":[[2380,2381],[2384,2385]]}
    ] as {
        l: string;
        i: Range[];
        o: Range[];
    }[])('does good things: $l', ({ l, i, o }) => {
        const instr = parseInstr(l);
        const actualInputs = combineRanges(o.map(output => findInputRanges(instr, output)).flat());

        expect(actualInputs.length).toEqual(i.length);
        for(let x = 0; x < actualInputs.length; ++x) {
            expect(actualInputs[x][0]).toEqual(i[x][0]);
            expect(actualInputs[x][1]).toEqual(i[x][1]);
        }
    });
});
