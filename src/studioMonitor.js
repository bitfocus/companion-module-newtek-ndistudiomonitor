import { createHash, randomBytes } from 'node:crypto'
import { InstanceStatus } from '@companion-module/base'

const POLL_INTERVAL = 1000
const LOGIN_RETRY_INTERVAL = 30_000
const POLLS_PER_SOURCE_LIST = 5
const REQUEST_TIMEOUT = 5000

class LoginError extends Error {}

const md5 = (text) => createHash('md5').update(text).digest('hex')

/** Studio Monitor sends an empty realm, which common digest libraries reject */
export function digestHeader({ challenge, method, path, username, password, count, cnonce }) {
	const fields = {}
	for (const [, key, quoted, plain] of challenge.matchAll(/(\w+)=(?:"([^"]*)"|([^,\s]+))/g))
		fields[key] = quoted ?? plain
	const { realm, nonce, opaque } = fields
	if (realm === undefined || !nonce) throw new LoginError('Unsupported login method')

	const qop = fields.qop?.split(',')[0]
	const nc = String(count).padStart(8, '0')
	const ha1 = md5(`${username}:${realm}:${password}`)
	const ha2 = md5(`${method}:${path}`)
	const response = md5([ha1, nonce, ...(qop ? [nc, cnonce, qop] : []), ha2].join(':'))

	let header = `Digest username="${username}", realm="${realm}", nonce="${nonce}", uri="${path}", response="${response}"`
	if (opaque) header += `, opaque="${opaque}"`
	if (qop) header += `, qop="${qop}", nc="${nc}", cnonce="${cnonce}"`
	return header
}

export class StudioMonitor {
	/** NDI sources on the network. '' is Studio Monitor's "None". */
	sources = ['']
	/** @type {{ source?: string, overlay?: string, pictureInPicture?: boolean, muted?: boolean, recording?: boolean, duration?: number }} */
	state = {}

	#options
	#events
	#abort = new AbortController()
	#timer
	#connected = false
	#polls = 0
	#challenge
	#requestCount = 0

	/**
	 * @param {{ host: string, port: number, username: string, password: string }} options
	 * @param {{ onStatus: Function, onLog: Function, onSources: Function, onState: Function }} events
	 */
	constructor(options, events) {
		this.#options = options
		this.#events = events
	}

	connect() {
		this.#events.onStatus(InstanceStatus.Connecting)
		void this.#poll()
	}

	destroy() {
		this.#abort.abort()
		clearTimeout(this.#timer)
	}

	setConfiguration(changes) {
		return this.#send('/v1/configuration', { ...changes, version: changes.version ?? 1 })
	}

	setRecording(recording) {
		return this.#send('/v1/recording', { recording })
	}

	async #send(path, body) {
		try {
			await this.#request('POST', path, JSON.stringify(body))
		} catch (err) {
			if (!this.#abort.signal.aborted) this.#events.onLog('warn', `Command failed: ${describeError(err)}`)
		}
	}

	async #poll() {
		let delay = POLL_INTERVAL
		try {
			if (!this.#connected) {
				await this.#request('GET', '/')
				this.#polls = 0
			}
			if (this.#polls++ % POLLS_PER_SOURCE_LIST === 0) this.#updateSources(await this.#getJson('/v1/sources'))
			this.#updateConfiguration(await this.#getJson('/v1/configuration'))
			this.#updateRecording(await this.#getJson('/v1/recording'))
			if (!this.#connected) this.#events.onStatus(InstanceStatus.Ok)
			this.#connected = true
		} catch (err) {
			if (this.#abort.signal.aborted) return
			this.#connected = false
			const isLogin = err instanceof LoginError
			if (isLogin) delay = LOGIN_RETRY_INTERVAL
			this.#events.onStatus(
				isLogin ? InstanceStatus.AuthenticationFailure : InstanceStatus.ConnectionFailure,
				describeError(err),
			)
		}
		if (!this.#abort.signal.aborted) this.#timer = setTimeout(() => void this.#poll(), delay)
	}

	#updateSources({ ndi_sources: sources = [] }) {
		const next = ['', ...sources]
		if (JSON.stringify(next) === JSON.stringify(this.sources)) return
		this.sources = next
		this.#events.onSources()
	}

	#updateConfiguration({ NDI_source: source, NDI_overlay: overlay, decorations = {} }) {
		this.#updateState({
			source,
			overlay,
			pictureInPicture: decorations.picture_in_picture,
			muted: decorations.mute_audio,
		})
	}

	#updateRecording({ recording, duration }) {
		const seconds = parseInt(duration)
		this.#updateState({ recording, duration: Number.isNaN(seconds) ? undefined : seconds })
	}

	#updateState(changes) {
		for (const [key, value] of Object.entries(changes)) if (value !== undefined) this.state[key] = value
		this.#events.onState()
	}

	async #getJson(path) {
		const text = await this.#request('GET', path)
		let data
		try {
			data = JSON.parse(text)
		} catch {
			// Reported below
		}
		if (this.#abort.signal.aborted) throw new Error('Closed')
		if (!data || typeof data !== 'object') throw new Error('Unexpected response. Is this Studio Monitor?')
		return data
	}

	async #request(method, path, body) {
		let response = await this.#fetch(method, path, body)
		if (response.status === 401) {
			await response.body?.cancel()
			this.#challenge = response.headers.get('www-authenticate') ?? undefined
			this.#requestCount = 0
			if (!this.#challenge) throw new LoginError('Login failed')
			response = await this.#fetch(method, path, body)
			if (response.status === 401) {
				await response.body?.cancel()
				this.#challenge = undefined
				throw new LoginError('Wrong username or password')
			}
		}
		if (!response.ok) {
			await response.body?.cancel()
			throw new Error(`HTTP ${response.status}`)
		}
		return response.text()
	}

	#fetch(method, path, body) {
		const { host, port, username, password } = this.#options
		const headers = {}
		if (body) headers['Content-Type'] = 'application/json'
		if (this.#challenge) {
			headers.Authorization = digestHeader({
				challenge: this.#challenge,
				method,
				path,
				username,
				password,
				count: ++this.#requestCount,
				cnonce: randomBytes(8).toString('hex'),
			})
		}
		const signal = AbortSignal.any([this.#abort.signal, AbortSignal.timeout(REQUEST_TIMEOUT)])
		return fetch(`http://${host}:${port}${path}`, { method, body, headers, signal })
	}
}

const describeError = (err) => err.cause?.code ?? err.message
