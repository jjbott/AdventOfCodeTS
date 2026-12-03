// Hasn't been used yet, may be nonsense

export function generatePrimes(max: number) {
    const primes = [];
    const seive = Array.from({ length: max + 1 }, () => false);

    for(let x = 2; x <= seive.length; ++x) {
        if ( seive[x] !== false ) continue;

        primes.push(x);

        for(let y = x; y < seive.length; y += x) {
            seive[y] = true;
        }
    }

    return primes;

}