import { migrate } from '../server/src/db/migrate.js';
import { extractionAccuracy } from '../server/src/services/metrics.js';

// Make sure the dictionary is available, then evaluate the rule extractor
// against the labelled fixture set.
migrate({ seedIfEmpty: true });

const acc = extractionAccuracy();

console.log('\n  Skill extraction evaluation (rule engine)\n');
console.log(`  Samples          : ${acc.samples}`);
console.log(`  True positives   : ${acc.true_positives}`);
console.log(`  False positives  : ${acc.false_positives}`);
console.log(`  False negatives  : ${acc.false_negatives}`);
console.log(`  Precision        : ${acc.precision.toFixed(3)}`);
console.log(`  Recall           : ${acc.recall.toFixed(3)}`);
console.log(`  F1               : ${acc.f1.toFixed(3)}\n`);
for (const s of acc.per_sample) {
  const flag = s.precision < 0.6 || s.recall < 0.6 ? '  <' : '';
  console.log(`  ${s.id}  P=${s.precision.toFixed(2)}  R=${s.recall.toFixed(2)}${flag}`);
}
console.log(`\n  ${acc.method}\n`);
