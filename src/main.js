import { InstanceBase } from '@companion-module/base'
import { getActions } from './actions.js'
import { DEFAULTS, getConfigFields } from './config.js'
import { getFeedbacks } from './feedbacks.js'
import { getPresets } from './presets.js'
import { StudioMonitor } from './studioMonitor.js'
import { UpgradeScripts } from './upgrades.js'
import { getVariableValues, VARIABLES } from './variables.js'

export { UpgradeScripts }

export default class StudioMonitorInstance extends InstanceBase {
	/** @type {StudioMonitor | undefined} */
	monitor

	async init(config, _isFirstInit, secrets) {
		await this.configUpdated(config, secrets)
	}

	async configUpdated(config, secrets) {
		await this.destroy()
		this.setVariableDefinitions(VARIABLES)

		const monitor = new StudioMonitor(
			{
				host: config.host || DEFAULTS.host,
				port: config.port || DEFAULTS.port,
				username: config.username || DEFAULTS.username,
				password: secrets?.password || DEFAULTS.password,
			},
			{
				onStatus: (status, message) => this.updateStatus(status, message),
				onLog: (level, message) => this.log(level, message),
				onSources: () => this.#defineSources(monitor.sources),
				onState: () => {
					this.setVariableValues(getVariableValues(monitor.state))
					this.checkAllFeedbacks()
				},
			},
		)
		this.monitor = monitor
		this.#defineSources(monitor.sources)
		monitor.connect()
	}

	async destroy() {
		this.monitor?.destroy()
		this.monitor = undefined
	}

	getConfigFields() {
		return getConfigFields()
	}

	#defineSources(sources) {
		this.setActionDefinitions(getActions(this, sources))
		this.setFeedbackDefinitions(getFeedbacks(this, sources))
		const { structure, presets } = getPresets(sources, this.label)
		this.setPresetDefinitions(structure, presets)
	}
}
