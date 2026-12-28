import { CreateConvertToBooleanFeedbackUpgradeScript } from '@companion-module/base'

// Companion counts how many of these have run, so only ever append to this list
export const UpgradeScripts = [
	CreateConvertToBooleanFeedbackUpgradeScript({
		active_source: true,
		active_overlay: true,
		active_overlay_pip: true,
		active_overlay_alpha: true,
		recording: true,
		audio_mute: true,
	}),

	// 2.0.0: the password moved to the secrets store, the port was text, and the login is now used only when needed
	(_context, { config, secrets }) => {
		const result = { updatedConfig: null, updatedSecrets: null, updatedActions: [], updatedFeedbacks: [] }
		if (!config) return result
		if (config.password !== undefined) {
			result.updatedSecrets = { ...secrets, password: secrets?.password || config.password }
			delete config.password
			result.updatedConfig = config
		}
		if (config.useWebPassword !== undefined) {
			delete config.useWebPassword
			result.updatedConfig = config
		}
		if (typeof config.port === 'string') {
			config.port = Number(config.port) || 80
			result.updatedConfig = config
		}
		return result
	},
]
