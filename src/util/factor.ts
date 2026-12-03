// These arenty tested yet, and are probably bad

export function primeFactors(value: number, primes: number[]) {
    // assuming that primes has enough to satisfy

    if ( value === 0 ) return [];

    const factors = [] as number[];

    for(let i = 0; primes[i] < value && i < primes.length; ++i) {
        const div = value/primes[i];
        if ( div === Math.floor(div) ) {
            factors.push(primes[i])
        }
    }

    return factors;
}


export function allFactors(value: number) {
    // assuming that primes has enough to satisfy

    if ( value === 0 ) return [];

    const factors = [1] as number[];

    for(let i = 2; i < value/2; ++i) {
        const div = value/i;
        if ( div === Math.floor(div) ) {
            factors.push(i)
        }
    }
    factors.push(value);

    return factors;
}