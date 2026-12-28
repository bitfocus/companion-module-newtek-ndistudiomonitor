export const VARIABLES = {
	activeSourceComplete: { name: 'Active source complete name' },
	activeSourceHost: { name: 'Active source hostname' },
	activeSourceName: { name: 'Active source name' },
	activeOverlayComplete: { name: 'Active overlay complete name' },
	activeOverlayHost: { name: 'Active overlay hostname' },
	activeOverlayName: { name: 'Active overlay name' },
	recording: { name: 'Recording active' },
	recordingTimeS: { name: 'Recording time in seconds' },
	recordingTimeMS: { name: 'Recording time in minutes:seconds' },
}

/** Sources are named "HOSTNAME (source name)" */
function getSourceValues(prefix, source) {
	if (source === undefined) return {}
	const [, host, name] = /^(.*?) ?\((.*)\)$/.exec(source) ?? [null, '', source]
	return {
		[`${prefix}Complete`]: source || 'None',
		[`${prefix}Host`]: source ? host : 'None',
		[`${prefix}Name`]: name || 'None',
	}
}

const pad = (n) => String(n).padStart(2, '0')

export function getVariableValues({ source, overlay, recording, duration }) {
	return {
		...getSourceValues('activeSource', source),
		...getSourceValues('activeOverlay', overlay),
		recording,
		recordingTimeS: duration,
		recordingTimeMS: duration === undefined ? undefined : `${pad(Math.floor(duration / 60))}:${pad(duration % 60)}`,
	}
}
