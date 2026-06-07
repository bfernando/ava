const {default: test} = await import(process.env.TEST_AVA_IMPORT_FROM);

test('c', t => {
	t.log(process.hrtime.bigint().toString());
	t.pass();
});
