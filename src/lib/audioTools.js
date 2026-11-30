// Pure-frontend audio tool helpers for the ffmpeg.wasm audio page.
// The page is audio-first: it accepts audio files and video files (for
// soundtrack extraction) and always writes an audio-only output locally.

export const AUDIO_TOOL_OUTPUT_FORMATS = ['mp3', 'aac', 'wav', 'ogg', 'flac', 'm4a', 'opus'];

export const AUDIO_TOOL_OPERATIONS = [
    'convert', 'speed', 'pitch', 'volume', 'normalize', 'fade', 'reverse', 'loop', 'metadata'
];

export const AUDIO_TOOL_MIME = {
    mp3: 'audio/mpeg',
    aac: 'audio/aac',
    wav: 'audio/wav',
    ogg: 'audio/ogg',
    flac: 'audio/flac',
    m4a: 'audio/mp4',
    opus: 'audio/ogg',
};

const clamp = (value, min, max) => Math.min(max, Math.max(min, Number.isFinite(Number(value)) ? Number(value) : min));

export function atempoChain(multiplier) {
    let value = clamp(multiplier, 0.25, 4);
    const filters = [];
    while (value > 2) {
        filters.push('atempo=2');
        value /= 2;
    }
    while (value < 0.5) {
        filters.push('atempo=0.5');
        value /= 0.5;
    }
    filters.push(`atempo=${value.toFixed(3).replace(/0+$/, '').replace(/\.$/, '')}`);
    return filters.join(',');
}

export function pitchFilter(semitones) {
    const steps = clamp(semitones, -12, 12);
    if (steps === 0) return '';
    const factor = Math.pow(2, steps / 12);
    const rate = Math.round(48000 * factor);
    const tempo = (1 / factor).toFixed(6).replace(/0+$/, '').replace(/\.$/, '');
    return `aresample=48000,asetrate=${rate},aresample=48000,atempo=${tempo}`;
}

export function audioCodecArgs(format, bitrate = 192) {
    const kbps = `${Math.round(clamp(bitrate, 32, 320))}k`;
    switch (format) {
        case 'mp3': return ['-c:a', 'libmp3lame', '-b:a', kbps];
        case 'aac': return ['-c:a', 'aac', '-b:a', kbps];
        case 'm4a': return ['-c:a', 'aac', '-b:a', kbps];
        case 'ogg': return ['-c:a', 'libvorbis', '-b:a', kbps];
        case 'opus': return ['-c:a', 'libopus', '-b:a', kbps];
        case 'flac': return ['-c:a', 'flac'];
        case 'wav': return ['-c:a', 'pcm_s16le'];
        default: return ['-c:a', 'libmp3lame', '-b:a', kbps];
    }
}

export function buildAudioArgs({
    operation = 'convert',
    inputName = 'input.mp3',
    duration = 0,
    trim = { start: 0, end: 0 },
    format = 'mp3',
    bitrate = 192,
    sampleRate = 'auto',
    channels = 'auto',
    speed = 1.5,
    pitch = 2,
    volume = 1.5,
    fadeDuration = 1,
    normalizeTarget = '-14',
    loopCount = 2,
} = {}) {
    const outputFormat = AUDIO_TOOL_OUTPUT_FORMATS.includes(format) ? format : 'mp3';
    const args = [];
    const selectedDuration = duration > 0
        ? Math.max(0.1, (Number(trim.end) || duration) - (Number(trim.start) || 0))
        : 0;
    const hasTrim = operation !== 'loop' && duration > 0 &&
        ((Number(trim.start) || 0) > 0 || (Number(trim.end) || duration) < duration - 0.05);

    if (operation === 'loop') {
        args.push('-stream_loop', String(Math.max(0, Math.round(clamp(loopCount, 1, 20)) - 1)));
    } else if (hasTrim) {
        args.push('-ss', (Number(trim.start) || 0).toFixed(3), '-t', selectedDuration.toFixed(3));
    }
    args.push('-i', inputName, '-vn');

    if (operation === 'metadata') args.push('-map_metadata', '-1');

    const filters = [];
    if (operation === 'speed') filters.push(atempoChain(speed));
    if (operation === 'pitch') {
        const filter = pitchFilter(pitch);
        if (filter) filters.push(filter);
    }
    if (operation === 'volume') filters.push(`volume=${clamp(volume, 0, 4)}`);
    if (operation === 'normalize') {
        const target = ['-14', '-16', '-23'].includes(String(normalizeTarget)) ? String(normalizeTarget) : '-14';
        filters.push(`loudnorm=I=${target}:TP=-1.5:LRA=11`);
    }
    if (operation === 'fade') {
        const fade = clamp(fadeDuration, 0.1, 10);
        filters.push(`afade=t=in:st=0:d=${fade}`);
        if (selectedDuration > fade) {
            filters.push(`afade=t=out:st=${Math.max(0, selectedDuration - fade).toFixed(3)}:d=${fade}`);
        }
    }
    if (operation === 'reverse') filters.push('areverse');
    if (filters.length) args.push('-af', filters.join(','));

    args.push(...audioCodecArgs(outputFormat, bitrate));
    if (sampleRate && sampleRate !== 'auto') args.push('-ar', String(sampleRate));
    if (channels && channels !== 'auto') args.push('-ac', String(channels));
    args.push(`output.${outputFormat}`);
    return { args, outputExt: outputFormat, ffmpegOutputExt: outputFormat };
}
