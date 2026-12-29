export const DEFAULTS = { host: '127.0.0.1', port: 80, username: 'admin', password: 'admin' }

export function getConfigFields() {
	return [
		{
			type: 'textinput',
			id: 'host',
			label: 'Address of Studio Monitor',
			width: 8,
			default: DEFAULTS.host,
		},
		{
			type: 'number',
			id: 'port',
			label: 'Port',
			width: 4,
			default: DEFAULTS.port,
			min: 1,
			max: 65535,
		},
		{
			type: 'textinput',
			id: 'username',
			label: 'Web username',
			description: 'Studio Monitor uses "admin" unless you changed it',
			width: 6,
			default: DEFAULTS.username,
		},
		{
			type: 'secret-text',
			id: 'password',
			label: 'Web password',
			description: 'Studio Monitor uses "admin" unless you changed it',
			width: 6,
			default: DEFAULTS.password,
		},
	]
}
