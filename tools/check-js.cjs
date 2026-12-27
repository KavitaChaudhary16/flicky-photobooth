const { readdirSync } = require('node:fs');
const { spawnSync } = require('node:child_process');

const files = readdirSync('.').filter((file) => file.endsWith('.js'));
for (const file of files) {
  const result = spawnSync(process.execPath, ['--check', file], {
    stdio: 'inherit',
  });
  if (result.error || result.status !== 0) {
    process.exit(result.status || 1);
  }
}
console.log(`Checked ${files.length} JavaScript files.`);
