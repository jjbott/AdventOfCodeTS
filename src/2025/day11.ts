import fs from "fs/promises";

interface Node {
    name: string,
    outputs: Node[]
}

export async function runA(): Promise<void> {

    const lines = (await fs.readFile("./src/2025/inputs/day11.txt", "utf-8")).split("\r\n");
    
    const nodes : Node[] = [];
    const nodesByName: Record<string, Node> = {};

    for (const line of lines) {
        const node : Node = { name: line.split(": ")[0]!, outputs: [] as Node[] };
        nodes.push(node);
        nodesByName[node.name] = node;
    }
    // Theres no real "out" node. Add one.
    const outNode: Node = { name: "out", outputs: [] };
    nodes.push(outNode);
    nodesByName[outNode.name] = outNode;
    
    for (const line of lines) {
        const [name, outs] = line.split(": ");
        const outputs = outs!.split(" ").map(n => nodesByName[n]!);
        nodesByName[name!]!.outputs.push(...outputs);
    }

    const countsByName: Record<string, number> = {};

    // Just do a recursive search down through the graph,
    // summing up the count of paths that made it to `out`
    function countPaths(node: Node): number {
        if (countsByName[node.name] !== undefined) {
            return countsByName[node.name]!;
        }

        if ( node.name == "out") {
            return 1;
        }

        let count = 0;

        for(const o of node.outputs) {
            count += countPaths(o);
        }

        return count;
    }

    console.log(countPaths(nodesByName["you"]!));    
}

interface Result {
    // number of paths that made it to out, without passing through fft or dac
    out?: number;
    // number of paths that made it to out, without passing through fft and _not_ dac on the way
    fft?: number;
    // number of paths that made it to out, without passing through dac and _not_ fft on the way
    dac?: number;
    // number of paths that made it to out, passing through both fft and dac on the way
    fftdac?: number;
}

export async function runB(): Promise<void> {

    const lines = (await fs.readFile("./src/2025/inputs/day11.txt", "utf-8")).split("\r\n");
    
    const nodes : Node[] = [];
    const nodesByName: Record<string, Node> = {};

    for (const line of lines) {
        const node : Node = { name: line.split(": ")[0]!, outputs: [] as Node[] };
        nodes.push(node);
        nodesByName[node.name] = node;
    }
    // Theres no real "out" node. Add one.
    const outNode: Node = { name: "out", outputs: [] };
    nodes.push(outNode);
    nodesByName[outNode.name] = outNode;
    
    for (const line of lines) {
        const [name, outs] = line.split(": ");
        const outputs = outs!.split(" ").map(n => nodesByName[n]!);
        nodesByName[name!]!.outputs.push(...outputs);
    }

    const countsByName: Record<string, Result> = {};

    function countPaths(node: Node, path: Set<string>): Result {
        if ( path.has(node.name) ) {
            // We're in a loop. Have to assume it's a dead end
            return {};
            // Actually, no loops exist.
            // I assumed slowness was due to loops, but it was due to a bug.
            // I never stored results in countsByName in part 1. Oops.
            // So this and tracking the `path` isnt needed.
        }

        if (countsByName[node.name] !== undefined) {
            return countsByName[node.name]!;
        }

        if ( node.name == "out") {
            return { out: 1 };
        }

        const count : Result = {};

        for(const o of node.outputs) {
            const nextCount = countPaths(o, new Set<string>([...path, node.name]));
            count.out = (count.out ?? 0) + (nextCount.out ?? 0);
            count.fft = (count.fft ?? 0) + (nextCount.fft ?? 0);
            count.dac = (count.dac ?? 0) + (nextCount.dac ?? 0);
            count.fftdac = (count.fftdac ?? 0) + (nextCount.fftdac ?? 0);
        }

        // This mess worked first try. Huh. I fully expected it to be trash.
        // The idea is:
        // * As we're coutning paths, anything that makes it to `out` will be in `count.out`
        // * If we're one of the 2 special nodes, we can move the out count to our special count, either `fft` or `dac`
        //   The signifies "count of paths that passed through fft/dac", and we can propograte that up the chain.
        //     * Furthermore, if we already have the _other_ special count, we can move the count to `fftdac`.
        //       That signifies "count of paths that passed through both fft and dac",
        //       which, when propgated up the root, gives us our final answer
        if ( node.name == "fft") {
            if ( count.fft !== 0 ) {
                throw new Error("fft already set?");
            }
            count.fft = count.out;
            count.out = 0;

            if ( count.dac! > 0 ) {
                if ( count.fftdac !== 0 ) {
                    throw new Error("fftdac already set?");
                }
                count.fftdac = count.dac;
                count.dac = 0;
            }
        } else if ( node.name == "dac") {
            if ( count.dac !== 0 ) {
                throw new Error("dac already set?");
            }
            count.dac = count.out;
            count.out = 0;

            if ( count.fft! > 0 ) {
                if ( count.fftdac !== 0 ) {
                    throw new Error("fftdac already set?");
                }
                count.fftdac = count.fft;
                count.dac = 0;
            }
        }

        countsByName[node.name] = count;

        return count;
    }

    // 296006754704850 // first try? yippeeee

    console.log(countPaths(nodesByName["svr"]!, new Set<string>()).fftdac!);    
}