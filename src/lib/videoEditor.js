// Pure timeline -> ffmpeg args builder for the ShotEasy video editor.
//
// The editor state is one JSON document (inspired by FableCut's timeline
// model, but ShotEasy-native and 100% local):
//
//   {
//     clips: [{ name, duration, width, height, hasAudio, trimStart, trimEnd }],
//     title: { text, position: 'top'|'center'|'bottom', size: 's'|'m'|'l' },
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
// options.musicName: background-music input file name.
export function buildExportArgs(timeline, inputNames, options = {}) {
    const clips = timeline?.clips || [];
    if (!clips.length) throw new Error('Timeline has no clips');
    const { width, height } = canvasSize(timeline);
    const total = timelineDuration(timeline);
    const keepAudio = timeline.keepOriginalAudio !== false;
    const hasMusic = Boolean(options.musicName);
    const hasTitle = Boolean(options.titleImageName && String(timeline.title?.text || '').trim());
    const withAudio = keepAudio || hasMusic;

    const args = [];
    inputNames.forEach((name) => args.push('-i', name));
    let nextInput = inputNames.length;
    let titleInput = -1;
    let musicInput = -1;
    if (hasTitle) {
        args.push('-loop', '1', '-i', options.titleImageName);
        titleInput = nextInput++;
    }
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

    if (hasTitle) {
        filters.push(`[vcat][${titleInput}:v]overlay=0:0:shortest=1,format=yuv420p[vout]`);
    } else {
        filters.push('[vcat]null[vout]');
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
