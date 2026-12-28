import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { once } from 'node:events'
import http from 'node:http'
import { test } from 'node:test'
import { StudioMonitor } from '../src/studioMonitor.js'

const md5 = (text) => createHash('md5').update(text).digest('hex')
const CHALLENGE = 'Digest realm="", nonce="abc", qop="auth", opaque="xyz"'

/** Like Studio Monitor, with its empty digest realm */
async function startServer(t, posts) {
	const pages = {
		'/': '<title>NDI Studio Monitor</title>',
		'/v1/sources': JSON.stringify({ ndi_sources: ['PC (Cam 1)'] }),
		'/v1/configuration': JSON.stringify({
			NDI_source: 'PC (Cam 1)',
			NDI_overlay: '',
			decorations: { mute_audio: true },
		}),
		'/v1/recording': JSON.stringify({ recording: true, duration: 75.4 }),
	}
	const server = http.createServer(async (req, res) => {
		const auth = Object.fromEntries(
			[...(req.headers.authorization ?? '').matchAll(/(\w+)="([^"]*)"/g)].map((m) => [m[1], m[2]]),
		)
		const expected = md5(`${md5('admin::pa:ss')}:abc:${auth.nc}:${auth.cnonce}:auth:${md5(`${req.method}:${req.url}`)}`)
		if (auth.response !== expected) return res.writeHead(401, { 'WWW-Authenticate': CHALLENGE }).end()
		if (req.method === 'POST') posts.push([req.url, (await req.toArray()).join('')])
		res.end(req.method === 'POST' ? 'Configuration updated.' : pages[req.url])
	})
	server.listen(0, '127.0.0.1')
	await once(server, 'listening')
	t.after(() => server.close())
	return server.address().port
}

function connect(t, port, password) {
	return new Promise((resolve) => {
		const monitor = new StudioMonitor(
			{ host: '127.0.0.1', port, username: 'admin', password },
			{
				onStatus: (status, message) => status !== 'connecting' && resolve({ monitor, status, message }),
				onLog: () => {},
				onSources: () => {},
				onState: () => {},
			},
		)
		t.after(() => monitor.destroy())
		monitor.connect()
	})
}

test('logs in, reads the state and sends commands', async (t) => {
	const posts = []
	const { monitor, status } = await connect(t, await startServer(t, posts), 'pa:ss')
	assert.equal(status, 'ok')
	assert.deepEqual(monitor.sources, ['', 'PC (Cam 1)'])
	assert.deepEqual(monitor.state, { source: 'PC (Cam 1)', overlay: '', muted: true, recording: true, duration: 75 })

	await monitor.setConfiguration({ NDI_source: '' })
	await monitor.setRecording(false)
	assert.deepEqual(posts, [
		['/v1/configuration', '{"NDI_source":"","version":1}'],
		['/v1/recording', '{"recording":false}'],
	])
})

test('reports a wrong password', async (t) => {
	const { status } = await connect(t, await startServer(t, []), 'wrong')
	assert.equal(status, 'authentication_failure')
})
