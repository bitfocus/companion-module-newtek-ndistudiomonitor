import assert from 'node:assert/strict'
import { test } from 'node:test'
import { UpgradeScripts } from '../src/upgrades.js'

const run = (index, props) =>
	UpgradeScripts[index]({ currentConfig: {} }, { config: null, secrets: null, actions: [], feedbacks: [], ...props })
const value = (v) => ({ isExpression: false, value: v })

test('old feedback colours become the button style', () => {
	const { updatedFeedbacks } = run(0, {
		feedbacks: [
			{
				id: 'f',
				controlId: 'c',
				feedbackId: 'active_source',
				options: { source: value('PC (Cam)'), fg: value(1), bg: value(2) },
			},
		],
	})
	assert.deepEqual(updatedFeedbacks[0].options, { source: value('PC (Cam)') })
	assert.deepEqual(updatedFeedbacks[0].style, { color: value(1), bgcolor: value(2) })
})

test('the password moves to the secrets', () => {
	const config = { host: '10.0.0.1', port: '80', useWebPassword: true, username: 'me', password: 'pw' }
	const { updatedConfig, updatedSecrets } = run(1, { config })
	assert.deepEqual(updatedConfig, { host: '10.0.0.1', port: 80, username: 'me' })
	assert.deepEqual(updatedSecrets, { password: 'pw' })
	assert.equal(run(1, { config: updatedConfig }).updatedConfig, null)
})
