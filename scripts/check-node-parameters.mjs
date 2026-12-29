import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { NodeHelpers } = require('n8n-workflow');
const { OneScript } = require('../dist/nodes/OneScript/OneScript.node.js');
const { description } = new OneScript();

// n8n подставляет значения по умолчанию и отбрасывает скрытые поля при загрузке workflow.
function loadParameters(parameters) {
	const node = { typeVersion: 1, parameters };
	node.parameters = NodeHelpers.getNodeParameters(
		description.properties,
		parameters,
		true,
		false,
		node,
		description,
	);
	assert.equal(
		NodeHelpers.getNodeParametersIssues(description.properties, node, description),
		null,
	);
	return node.parameters;
}

assert.equal(loadParameters({}).mode, 'code');

for (const mode of ['code', 'command']) {
	const saved = { mode, code: 'Сообщить("Привет");' };
	assert.deepEqual(loadParameters(saved), {
		...saved,
		operation: 'execute',
		timeout: 30,
		passInput: true,
	});
}

const file = { mode: 'file', filePath: 'echo.os', timeout: 7, passInput: false };
assert.deepEqual(loadParameters(file), { ...file, operation: 'execute' });

const autumn = { mode: 'autumn', appPath: 'shop', acorn: 'РасчетЗаказа', timeout: 60 };
assert.deepEqual(loadParameters(autumn), { ...autumn, operation: 'execute' });

console.log('check-node-parameters: ok');
