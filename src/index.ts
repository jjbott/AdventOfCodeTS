const day = process.argv[2];
const method = process.argv[3];

import(`./2026/${day}.ts`)
.then((module) => {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-return
    return module[method]();
})
.catch((err) => {
    console.error(err);
});