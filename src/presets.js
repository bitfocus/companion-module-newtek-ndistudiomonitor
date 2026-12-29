import { combineRgb } from '@companion-module/base'
import { RED_STYLE, YELLOW_STYLE } from './feedbacks.js'

const DARK_GREEN = combineRgb(0, 100, 0)

const button = (name, text, { actionId, feedbackId, options = {}, style, ...extra }) => ({
	type: 'simple',
	name,
	style: { text, size: 'auto', color: combineRgb(255, 255, 255), bgcolor: combineRgb(0, 0, 0), ...extra },
	steps: [{ down: actionId ? [{ actionId, options }] : [], up: [] }],
	feedbacks: feedbackId ? [{ feedbackId, options, style }] : [],
})

export function getPresets(sources, label) {
	const recording = { feedbackId: 'recording', style: RED_STYLE }
	const mute = { feedbackId: 'audio_mute', style: RED_STYLE, bgcolor: DARK_GREEN }
	const perSource = (prefix, actionId, feedbackId, style) =>
		sources.map((source) => [
			`${actionId}_${source}`,
			button(source || 'None', prefix + (source || 'None'), { actionId, feedbackId, options: { source }, style }),
		])

	const sections = {
		basic: [
			'Basic actions',
			[
				['audio_mute', button('Audio mute', 'Audio mute', { ...mute, actionId: 'audio_mute' })],
				['audio_unmute', button('Audio unmute', 'Audio unmute', { ...mute, actionId: 'audio_unmute' })],
				['overlay_hide', button('Overlay hide', 'Overlay hide', { actionId: 'overlay_hide' })],
			],
		],
		recording: [
			'Recording',
			[
				['rec_start', button('REC start', 'NDI recording start', { ...recording, actionId: 'rec_start' })],
				['rec_stop', button('REC stop', 'NDI recording stop', { ...recording, actionId: 'rec_stop' })],
				['time_s', button('Recording Time Seconds', `REC TIME $(${label}:recordingTimeS)`, { ...recording, size: 14 })],
				['time_ms', button('Recording Time MM:SS', `REC TIME $(${label}:recordingTimeMS)`, { ...recording, size: 14 })],
			],
		],
		status: [
			'Status',
			[
				['source_complete', button('Active source complete name', `ACTIVE: $(${label}:activeSourceComplete)`, {})],
				['source_name', button('Active source name', `ACTIVE: $(${label}:activeSourceName)`, {})],
				['overlay_complete', button('Active overlay complete name', `OVERLAY: $(${label}:activeOverlayComplete)`, {})],
				['overlay_name', button('Active overlay name', `OVERLAY: $(${label}:activeOverlayName)`, {})],
			],
		],
		sources: ['Sources', perSource('', 'source', 'active_source', RED_STYLE)],
		overlayPip: ['Overlay PiP', perSource('Over. PiP: ', 'overlay_pip', 'active_overlay_pip', YELLOW_STYLE)],
		overlayAlpha: ['Overlay alpha', perSource('Over. alpha: ', 'overlay_alpha', 'active_overlay_alpha', YELLOW_STYLE)],
	}

	return {
		structure: Object.entries(sections).map(([id, [name, presets]]) => ({
			id,
			name,
			definitions: presets.map(([presetId]) => presetId),
		})),
		presets: Object.fromEntries(Object.values(sections).flatMap(([, presets]) => presets)),
	}
}
