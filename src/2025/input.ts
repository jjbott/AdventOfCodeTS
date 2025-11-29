import {readLines as baseReadLines, readCsv as baseReadCsv  } from '../input';

export async function readLines(filename: string): Promise<string[]> {
    return await baseReadLines(2025, filename);
}

export async function readCsv(filename: string): Promise<string[][]> {
    return await baseReadCsv(2025, filename);
}