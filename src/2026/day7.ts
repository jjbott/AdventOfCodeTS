/* eslint-disable no-cond-assign */
import fs from 'node:fs/promises';

interface Coord {
    x: number;
    y: number;
}

interface At {
    id: string;
    pos: Coord;
}

interface Between {
    id: string;
    idA: string;
    idB: string;
}

interface Offset {
    id: string;
    idA: string;
    offset: Coord;
}

type Rule = At | Between | Offset;

interface Found {
    rule: Rule;
    pos: Coord;
}

function parseLine(line: string): Rule {
    let match: RegExpMatchArray | null;
    // BWG is at 15008,13926
    if ((match = line.match(/^(.*) is at (\d+),(\d+)$/))) {
        return { id: match[1], pos: { x: Number(match[2]), y: Number(match[3]) } };
    }
    // MC is between GCSW and JM
    else if ((match = line.match(/^(.+) is between (.+) and (.+)$/))) {
        return { id: match[1], idA: match[2], idB: match[3] };
    }
    // ND is -193,-193 from PDMWH
    else if ((match = line.match(/^(.+) is ([-+]\d+),([-+]\d+) from (.+)$/))) {
        return { id: match[1], offset: { x: Number(match[2]), y: Number(match[3]) }, idA: match[4] };
    }

    throw new Error('Unknown line: ' + line);
}

export async function runA(): Promise<void> {
    const lines = (await fs.readFile('./src/2026/inputs/day7.txt', 'utf-8')).split('\r\n').map((l) => l.trim());
    const rules = lines.map((l) => parseLine(l));

    const unknown = Object.fromEntries(rules.map((r) => [r.id, r]));
    const known: Record<string, Found> = {};

    let iteration = 0;
    while (iteration < 1000) {
        for (const rule of Object.values(unknown)) {
            if (rule.id === 'WTW') {
                const g = 56;
            }

            if ('pos' in rule) {
                known[rule.id] = { rule, pos: rule.pos };
                delete unknown[rule.id];
            } else if ('offset' in rule && known[rule.idA]) {
                known[rule.id] = {
                    rule,
                    pos: { x: known[rule.idA].pos.x + rule.offset.x, y: known[rule.idA].pos.y + rule.offset.y }
                };
                delete unknown[rule.id];
            } else if ('idB' in rule && known[rule.idA] && known[rule.idB]) {
                known[rule.id] = {
                    rule,
                    pos: {
                        x: (known[rule.idA].pos.x + known[rule.idB].pos.x) / 2,
                        y: (known[rule.idA].pos.y + known[rule.idB].pos.y) / 2
                    }
                };
                delete unknown[rule.id];
            }
            // part 2 rules
            // Between rules, one known and the other is an offset to us.
            else if (
                'idB' in rule &&
                (known[rule.idA] || known[rule.idB]) &&
                (unknown[rule.idA] ?? unknown[rule.idB]) &&
                'offset' in (unknown[rule.idA] ?? unknown[rule.idB]) &&
                ((unknown[rule.idA] ?? unknown[rule.idB]) as Offset).idA === rule.id
            ) {
                const offsetRule = (unknown[rule.idA] ?? unknown[rule.idB]) as Offset;
                const anchorRule = known[rule.idA] ?? known[rule.idB];

                // we know the offset pos then, its double its offset from the anchor.
                known[offsetRule.id] = {
                    rule,
                    pos: {
                        x: known[anchorRule.rule.id].pos.x - offsetRule.offset.x * 2,
                        y: known[anchorRule.rule.id].pos.y - offsetRule.offset.y * 2
                    }
                };
                delete unknown[offsetRule.id];
            }
            // Between rules, both unknown and one is an offset. Convert us to an offset as well
            else if (
                // we're a between
                'idB' in rule &&
                // Both are unknown
                unknown[rule.idA] &&
                unknown[rule.idB] &&
                // One is an offset
                ('offset' in unknown[rule.idA] || 'offset' in unknown[rule.idB]) &&
                // One is not an offset
                (!('offset' in unknown[rule.idA]) || !('offset' in unknown[rule.idB]))
            ) {
                const offsetRule = ('offset' in unknown[rule.idA] ? unknown[rule.idA] : unknown[rule.idB]) as Offset;
                if (offsetRule.idA === rule.id) {
                    // Convert this rule to an offset
                    const otherRuleId = offsetRule.id === rule.idA ? rule.idB : rule.idA;

                    unknown[rule.id] = {
                        id: rule.id,
                        offset: offsetRule.offset,
                        idA: otherRuleId
                    };
                }
            }
        }

        if (known['X']) {
            console.log(`${known['SHOVEL'].pos.x},${known['SHOVEL'].pos.y}`);
            return;
        }

        iteration++;
    }

    const seen = new Set<string>();
    const queue: Rule[] = [unknown.X];
    while (queue.length > 0) {
        const c = queue.shift()!;

        if (seen.has(c.id)) {
            continue;
        }

        seen.add(c.id);

        if ('idA' in c) {
            if (unknown[c.idA]) {
                console.log(`${c.id} -> ${c.idA}`);
                queue.push(unknown[c.idA]);
            } else if (known[c.idA]) {
                console.log(`${c.id} -> !${c.idA}`);
                queue.push(known[c.idA].rule);
            } else {
                console.log(`${c.id} -> ?${c.idA}`);

                const r = Object.values(rules).filter(
                    (r) => ('idA' in r && r.idA === c.idA) || ('idB' in r && r.idB === c.idA)
                );
                for (const rule of r) {
                    queue.push(rule);
                }
            }
        }
        if ('idB' in c) {
            if (unknown[c.idB]) {
                console.log(`${c.id} -> ${c.idB}`);
                queue.push(unknown[c.idB]);
            } else if (known[c.idB]) {
                console.log(`${c.id} -> !${c.idB}`);
                queue.push(known[c.idB].rule);
            } else {
                console.log(`${c.id} -> ?${c.idB}`);

                const r = Object.values(rules).filter(
                    (r) => ('idA' in r && r.idA === c.idB) || ('idB' in r && r.idB === c.idB)
                );
                for (const rule of r) {
                    queue.push(rule);
                }
            }
        }
    }

    /*
    const p = [];
    for(const f of Object.values(known)) {
        if ( 'idA' in f.rule ) {
            p.push(f.pos);
            p.push(known[f.rule.idA].pos);
        }
        if ( 'idB' in f.rule ) {
            p.push(f.pos);
            p.push(known[f.rule.idB].pos);
        }
    }

    const s = '[' + p.map(c => `(${c.x},${c.y})`).join(',') + ']';
    console.log(s);
    */

    const g = 56;
}

type Rule2 = { line: string } & (At | Between | Offset);

interface Found2 {
    rule: Rule2;
    pos: Coord;
}

export async function runB(): Promise<void> {
    const lines = (await fs.readFile('./src/2026/inputs/day7.txt', 'utf-8')).split('\r\n').map((l) => l.trim());
    const rules = lines.map((l) => ({ ...parseLine(l), line: l }));

    const betweens = rules.filter((r) => 'idB' in r);
    for (const b1 of betweens) {
        for (const b2 of betweens) {
            if (
                b1 !== b2 &&
                b1.id === b2.id &&
                (b1.idA === b2.idA || b1.idB === b2.idB || b1.idA === b2.idB || b1.idB === b2.idA)
            ) {
                // Betweens with matching ids and 1 anchor in common.
                // means the other achors are the same position
                const oddIdsOut = Object.values(Object.groupBy([b1.idA, b1.idB, b2.idA, b2.idB], (id) => id))
                    .filter((a) => a!.length === 1)
                    .flat();
                // These ids are at the same position. Add offset rules for them, so if either resolve, they both resolve
                rules.push({
                    id: oddIdsOut[0]!,
                    offset: { x: 0, y: 0 },
                    idA: oddIdsOut[1]!,
                    line: `${oddIdsOut[0]!} is 0,0 from ${oddIdsOut[1]!}`
                });
                rules.push({
                    id: oddIdsOut[1]!,
                    offset: { x: 0, y: 0 },
                    idA: oddIdsOut[0]!,
                    line: `${oddIdsOut[1]!} is 0,0 from ${oddIdsOut[2]!}`
                });
            }
            else if (
                b1 !== b2 &&
                b1.id !== b2.id &&
                (b1.idA === b2.idA && b1.idB === b2.idB)
            ) {
                // Betweens with anchors in common
                // means the id positions are the same position
                rules.push({
                    id: b1.id,
                    offset: { x: 0, y: 0 },
                    idA: b2.id,
                    line: `${b1.id} is 0,0 from ${b2.id}`
                });
                rules.push({
                    id: b2.id,
                    offset: { x: 0, y: 0 },
                    idA: b1.id,
                    line: `${b2.id} is 0,0 from ${b2.id}`
                });
            }
        }
    }

    /*
    const m = rules.flatMap(r => {
        const g = [];
        if ( 'idA' in r ) {
            g.push([r.id, r.idA]);
        }
        if ( 'idB' in r ) {
            g.push([r.id, r.idB]);
        }
        return g;
    })
    console.log(m.map(r => `${r[0]} -- ${r[1]}`).join("\n"));
*/
    const unknown = Object.groupBy(rules, (r) => r.id);
    const known: Record<string, Found2> = {};

    let iteration = 0;
    while (iteration < 10000) {
        for (const kv of Object.entries(unknown)) {
            for (let i = 0; i < kv[1]!.length; ++i) {
                const rule = kv[1]![i];

                // ID has been located through other rule...
                if (known[rule.id]) {
                    // ... and we're an offset with an unknown target
                    if ('offset' in rule && !known[rule.idA]) {
                        // Set the position from the target by subtracting offset from ourselves
                        known[rule.idA] = {
                            rule,
                            pos: { x: known[rule.id].pos.x - rule.offset.x, y: known[rule.id].pos.y - rule.offset.y }
                        };
                        kv[1]!.splice(i, 1);
                        --i;
                    }
                    // ... and we're a 'between' with an unknown target
                    else if ('idB' in rule && !!known[rule.idA] !== !!known[rule.idB]) {
                        const ourPos = known[rule.id].pos;
                        const knownPos = (known[rule.idA] ?? known[rule.idB]).pos;
                        const unknownId = known[rule.idA] ? rule.idB : rule.idA;
                        const delta = { x: knownPos.x - ourPos.x, y: knownPos.y - ourPos.y };
                        const target = { x: ourPos.x - delta.x, y: ourPos.y - delta.y };

                        known[unknownId] = {
                            rule,
                            pos: target
                        };
                        kv[1]!.splice(i, 1);
                        --i;
                    } else if ('idB' in rule && !known[rule.idA] && !known[rule.idB]) {
                        // ... and we're a 'between' with an 2 unknown targets.
                        // Cant do anything about it for now.
                    } else {
                        const g = 56;
                        kv[1]!.splice(i, 1);
                        --i;
                    }
                } else if ('pos' in rule) {
                    known[rule.id] = { rule, pos: rule.pos };
                    kv[1]!.splice(i, 1);
                    --i;
                } else if ('offset' in rule && known[rule.idA]) {
                    known[rule.id] = {
                        rule,
                        pos: { x: known[rule.idA].pos.x + rule.offset.x, y: known[rule.idA].pos.y + rule.offset.y }
                    };
                    kv[1]!.splice(i, 1);
                    --i;
                } else if ('idB' in rule && known[rule.idA] && known[rule.idB]) {
                    known[rule.id] = {
                        rule,
                        pos: {
                            x: (known[rule.idA].pos.x + known[rule.idB].pos.x) / 2,
                            y: (known[rule.idA].pos.y + known[rule.idB].pos.y) / 2
                        }
                    };
                    kv[1]!.splice(i, 1);
                    --i;
                } else if (
                    'idB' in rule &&
                    (known[rule.idA] || known[rule.idB]) &&
                    !!known[rule.idA] !== !!known[rule.idB]
                ) {
                    // between rule with 1 known
                    const knownRule = (known[rule.idA] ?? known[rule.idB]);
                    const unknownRules = rules.filter(r => r.id === knownRule.rule.id);
                    const offsetToUs = unknownRules?.filter((r) => 'offset' in r && r.idA === rule.id) ?? [];
                    if (offsetToUs.length === 1) {
                        const g = 56;
                        const offsetRule = offsetToUs[0] as Offset;
                        const anchor = (known[rule.idA] ?? known[rule.idB]).pos;

                        known[knownRule.rule.id] = {
                            rule: offsetToUs[0],
                            pos: {
                                x: anchor.x - offsetRule.offset.x * 2,
                                y: anchor.y - offsetRule.offset.y * 2
                            }
                        };
                        //delete unknown[offsetRule.id];
                    }
                }
            }

            if (kv[1]!.length <= 0) {
                delete unknown[kv[0]];
            }

            // part 2 rules
            // Between rules, one known and the other is an offset to us.
            /*
            else if (
                'idB' in rule &&
                (known[rule.idA] || known[rule.idB]) &&
                (unknown[rule.idA] ?? unknown[rule.idB]) &&
                'offset' in (unknown[rule.idA] ?? unknown[rule.idB]) &&
                ((unknown[rule.idA] ?? unknown[rule.idB]) as Offset).idA === rule.id
            ) {
                const offsetRule = (unknown[rule.idA] ?? unknown[rule.idB]) as Offset;
                const anchorRule = known[rule.idA] ?? known[rule.idB];

                // we know the offset pos then, its double its offset from the anchor.
                known[offsetRule.id] = {
                    rule,
                    pos: {
                        x: known[anchorRule.rule.id].pos.x - offsetRule.offset.x * 2,
                        y: known[anchorRule.rule.id].pos.y - offsetRule.offset.y * 2
                    }
                };
                delete unknown[offsetRule.id];
            }
            // Between rules, both unknown and one is an offset. Convert us to an offset as well
            else if (
                // we're a between
                'idB' in rule &&
                // Both are unknown
                unknown[rule.idA] &&
                unknown[rule.idB] &&
                // One is an offset
                ('offset' in unknown[rule.idA] || 'offset' in unknown[rule.idB]) &&
                // One is not an offset
                (!('offset' in unknown[rule.idA]) || !('offset' in unknown[rule.idB]))
            ) {
                const offsetRule = (('offset' in unknown[rule.idA]) ? unknown[rule.idA] : unknown[rule.idB]) as Offset;
                if ( offsetRule.idA === rule.id ) {
                    // Convert this rule to an offset
                    const otherRuleId = offsetRule.id === rule.idA ? rule.idB : rule.idA;

                    unknown[rule.id] = {
                        id: rule.id,
                        offset: offsetRule.offset,
                        idA: otherRuleId
                    }

                }
            }
                */
        }

        if (known['X']) {
            console.log(`${known['SHOVEL'].pos.x},${known['SHOVEL'].pos.y}`);
            return;
        }

        iteration++;
    }

    /*
    for(const rule of rules) {
        if ( "offset" in rule )  {
            if ( !!known[rule.id] !== !!known[rule.idA] ) {
                throw new Error("a");
            }

            const targets = rules.filter(r => r.id === rule.idA);


        }
    }
*/

    console.log(Object.keys(known).length);

    let graph = "";
    const seen = new Set<string>();
    const queue: Rule2[] = [unknown['X']![0]];
    const allIds = new Set<string>();
    while (queue.length > 0) {
        const c = queue.shift()!;

        if (seen.has(c.line)) {
            continue;
        }

        seen.add(c.line);

        allIds.add(c.id);

        const ids = [];
        if ('idA' in c) {
            ids.push(c.idA);
        }
        if ('idB' in c) {
            ids.push(c.idB);
        }
        
        for (const id of ids) {
            allIds.add(id);
            graph += `${c.id} -> ${id}\r\n`;

            const r = Object.values(rules).filter(
                (r) => r.id === id || ('idA' in r && r.idA === id) || ('idB' in r && r.idB === id)
            );
            queue.push(...r);
        }

        const r = Object.values(rules).filter(
            (r) => r.id === c.id || ('idA' in r && r.idA === c.id) || ('idB' in r && r.idB === c.id)
        );
        queue.push(...r);

        /*
        if ('idA' in c) {
            if (unknown[c.idA]) {
                console.log(`${c.id} -> ${c.idA}`);
                queue.push(...unknown[c.idA]!);
            } else if (known[c.idA]) {
                console.log(`${c.id} -> !${c.idA}`);
                queue.push(known[c.idA].rule);
            } else {
                console.log(`${c.id} -> ?${c.idA}`);

                const r = Object.values(rules).filter(
                    (r) => ('idA' in r && r.idA === c.idA) || ('idB' in r && r.idB === c.idA)
                );
                for (const rule of r) {
                    queue.push(...unknown[rule.id]!);
                }
            }
        }
        if ('idB' in c) {
            if (unknown[c.idB]) {
                console.log(`${c.id} -> ${c.idB}`);
                queue.push(...unknown[c.idB]!);
            } else if (known[c.idB]) {
                console.log(`${c.id} -> !${c.idB}`);
                queue.push(known[c.idB].rule);
            } else {
                console.log(`${c.id} -> ?${c.idB}`);

                const r = Object.values(rules).filter(
                    (r) => ('idA' in r && r.idA === c.idB) || ('idB' in r && r.idB === c.idB)
                );
                for (const rule of r) {
                    queue.push(...unknown[rule.id]!);
                }
            }
        }
            */
    }

    for(const id of allIds) {
        if ( known[id] ) {
            graph += id + " [style=filled,color=lightgreen]\r\n"
        }
        else {
            graph += id + " [style=filled,color=lightred]\r\n"
        }
    }


    
    const p = [];
    for (const f of Object.values(known)) {
        if ('idA' in f.rule) {
            p.push(f.pos);
            p.push(known[f.rule.idA].pos);
        }
        if ('idB' in f.rule) {
            p.push(f.pos);
            p.push(known[f.rule.idB].pos);
        }
    }

    const s = '[' + p.map((c) => `(${c.x},${c.y})`).join(',') + ']';
    console.log(s);

    const g = 56;
}
