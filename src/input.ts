import fs from 'fs/promises';

export async function readLines(year: number, filename: string): Promise<string[]> {
    const file = await fs.readFile(`./${year}/inputs/${filename}`, 'utf-8');
    return file.split('\n');
}

export async function readCsv(year: number, filename: string): Promise<string[][]> {
    const lines = await readLines(year, filename);
    return lines.map(line => line.split(','));
}