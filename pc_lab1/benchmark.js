'use strict';

const { run: runSeq } = require('./sequential');
const { run: runPar } = require('./parallel');
const os = require('os');

console.log('╔══════════════════════════════════════════════════════════════╗');
console.log('║  Лабораторна робота №1  |  Варіант 21                       ║');
console.log('║  Найбільший проміжок між послідовними простими числами < n  ║');
console.log('╚══════════════════════════════════════════════════════════════╝');
console.log(`\nСистема: ${os.cpus().length} CPU, ${os.platform()}, Node.js ${process.version}`);
console.log(`Процесор: ${os.cpus()[0].model}`);

// ── 1. Контрольний приклад ───────────────────────────────────────────────────
console.log('\n────────────────────────────────────────────────────────────────');
console.log('КОНТРОЛЬНИЙ ПРИКЛАД (n = 50)');
console.log('Прості числа < 50: 2,3,5,7,11,13,17,19,23,29,31,37,41,43,47');
console.log('Очікуваний результат: проміжок = 6 (між 23 та 29)');
console.log('────────────────────────────────────────────────────────────────');

const { isPrime, findMaxGap } = require('./sequential');
const testPrimes = [];
for (let i = 2; i <= 50; i++) if (isPrime(i)) testPrimes.push(i);
console.log(`Знайдені прості числа: ${testPrimes.join(', ')}`);
const { gap: testGap, p1: tp1, p2: tp2 } = findMaxGap(50);
console.log(`Результат: проміжок = ${testGap} (між ${tp1} та ${tp2})`);
console.log(testGap === 6 ? '✅ Контрольний приклад ПРОЙДЕНО' : '❌ ПОМИЛКА!');

// ── 2. Benchmark ─────────────────────────────────────────────────────────────
const THREADS = os.cpus().length;

// Підбираємо n щоб послідовний варіант ~5 секунд
// trial division: ~50M дає ~5 сек на більшості машин
const N_BENCHMARK = 5_000_000;

console.log('\n════════════════════════════════════════════════════════════════');
console.log(`ЧАСОВІ ХАРАКТЕРИСТИКИ  (n = ${N_BENCHMARK.toLocaleString()}, потоків = ${THREADS})`);
console.log('════════════════════════════════════════════════════════════════');

(async () => {
  // ── Послідовний: 3 запуски ─────────────────────────────────────────────────
  console.log('\n[1/2] Послідовний алгоритм (3 запуски)...');
  const seqTimes = [];
  let seqResult;
  for (let i = 0; i < 3; i++) {
    seqResult = runSeq(N_BENCHMARK, {});
    seqTimes.push(seqResult.timeMs);
    console.log(`  Запуск ${i + 1}: ${seqResult.timeMs.toFixed(1)} мс`);
  }
  const seqAvg = seqTimes.reduce((a, b) => a + b, 0) / seqTimes.length;
  const seqMin = Math.min(...seqTimes);

  // ── Паралельний: 3 запуски ─────────────────────────────────────────────────
  console.log(`\n[2/2] Паралельний алгоритм (${THREADS} потоків, 3 запуски)...`);
  const parTimes = [];
  let parResult;
  for (let i = 0; i < 3; i++) {
    parResult = await runPar(N_BENCHMARK, { threads: THREADS });
    parTimes.push(parResult.timeMs);
    console.log(`  Запуск ${i + 1}: ${parResult.timeMs.toFixed(1)} мс`);
  }
  const parAvg = parTimes.reduce((a, b) => a + b, 0) / parTimes.length;
  const parMin = Math.min(...parTimes);

  const speedupAvg = seqAvg / parAvg;
  const speedupBest = seqMin / parMin;
  const efficiency = (speedupAvg / THREADS * 100).toFixed(1);

  // ── Результат ──────────────────────────────────────────────────────────────
  console.log(`
════════════════════════════════════════════════════════════════
ПІДСУМОК
════════════════════════════════════════════════════════════════
n = ${N_BENCHMARK.toLocaleString()}
Відповідь: проміжок = ${seqResult.gap} (між ${seqResult.p1} та ${seqResult.p2})

Послідовний:           середнє ${seqAvg.toFixed(0)} мс  (мін: ${seqMin.toFixed(0)} мс)
Паралельний (${THREADS} threads): середнє ${parAvg.toFixed(0)} мс  (мін: ${parMin.toFixed(0)} мс)

Прискорення (Speedup): ${speedupAvg.toFixed(2)}x  (за мін: ${speedupBest.toFixed(2)}x)
Ефективність:          ${efficiency}%  (ідеал = 100%)
════════════════════════════════════════════════════════════════`);

})().catch(console.error);