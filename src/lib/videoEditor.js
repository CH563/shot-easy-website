// Pure timeline -> ffmpeg args builder for the ShotEasy video editor.
//
// The editor state is one JSON document (inspired by FableCut's timeline
// model, but ShotEasy-native and 100% local):
//
//   {
//     clips: [{ name, duration, width, height, hasAudio, trimStart, trimEnd }],
//     title: { text, position: 'top'|'center'|'bottom', size: 's'|'m'|'l' },
//     textLayers: [{ text, start, end, position, size }], // seconds on the
//                        // output timeline; each rendered to a transparent PNG
//     music: { name, volume } | null,          // volume 0..1
//     keepOriginalAudio: true,
//     aspect: 'original' | '16:9' | '9:16' | '1:1'
//   }
//
// The title is rendered to a transparent PNG by the component (canvas) and
// passed in as an extra input image, so no drawtext/font dependency exists
// inside ffmpeg.wasm and Cyrillic text renders with system fonts.

export const ASPECT_PRESETS = {
    '16:9': { width: 1280, height: 720 },
    '9:16': { width: 720, height: 1280 },
    '1:1': { width: 1080, height: 1080 },
};

const even = (value) => Math.max(2, Math.round(value / 2) * 2);
const num = (value, fallback = 0) => {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : fallback;
};
const fmt = (value) => {
    const fixed = num(value).toFixed(3).replace(/0+$/, '').replace(/\.$/, '');
    return fixed === '-0' ? '0' : fixed;
};

export function clipRange(clip) {
    const duration = Math.max(0, num(clip?.duration));
    let start = Math.max(0, num(clip?.trimStart));
    let end = num(clip?.trimEnd);
    if (duration > 0) {
        start = Math.min(start, Math.max(0, duration - 0.1));
        if (end <= 0 || end > duration) end = duration;
    } else if (end <= start) {
        end = start + 0.1;
    }
    if (end <= start) end = start + 0.1;
    return { start, end, length: end - start };
}

export function timelineDuration(timeline) {
    return (timeline?.clips || []).reduce((sum, clip) => sum + clipRange(clip).length, 0);
}

// Output-timeline segments: each clip's trimmed range placed end to end.
export function timelineSegments(timeline) {
    let cursor = 0;
    return (timeline?.clips || []).map((clip, index) => {
        const range = clipRange(clip);
        const segment = { clip, index, range, start: cursor, end: cursor + range.length };
        cursor = segment.end;
        return segment;
    });
}

// Map an output-timeline second to the clip and source second to show.
// Clamps into [0, total]; returns null for an empty timeline.
export function locateTimelineTime(timeline, outputSeconds) {
    const segments = timelineSegments(timeline);
    if (!segments.length) return null;
    const total = segments[segments.length - 1].end;
    const at = Math.min(Math.max(0, num(outputSeconds)), total);
    const segment = segments.find((item) => at < item.end) || segments[segments.length - 1];
    const offset = Math.min(at - segment.start, segment.range.length);
    return {
        index: segment.index,
        clip: segment.clip,
        segmentStart: segment.start,
        segmentEnd: segment.end,
        offset,
        sourceTime: segment.range.start + offset,
        total,
    };
}

// Clamp a dragged trim edge: inside the source, keeping >= 0.1s of clip.
export function clampTrim(clip, edge, value) {
    const duration = Math.max(0, num(clip?.duration));
    const { start, end } = clipRange(clip);
    const round = (v) => Math.round(v * 1000) / 1000;
    if (edge === 'start') {
        return round(Math.min(Math.max(0, num(value)), Math.max(0, end - 0.1)));
    }
    const maxEnd = duration > 0 ? duration : Math.max(end, num(value));
    return round(Math.max(Math.min(maxEnd, num(value)), start + 0.1));
}

// Split one clip into two consecutive clips at `atSeconds` (source time).
// Defaults to the midpoint of the trimmed range. Returns [first, second]
// with continuous trims, or null when the split point is not strictly
// inside the trimmed range. Pure: the caller assigns ids/files.
export function splitClip(clip, atSeconds) {
    const { start, end, length } = clipRange(clip);
    if (length < 0.2) return null;
    const at = atSeconds == null ? start + length / 2 : num(atSeconds);
    if (at <= start + 0.05 || at >= end - 0.05) return null;
    const round = (value) => Math.round(value * 1000) / 1000;
    return [
        { ...clip, trimStart: round(start), trimEnd: round(at) },
        { ...clip, trimStart: round(at), trimEnd: round(end) },
    ];
}

// Valid timed text layers: non-empty text and a positive window clamped to
// the timeline length.
export function textLayerWindows(timeline) {
    const total = timelineDuration(timeline);
    return (timeline?.textLayers || [])
        .map((layer, index) => {
            const start = Math.max(0, num(layer?.start));
            let end = num(layer?.end);
            if (end <= start) end = start + 1;
            if (total > 0) end = Math.min(end, total);
            return { layer, index, start, end };
        })
        .filter(({ layer, start, end }) => String(layer?.text || '').trim() && end > start);
}

export function canvasSize(timeline) {
    const preset = ASPECT_PRESETS[timeline?.aspect];
    if (preset) return { ...preset };
    const first = timeline?.clips?.[0];
    const width = even(num(first?.width, 1280) || 1280);
    const height = even(num(first?.height, 720) || 720);
    return { width, height };
}

// Build the full ffmpeg argument list.
// inputNames: file names already written into the ffmpeg FS, one per clip,
//             in timeline order.
// options.titleImageName: transparent PNG input for the title overlay.
// options.textLayerImageNames: transparent PNG inputs aligned with
//             textLayerWindows(timeline) order (timed text layers).
// options.musicName: background-music input file name.
export function buildExportArgs(timeline, inputNames, options = {}) {
    const clips = timeline?.clips || [];
    if (!clips.length) throw new Error('Timeline has no clips');
    const { width, height } = canvasSize(timeline);
    const total = timelineDuration(timeline);
    const keepAudio = timeline.keepOriginalAudio !== false;
    const hasMusic = Boolean(options.musicName);
    const hasTitle = Boolean(options.titleImageName && String(timeline.title?.text || '').trim());
    const layerWindows = textLayerWindows(timeline);
    const layerImageNames = (options.textLayerImageNames || []).slice(0, layerWindows.length);
    const withAudio = keepAudio || hasMusic;

    const args = [];
    inputNames.forEach((name) => args.push('-i', name));
    let nextInput = inputNames.length;
    let titleInput = -1;
    let musicInput = -1;
    const layerInputs = [];
    if (hasTitle) {
        args.push('-loop', '1', '-i', options.titleImageName);
        titleInput = nextInput++;
    }
    layerImageNames.forEach((name) => {
        args.push('-loop', '1', '-i', name);
        layerInputs.push(nextInput++);
    });
    if (hasMusic) {
        // Loop short music beds so they cover the whole timeline; the filter
        // trims them back to the exact timeline length.
        args.push('-stream_loop', '-1', '-i', options.musicName);
        musicInput = nextInput++;
    }

    const filters = [];
    clips.forEach((clip, index) => {
        const { start, end, length } = clipRange(clip);
        filters.push(
            `[${index}:v]trim=start=${fmt(start)}:end=${fmt(end)},setpts=PTS-STARTPTS,` +
            `fps=30,scale=${width}:${height}:force_original_aspect_ratio=decrease,` +
            `pad=${width}:${height}:(ow-iw)/2:(oh-ih)/2,setsar=1,format=yuv420p[v${index}]`
        );
        if (keepAudio) {
            if (clip.hasAudio) {
                filters.push(
                    `[${index}:a]atrim=start=${fmt(start)}:end=${fmt(end)},asetpts=PTS-STARTPTS,` +
                    `aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo[a${index}]`
                );
            } else {
                // Clips without an audio track get generated silence so the
                // concat filter always sees matching stream counts.
                filters.push(
                    `anullsrc=channel_layout=stereo:sample_rate=48000,` +
                    `atrim=0:${fmt(length)},asetpts=PTS-STARTPTS[a${index}]`
                );
            }
        }
    });

    if (clips.length === 1) {
        filters.push('[v0]null[vcat]');
        if (keepAudio) filters.push('[a0]anull[acat]');
    } else if (keepAudio) {
        const pairs = clips.map((_, index) => `[v${index}][a${index}]`).join('');
        filters.push(`${pairs}concat=n=${clips.length}:v=1:a=1[vcat][acat]`);
    } else {
        const videos = clips.map((_, index) => `[v${index}]`).join('');
        filters.push(`${videos}concat=n=${clips.length}:v=1:a=0[vcat]`);
    }

    let videoLabel = 'vcat';
    if (hasTitle) {
        filters.push(`[${videoLabel}][${titleInput}:v]overlay=0:0:shortest=1,format=yuv420p[vtitle]`);
        videoLabel = 'vtitle';
    }
    layerInputs.forEach((input, index) => {
        const { start, end } = layerWindows[index];
        const outLabel = index === layerInputs.length - 1 ? 'vout' : `vlayer${index}`;
        filters.push(
            `[${videoLabel}][${input}:v]overlay=0:0:shortest=1:` +
            `enable='between(t,${fmt(start)},${fmt(end)})',format=yuv420p[${outLabel}]`
        );
        videoLabel = outLabel;
    });
    if (videoLabel !== 'vout') {
        filters.push(`[${videoLabel}]null[vout]`);
    }

    if (hasMusic) {
        const volume = Math.min(1, Math.max(0, num(timeline.music?.volume, 0.5)));
        filters.push(
            `[${musicInput}:a]atrim=0:${fmt(total)},asetpts=PTS-STARTPTS,` +
            `volume=${fmt(volume)},aresample=48000,` +
            `aformat=sample_fmts=fltp:channel_layouts=stereo[mus]`
        );
        if (keepAudio) {
            filters.push('[acat][mus]amix=inputs=2:duration=first:dropout_transition=0[aout]');
        } else {
            filters.push('[mus]anull[aout]');
        }
    }

    args.push('-filter_complex', filters.join(';'), '-map', '[vout]');
    if (withAudio) args.push('-map', keepAudio && !hasMusic ? '[acat]' : '[aout]');
    args.push(
        '-threads', '1',
        '-c:v', 'libx264', '-preset', 'ultrafast', '-crf', '23',
        '-pix_fmt', 'yuv420p', '-r', '30'
    );
    if (withAudio) args.push('-c:a', 'aac', '-b:a', '160k', '-ar', '48000');
    args.push('-movflags', '+faststart', options.outputName || 'output.mp4');
    return args;
}

// Parse `ffmpeg -i a -i b ...` log output and report which inputs carry an
// audio stream. Returns an array of booleans aligned with the input order.
export function parseAudioStreams(logText, inputCount) {
    const result = Array.from({ length: inputCount }, () => false);
    let current = -1;
    for (const line of String(logText || '').split('\n')) {
        const inputMatch = line.match(/Input #(\d+),/);
        if (inputMatch) current = Number(inputMatch[1]);
        const streamMatch = line.match(/Stream #(\d+):\d+.*?: Audio:/);
        if (streamMatch) {
            const index = Number(streamMatch[1]);
            if (index >= 0 && index < inputCount) result[index] = true;
        } else if (current >= 0 && /: Audio:/.test(line) && /Stream/.test(line)) {
            result[current] = true;
        }
    }
    return result;
}
