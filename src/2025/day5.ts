import fs from "fs/promises";

export async function runA(): Promise<void> {

  const data = await fs.readFile("./src/2025/inputs/day5.txt", "utf-8");
  const lines = data.split("\r\n");
  const separator = lines.indexOf('');
  const ids = lines.splice(separator + 1).map(Number);
  const ranges = lines.splice(0, separator).map(r => r.split('-').map(Number) as unknown as [number, number]).toSorted((a, b) => (a[0] - b[0]) === 0 ? (a[1] - b[1]) : (a[0] - b[0]));

  // check for overlapping ranges
  // There is a bug in here. 
  /*
  for (let i = 0; i < ranges.length - 1; ++i) {
     if (ranges[i][1] >= ranges[i + 1][0]) {
      // ranges overlap! Combine them
      // set first range's end to the second range's end
      ranges[i][1] = ranges[i + 1][1];

      ranges.splice(i+1, 1);
      --i;
    }
  }
  */

  let count = 0;

  for(const id of ids)
  {    // probably could do a binary search here, but I think linear search will be quick enough
    for(const r of ranges){
      /*if (r[0] > id && r[1] > id) {
        // range is higher than id, so no matches
        break;
      } else*/ if (r[0] <= id && r[1] >= id) { 
        ++count;
        break;
      }
    }
  }

  // 779 // Messed up my "in range" condition
  // 603 // range consolidator is messed up
  // 616 // ugh I managed to strip off the last range
  // 617 
  console.log(count);

}

export async function runB(): Promise<void> {

const data = await fs.readFile("./src/2025/inputs/day5.txt", "utf-8");
  const lines = data.split("\r\n");
  const separator = lines.indexOf('');
  const ranges = lines
    .splice(0, separator)
    .map(r => r.split('-').map(Number) as unknown as [number, number])
    .toSorted((a, b) => (a[0] - b[0]) === 0 ? (a[1] - b[1]) : (a[0] - b[0]));

  // const originalRanges = JSON.parse(JSON.stringify(ranges));

  // check for overlapping ranges
  // Hah I made this for part A but it didnt work, now I really need it :(
  for (let i = 0; i < ranges.length - 1; ++i) {
     if (ranges[i]![1] >= ranges[i + 1]![0]) {
      // ranges overlap! Combine them
      // set first range's end to the max of the 2 ends.
      // Not using the max was the problem in part 1
      // Basically, I missed this case:
      //     1-4
      //     2-3
      // First overlaps with 2nd, but need to use first's end
      ranges[i]![1] = Math.max(ranges[i]![1], ranges[i + 1]![1]);

      ranges.splice(i+1, 1);
      --i;
    }
  }

  /*
  for(const r of originalRanges) {
    console.log(`${r[0]} ${r[1]}`)
  }

  console.log('XXXXXXXXXXXXXXXXXXXXXXXXXXXXXX');

  for(const r of ranges) {
    console.log(`${r[0]} ${r[1]}`)
  }
    */

  let count = 0;

  for(const r of ranges) {
    // add 1 because inclusive
    count += (r[1] - r[0]) + 1;
  }

  // 338258295736018 // Wasnt counting the last id in each range (1-4 is 4 ids, not (4-1) ids)
  // 338258295736104 
  console.log(count);
}
