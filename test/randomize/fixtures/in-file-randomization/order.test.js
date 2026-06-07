const {default: test} = await import(process.env.TEST_AVA_IMPORT_FROM);

test.serial('serial a', t => {
	t.log(process.hrtime.bigint().toString());
	t.pass();
});

test.serial('serial b', t => {
	t.log(process.hrtime.bigint().toString());
	t.pass();
});

test('concurrent a', t => {
	t.log(process.hrtime.bigint().toString());
	t.pass();
});

test('concurrent b', t => {
	t.log(process.hrtime.bigint().toString());
	t.pass();
});
