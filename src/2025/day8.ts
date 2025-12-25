import fs from 'fs/promises';
import { PriorityQueue } from '@datastructures-js/priority-queue';

interface Node {
    x: number;
    y: number;
    z: number;

    // index/line number of this node
    i: number;

    // indices of connected nodes
    connectedTo: Set<number>;

    // index of nearest unconnected node
    nearest: number | undefined;
    // squared distance to nearest unconnected node
    nearestDistance: number | undefined;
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

    const queue: Node[] = [];
    queue.push(node);

    // basic breadth-first search
    while (queue.length > 0) {
        const current = queue.shift()!;
        visited.add(current.i);
        for (const neighborIndex of current.connectedTo) {
            if (!visited.has(neighborIndex)) {
                queue.push(nodes[neighborIndex]);
            }
        }
    }

    return visited;
}

export async function runA(): Promise<void> {
    const data = await fs.readFile('./src/2025/inputs/day8.txt', 'utf-8');
    const lines = data.split('\r\n');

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
            nearestDistance: undefined
        });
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

    // connect 1000 edges
    for (let i = 0; i < 1000; ++i) {
        // Top of the queue is the the node with the shorted distance to another node,
        // So we can just pop it and blindly connect it.
        const n = queue.pop()!;

        n.connectedTo.add(n.nearest!);

        // connect back to us
        const other = nodes[n.nearest!];
        other.connectedTo.add(n.i);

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
    }

    const networkSizes : number[] = [];
    const visited = new Set<number>();

    // Get the size of each network
    for(const n of nodes) {
      // Already counted this node as part of a previous node's network, so we can skip it.
      if ( visited.has(n.i)) {
        continue;
      }

      const network = getNetwork(n, nodes);
      networkSizes.push(network.size);

      // Add all nodes in this network to visited set
      for(const other of network) {
        visited.add(other);
      }
    }

    const sorted = networkSizes.toSorted((a, b) => b - a);

    // 129564
    console.log(sorted[0] * sorted[1] * sorted[2]);

        // output edges
        // autosuggest wrote almost all of this. Whoa.
        const seenEdges = new Set<number>();
        const out = await fs.open('./src/day8-part1-output.csv', 'w');
        await out.write('x1,y1,z1,x2,y2,z2\n');
        for (const n of nodes) {
            for (const c of n.connectedTo) {
                const edgeId = n.i < c ? (n.i << 16) + c : (c << 16) + n.i;
                if (!seenEdges.has(edgeId)) {
                    seenEdges.add(edgeId);
                    await out.write(`${n.i},${c}\n`);
                }
            }
        }
        await out.close();
}

export async function runB(): Promise<void> {}
