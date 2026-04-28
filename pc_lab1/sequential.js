'use strict';

const fs = require('fs');
const path = require('path');
const os = require('os');

function isPrime(n) {
  if (n < 2) return false;
  if (n === 2) return true;
  if (n % 2 === 0) return false;
  for (let i = 3; i * i <= n; i += 2)
    if (n % i === 0) return false;
  return true;
}

function findMaxGap(n) {
  let maxGap = 0, p1 = 0, p2 = 0;
  let prevPrime = -1;
  for (let num = 2; num <= n; num++) {
    if (!isPrime(num)) continue;
    if (prevPrime !== -1) {
      const gap = num - prevPrime;
      if (gap > maxGap) { maxGap = gap; p1 = prevPrime; p2 = num; }
    }
    prevPrime = num;
  }
  return { gap: maxGap, p1, p2 };
}

function saveInput(n, filename) {
  fs.writeFileSync(filename, JSON.stringify({ n }), 'utf8');
  console.log(`Вхідні дані збережено у файл: ${filename}`);
}

function loadInput(filename) {
  const data = JSON.parse(fs.readFileSync(filename, 'utf8'));
  console.log(`Вхідні дані зчитано з файлу: ${filename}`);
  return data.n;
}

function outputResult(result, filename = null) {
  const lines = [
    `=== Результати (послідовний алгоритм) ===`,
    `n = ${result.n}`,
    `Найбільший проміжок: ${result.gap}`,
    `Між простими числами: ${result.p1} та ${result.p2}`,
    `Час виконання обчислень: ${result.timeMs.toFixed(3)} мс`,
  ].join('\n');
  console.log('\n' + lines + '\n');
  if (filename) { fs.writeFileSync(filename, lines, 'utf8'); console.log(`Збережено: ${filename}`); }
}

function run(n, options = {}) {
  const { inputFile, outputFile } = options;
  if (inputFile) n = loadInput(inputFile);
  if (!n || n < 2) { console.error('n має бути >= 2'); process.exit(1); }
  console.log(`\nЗапуск послідовного алгоритму для n = ${n}...`);
  const start = process.hrtime.bigint();
  const { gap, p1, p2 } = findMaxGap(n);
  const end = process.hrtime.bigint();
  const timeMs = Number(end - start) / 1e6;
  const result = { n, gap, p1, p2, timeMs };
  outputResult(result, outputFile);
  return result;
}

if (require.main === module) {
  const args = process.argv.slice(2);
  let n = null, inputFile = null, outputFile = null, saveFile = null;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--n') n = parseInt(args[++i]);
    else if (args[i] === '--input') inputFile = args[++i];
    else if (args[i] === '--output') outputFile = args[++i];
    else if (args[i] === '--save') saveFile = args[++i];
  }
  if (saveFile && n) saveInput(n, saveFile);
  run(n, { inputFile, outputFile });
}

module.exports = { isPrime, findMaxGap, run };
