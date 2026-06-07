import crypto from 'node:crypto';

export default function deterministicShuffle(values, seed, salt) {
	seed = String(seed);

	return values
		.map((value, index) => ({
			index,
			order: crypto
				.createHash('sha256')
				.update(seed)
				.update('\0')
				.update(salt)
				.update('\0')
				.update(String(index))
				.update('\0')
				.update(String(value))
				.digest('hex'),
			value,
		}))
		.toSorted((a, b) => a.order.localeCompare(b.order) || a.index - b.index)
		.map(({value}) => value);
}
