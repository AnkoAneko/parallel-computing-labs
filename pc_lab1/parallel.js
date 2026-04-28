'use strict';

const fs = require('fs');
const { Worker } = require('worker_threads');
const path = require('path');
const os = require('os');

const WORKER_PATH = path.join(__dirname, 'worker_segmented.js');

function runWorker(segStart, segEnd) {
  return new Promise((resolve, reject) => {
    const w = new Worker(WORKER_PATH, { workerData: { segStart, segEnd } });
    w.on('message', resolve);
    w.on('error', reject);
    w.on('exit', code => { if (code !== 0) reject(new Error(`Worker exit ${code}`)); });
  });
}

async function parallelMaxGap(n, numThreads) {
  const segSize = Math.ceil(n / numThreads);
  const tasks = [];
  for (let i = 0; i < numThreads; i++) {
    const segStart = i * segSize + 2;
    const segEnd = Math.min((i + 1) * segSize + 1, n);
    if (segStart > n) break;
    tasks.push(runWorker(segStart, segEnd));
  }

  const results = await Promise.all(tasks);

  // Глобальний максимум = max всередині сегментів + перевірка меж між сегментами
  let maxGap = 0, p1 = 0, p2 = 0;
  for (let i = 0; i < results.length; i++) {
    const r = results[i];
    if (r.maxGap > maxGap) { maxGap = r.maxGap; p1 = r.gapP1; p2 = r.gapP2; }
    if (i + 1 < results.length && r.lastPrime !== -1 && results[i + 1].firstPrime !== -1) {
      const borderGap = results[i + 1].firstPrime - r.lastPrime;
      if (borderGap > maxGap) { maxGap = borderGap; p1 = r.lastPrime; p2 = results[i + 1].firstPrime; }
    }
  }
  return { gap: maxGap, p1, p2 };
}

function outputResult(result, filename = null) {
  const lines = [
    `=== Результати (паралельний алгоритм) ===`,
    `n = ${result.n}`,
    `Кількість потоків: ${result.numThreads}`,
    `Найбільший проміжок: ${result.gap}`,
    `Між простими числами: ${result.p1} та ${result.p2}`,
    `Час виконання обчислень: ${result.timeMs.toFixed(3)} мс`,
  ].join('\n');
  console.log('\n' + lines + '\n');
  if (filename) { fs.writeFileSync(filename, lines, 'utf8'); console.log(`Збережено: ${filename}`); }
}

async function run(n, options = {}) {
  const numThreads = options.threads || os.cpus().length;
  if (!n || n < 2) { console.error('n >= 2'); process.exit(1); }
  console.log(`\nЗапуск паралельного алгоритму для n = ${n} (потоків: ${numThreads})...`);
  const start = process.hrtime.bigint();
  const { gap, p1, p2 } = await parallelMaxGap(n, numThreads);
  const end = process.hrtime.bigint();
  const timeMs = Number(end - start) / 1e6;
  const result = { n, numThreads, gap, p1, p2, timeMs };
  outputResult(result, options.outputFile);
  return result;
}

if (require.main === module) {
  const args = process.argv.slice(2);
  let n = null, outputFile = null, threads = null;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--n') n = parseInt(args[++i]);
    else if (args[i] === '--output') outputFile = args[++i];
    else if (args[i] === '--threads') threads = parseInt(args[++i]);
  }
  run(n, { outputFile, threads }).catch(console.error);
}

module.exports = { parallelMaxGap, run };
