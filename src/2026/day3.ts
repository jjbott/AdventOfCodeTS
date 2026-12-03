import fs from 'node:fs/promises';

function isSquare(grid: ('.'|'#')[][], y: number, x1:number, x2:number){
    const len = x2 - x1;
    if ( grid.length <= y+len ) {
        return false;
    }
    if ( grid[y+len][x1] === '#' && grid[y+len][x2] === '#') {
        return true;
    }
    return false;
}

export async function runA(): Promise<void> {
    const data = await fs.readFile('./src/2026/inputs/day3.txt', 'utf-8');
    const grid = data.split("\n").map(l => [...l]) as ('.'|'#')[][];

    let count = 0;
    for(let y = 0; y < grid.length; ++y){
        for(let x = 0; x < grid[0].length; ++x) {
            if (grid[y][x] !== '#' ){
                continue;
            }

            for(let x2 = x+1; x2 < grid[0].length; ++x2) {
                if ( grid[y][x2] === '#' && isSquare(grid, y, x, x2) ) {
                    ++count;
                }
            }
        }
    }

    console.log(count);
}

export async function runB(): Promise<void> {
    
}
