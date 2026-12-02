//import { runA, runB } from './2026/day1';

const day = process.argv[2];
const method = process.argv[3];

import(`./2026/${day}.ts`)
.then((module) => {
    module[method]();
})
.catch((err) => {
    console.error(err);
});