export const getSourceOption = (sources, label = 'Video source') => ({
	type: 'dropdown',
	id: 'source',
	label,
	default: '',
	allowCustom: true,
	choices: sources.map((source) => ({ id: source, label: source || 'None' })),
})

/** @param {import('./main.js').default} self */
export function getActions(self, sources) {
	const setConfiguration = (changes) => self.monitor?.setConfiguration(changes)
	const setOverlay = (source, pictureInPicture) =>
		setConfiguration({ NDI_overlay: source, decorations: { picture_in_picture: pictureInPicture } })

	return {
		source: {
			name: 'Source',
			options: [getSourceOption(sources)],
			callback: ({ options }) => setConfiguration({ NDI_source: options.source }),
		},
		overlay_pip: {
			name: 'Overlay PiP',
			options: [getSourceOption(sources, 'Overlay PiP source')],
			callback: ({ options }) => setOverlay(options.source, true),
		},
		overlay_alpha: {
			name: 'Overlay alpha',
			options: [getSourceOption(sources, 'Overlay alpha source')],
			callback: ({ options }) => setOverlay(options.source, false),
		},
		overlay_hide: {
			name: 'Overlay hide',
			options: [],
			callback: () => setConfiguration({ NDI_overlay: '' }),
		},
		audio_mute: {
			name: 'Audio mute',
			options: [],
			callback: () => setConfiguration({ decorations: { mute_audio: true } }),
		},
		audio_unmute: {
			name: 'Audio unmute',
			options: [],
			callback: () => setConfiguration({ decorations: { mute_audio: false } }),
		},
		rec_start: {
			name: 'Rec start',
			options: [],
			callback: () => self.monitor?.setRecording(true),
		},
		rec_stop: {
			name: 'Rec stop',
			options: [],
			callback: () => self.monitor?.setRecording(false),
		},
		customJSON: {
			name: 'Custom JSON',
			options: [
				{ type: 'textinput', id: 'customJSON', label: 'Custom JSON', default: '{"version":1}', useVariables: true },
			],
			callback: async ({ options }) => {
				let changes
				try {
					changes = JSON.parse(options.customJSON)
				} catch (err) {
					self.log('warn', `Custom JSON is not valid: ${err.message}`)
					return
				}
				await setConfiguration(changes)
			},
		},
	}
}
