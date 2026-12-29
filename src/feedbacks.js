import { combineRgb } from '@companion-module/base'
import { getSourceOption } from './actions.js'

const WHITE = combineRgb(255, 255, 255)
const BLACK = combineRgb(0, 0, 0)
export const RED_STYLE = { color: WHITE, bgcolor: combineRgb(255, 0, 0) }
export const YELLOW_STYLE = { color: BLACK, bgcolor: combineRgb(255, 255, 0) }

/** @param {import('./main.js').default} self */
export function getFeedbacks(self, sources) {
	const feedback = (name, defaultStyle, options, isActive) => ({
		type: 'boolean',
		name,
		defaultStyle,
		options,
		callback: ({ options }) => !!self.monitor && isActive(self.monitor.state, options),
	})
	const source = [getSourceOption(sources)]

	return {
		active_source: feedback(
			'Source is selected',
			RED_STYLE,
			source,
			(state, options) => state.source === options.source,
		),
		active_overlay: feedback(
			'Source is in overlay (PiP or alpha)',
			YELLOW_STYLE,
			source,
			(state, options) => state.overlay === options.source,
		),
		active_overlay_pip: feedback(
			'Source is in PiP overlay',
			YELLOW_STYLE,
			source,
			(state, options) => state.overlay === options.source && state.pictureInPicture === true,
		),
		active_overlay_alpha: feedback(
			'Source is in alpha overlay',
			YELLOW_STYLE,
			source,
			(state, options) => state.overlay === options.source && state.pictureInPicture === false,
		),
		recording: feedback('Recording is active', RED_STYLE, [], (state) => state.recording === true),
		audio_mute: feedback('Audio is muted', RED_STYLE, [], (state) => state.muted === true),
	}
}
