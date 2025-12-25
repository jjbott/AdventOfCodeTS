import fs from "fs/promises";

// Copilot autosuggestions implemented most of this. Huh.
function countAdjacent(grid: string[][], x: number, y: number): number {
  let count = 0;
  const deltas = [
    [-1, -1],
    [0, -1],
    [1, -1],
    [-1, 0],
    [1, 0],
    [-1, 1],
    [0, 1],
    [1, 1],
  ];
  for (const [dx, dy] of deltas) {
    if (grid[y + dy][x + dx] === "@") {
      count += 1;
    }
  }
  return count;
}

export async function runA(): Promise<void> {
  const data = await fs.readFile("./src/2025/inputs/day4.txt", "utf-8");
  const grid = data.split("\r\n").map((r) => [".", ...r.split(""), "."]);
  grid.unshift(".".repeat(grid[0].length).split(""));
  grid.push(".".repeat(grid[0].length).split(""));

  let count = 0;

  for (let y = 1; y < grid.length - 1; y++) {
    for (let x = 1; x < grid[y].length - 1; x++) {
      if (grid[y][x] === "@" && countAdjacent(grid, x, y) < 4) {
        ++count;
      }
    }
  }

  // 2134 // Oh duh I was checking every cell, not only those with '@'
  // 1351
  console.log(count);
}

export async function runB(): Promise<void> {
  const data = await fs.readFile("./src/2025/inputs/day4.txt", "utf-8");
  const grid = data.split("\r\n").map((r) => [".", ...r.split(""), "."]);
  grid.unshift(".".repeat(grid[0].length).split(""));
  grid.push(".".repeat(grid[0].length).split(""));

  // For whatever reason, original thought was to use a set to track removed cells
  // without modifying the grid. But then `countAdjacent` would need the Set as well.
  // And modifying the grid is just as easy.
  // So there is some leftover weirdness with the Set could be cleaned up.
  
  // Using x << 16 + y as key
  const removed = new Set<number>();

  while (true) {
    const newRemoved: number[] = [];
    for (let y = 1; y < grid.length - 1; y++) {
      for (let x = 1; x < grid[y].length - 1; x++) {
        if (grid[y][x] === "@") {
          const key = (x << 16) + y;
          if (countAdjacent(grid, x, y) < 4) {
            newRemoved.push(key);
          }
        }
      }
    }

    if ( newRemoved.length === 0) {
      break;
    }
    for (const key of newRemoved) {
        const x = key >> 16;
        const y = key & 0xffff;
        grid[y][x] = ".";
        removed.add(key);
    }
  }


  console.log(removed.size);
}
