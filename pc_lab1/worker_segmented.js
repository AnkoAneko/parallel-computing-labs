'use strict';

const { workerData, parentPort } = require('worker_threads');
const { segStart, segEnd } = workerData;

function isPrime(n) {
  if (n < 2) return false;
  if (n === 2) return true;
  if (n % 2 === 0) return false;
  for (let i = 3; i * i <= n; i += 2)
    if (n % i === 0) return false;
  return true;
}

let maxGap = 0, gapP1 = 0, gapP2 = 0;
let firstPrime = -1, lastPrime = -1, prevPrime = -1;

for (let num = segStart; num <= segEnd; num++) {
  if (!isPrime(num)) continue;
  if (firstPrime === -1) firstPrime = num;
  if (prevPrime !== -1) {
    const gap = num - prevPrime;
    if (gap > maxGap) { maxGap = gap; gapP1 = prevPrime; gapP2 = num; }
  }
  prevPrime = num;
  lastPrime = num;
}

parentPort.postMessage({ maxGap, gapP1, gapP2, firstPrime, lastPrime });
