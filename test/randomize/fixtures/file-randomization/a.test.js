const {default: test} = await import(process.env.TEST_AVA_IMPORT_FROM);

test('a', t => {
	t.log(process.hrtime.bigint().toString());
	t.pass();
});
