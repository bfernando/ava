import test from '@ava/test';

import {cleanOutput, cwd, fixture} from '../helpers/exec.js';

const byTime = (stats, fileFilter = () => true) => stats.passed
	.filter(({file}) => fileFilter(file))
	.map(stat => ({
		file: stat.file,
		time: BigInt(stats.getLogs(stat)),
		title: stat.title,
	}))
	.toSorted((a, b) => Number(a.time - b.time));

const fileOrder = stats => byTime(stats).map(({file}) => file);

test('same seed reproduces randomized file order', async t => {
	const options = {
		cwd: cwd('file-randomization'),
		env: {AVA_FORCE_CI: 'ci'},
	};

	const first = await fixture(['--randomize', '--seed=alpha', '--concurrency=1'], options);
	const second = await fixture(['--randomize', '--seed=alpha', '--concurrency=1'], options);

	t.deepEqual(fileOrder(first.stats), fileOrder(second.stats));
});

test('different seeds can produce different file order', async t => {
	const options = {
		cwd: cwd('file-randomization'),
		env: {AVA_FORCE_CI: 'ci'},
	};

	const alpha = await fixture(['--randomize', '--seed=alpha', '--concurrency=1'], options);
	const bravo = await fixture(['--randomize', '--seed=bravo', '--concurrency=1'], options);

	t.notDeepEqual(fileOrder(alpha.stats), fileOrder(bravo.stats));
});

test('serial tests still run before concurrent tests', async t => {
	const result = await fixture(['--randomize', '--seed=alpha', 'order.test.js'], {
		cwd: cwd('in-file-randomization'),
		env: {AVA_FORCE_CI: 'ci'},
	});
	const records = byTime(result.stats);
	const serialRecords = records.filter(({title}) => title.startsWith('serial'));
	const firstConcurrentRecord = records.find(({title}) => title.startsWith('concurrent'));

	t.true(serialRecords.at(-1).time < firstConcurrentRecord.time);
});

test('--seed requires --randomize', async t => {
	const result = await t.throwsAsync(fixture(['--seed=alpha'], {cwd: cwd('file-randomization')}));

	t.is(cleanOutput(result.stderr), 'The --seed flag can only be used with --randomize.');
});
