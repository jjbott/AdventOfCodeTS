import fs from 'fs/promises';
import { PriorityQueue } from '@datastructures-js/priority-queue';

// Using a new file for part 2 because my `Node` interface changed.

interface Node {
    x: number;
    y: number;
    z: number;

    // index/line number of this node
    i: number;

    // indices of connected nodes
    connectedTo: Set<number>;

    // index of nearest unconnected node
    nearest?: number;
    // squared distance to nearest unconnected node
    nearestDistance?: number;

    // network this node belongs to
    networkId: number;
}

function getNearestUnconnectedNode(n: Node, nodes: Node[]): { node: Node; distance: number } {
    let minNode: Node | undefined;
    let minDistance: number | undefined;

    // Just spin through all nodes. Seems to be fast enough
    for (const other of nodes) {
        if (n.i === other.i) {
            continue;
        } else if (n.connectedTo.has(other.i)) {
            continue;
        }

        const squaredDistance = Math.pow(n.x - other.x, 2) + Math.pow(n.y - other.y, 2) + Math.pow(n.z - other.z, 2);

        if (minDistance === undefined || squaredDistance < minDistance) {
            minDistance = squaredDistance;
            minNode = other;
        }
    }

    return { node: minNode!, distance: minDistance! };
}

function getNetwork(node: Node, nodes: Node[]) : Set<number> {
    // indices of all nodes in this network
    const visited = new Set<number>();

    // In part 1 `queue` was an array.
    // But for performance reasons we need to make sure that we don't add nodes to the queue that are already in it.
    // Otherwise the queue grows crazy large
    const queue = new Set<number>();
    queue.add(node.i);

    while (queue.size > 0) {
        const current = queue.values().next().value!;
        queue.delete(current);
        
        visited.add(current);
        for (const neighborIndex of nodes[current].connectedTo) {
            if (!visited.has(neighborIndex) && !queue.has(neighborIndex)) {
                queue.add(neighborIndex);
            }
        }
    }

    return visited;
}

function updateNetworkId(node: Node, nodes: Node[], networkId: number) {
    const network = getNetwork(node, nodes);
    for (const i of network) {
        nodes[i].networkId = networkId;
    }
}

export async function runB(): Promise<void> {
    const data = await fs.readFile('./src/2025/inputs/day8.txt', 'utf-8');
    const lines = data.split('\r\n');

    const networkIds = new Set<number>();

    const nodes: Node[] = [];

    for (let i = 0; i < lines.length; ++i) {
        const coords = lines[i].split(',').map(Number);
        nodes.push({
            x: coords[0],
            y: coords[1],
            z: coords[2],
            i,
            connectedTo: new Set<number>(),
            nearest: undefined,
            nearestDistance: undefined,
            // give each node their own network id, starting at 1 for some reason.
            networkId: i + 1
        });
        // Add each network id to the main set.
        // We'll use this to determine when we're done
        networkIds.add(i + 1);
    }

    // Using a priority queue so we never have to search for the next node to connect.
    // It'll always be at the top of the queue
    const queue = new PriorityQueue<Node>((a, b) => a.nearestDistance! - b.nearestDistance!);

    // initialize nearest distances
    for (let i = 0; i < lines.length; ++i) {
        const nearest = getNearestUnconnectedNode(nodes[i], nodes);
        nodes[i].nearest = nearest.node.i;
        nodes[i].nearestDistance = nearest.distance;

        queue.push(nodes[i]);
    }

    let lastXs : [number, number] = [0,0];

    while (networkIds.size > 1) {
        // Top of the queue is the the node with the shorted distance to another node,
        // So we can just pop it and blindly connect it.
        const n = queue.pop()!;

        n.connectedTo.add(n.nearest!);

        // connect back to us
        const other = nodes[n.nearest!];
        other.connectedTo.add(n.i);

        // Store the last pair of Xs we connected for the final output, in case this is the last connection
        lastXs = [n.x, other.x];

        // Update distance for this node
        let nearest = getNearestUnconnectedNode(n, nodes);
        n.nearest = nearest.node.i;
        n.nearestDistance = nearest.distance;
        queue.push(n);

        // Update distance for the other node
        
        // On change the priority queue won't magically re-sort itself.
        // So, pull the other node out. We'll add it back after updating it.
        queue.remove(o => o.i === other.i);

        nearest = getNearestUnconnectedNode(other, nodes);
        other.nearest = nearest.node.i;
        other.nearestDistance = nearest.distance;
        queue.push(other);

        if ( n.networkId !== other.networkId ) { 
            // These nodes were in 2 different networks, so we need to merge them.
            // We'll keep the lowest networkId.

            // Remove the higher networkId from our set, to track that it's gone.
            networkIds.delete( Math.max( n.networkId, other.networkId ) );

            // Update all nodes in the new merged network with the new id.
            const newNetworkId = Math.min( n.networkId, other.networkId );
            updateNetworkId(n, nodes, newNetworkId);
            networkIds.add(newNetworkId);
        }        
    }

    // 42047840
    console.log(lastXs[0] * lastXs[1]);

    // output edges
    // autosuggest wrote almost all of this. Whoa.
    const seenEdges = new Set<number>();
    const out = await fs.open('./src/day8-output.csv', 'w');
    await out.write('x1,y1,z1,x2,y2,z2\n');
    for (const n of nodes) {
        for (const c of n.connectedTo) {
            const edgeId = n.i < c ? (n.i << 16) + c : (c << 16) + n.i;
            if (!seenEdges.has(edgeId)) {
                seenEdges.add(edgeId);
                //await out.write(`[(${n.x},${n.y},${n.z}),(${nodes[c].x},${nodes[c].y},${nodes[c].z})]\n`);
                await out.write(`${n.i},${c}\n`);
            }
        }
    }
    await out.close();
}
