import test from 'node:test';
import assert from 'node:assert/strict';
import { buildExportArgs, canvasSize, clampTrim, clipRange, locateTimelineTime, parseAudioStreams, splitClip, textLayerWindows, timelineDuration, timelineSegments } from '../src/lib/videoEditor.js';

const clip = (overrides = {}) => ({
    name: 'a.mp4', duration: 10, width: 1920, height: 1080,
    hasAudio: true, trimStart: 0, trimEnd: 10, ...overrides,
});
const timeline = (overrides = {}) => ({
    clips: [clip()],
    title: { text: '', position: 'bottom', size: 'm' },
    music: null,
    keepOriginalAudio: true,
    aspect: '16:9',
    ...overrides,
});
const filterOf = (args) => args[args.indexOf('-filter_complex') + 1];

test('clipRange clamps trims to duration', () => {
    assert.deepEqual(clipRange(clip({ trimStart: -2, trimEnd: 99 })), { start: 0, end: 10, length: 10 });
    assert.deepEqual(clipRange(clip({ trimStart: 2, trimEnd: 5 })), { start: 2, end: 5, length: 3 });
    assert.equal(clipRange(clip({ trimStart: 9.99, trimEnd: 10 })).length > 0, true);
});

test('canvas presets and original size', () => {
    assert.deepEqual(canvasSize(timeline({ aspect: '9:16' })), { width: 720, height: 1280 });
    assert.deepEqual(canvasSize(timeline({ aspect: '1:1' })), { width: 1080, height: 1080 });
    assert.deepEqual(canvasSize(timeline({ aspect: 'original' })), { width: 1920, height: 1080 });
    assert.deepEqual(
        canvasSize(timeline({ aspect: 'original', clips: [clip({ width: 1279, height: 719 })] })),
        { width: 1280, height: 720 }
    );
});

test('single clip export graph', () => {
    const args = buildExportArgs(timeline(), ['clip0.mp4']);
    const filter = filterOf(args);
    assert.match(filter, /\[0:v\]trim=start=0:end=10,setpts=PTS-STARTPTS,fps=30,scale=1280:720/);
    assert.match(filter, /pad=1280:720/);
    assert.match(filter, /\[0:a\]atrim=start=0:end=10/);
    assert.equal(args.includes('[acat]'), true);
    assert.equal(args.at(-1), 'output.mp4');
    assert.equal(args.includes('libx264'), true);
});

test('two clips concat with silence for the clip without audio', () => {
    const args = buildExportArgs(
        timeline({
            clips: [
                clip({ trimStart: 1, trimEnd: 4 }),
                clip({ name: 'b.mp4', duration: 6, trimEnd: 6, hasAudio: false }),
            ],
            aspect: '9:16',
        }),
        ['clip0.mp4', 'clip1.mp4']
    );
    const filter = filterOf(args);
    assert.match(filter, /scale=720:1280/);
    assert.match(filter, /anullsrc=channel_layout=stereo:sample_rate=48000,atrim=0:6/);
    assert.match(filter, /\[v0\]\[a0\]\[v1\]\[a1\]concat=n=2:v=1:a=1\[vcat\]\[acat\]/);
    assert.equal(timelineDuration(timeline({
        clips: [clip({ trimStart: 1, trimEnd: 4 }), clip({ duration: 6, trimEnd: 6 })],
    })), 9);
});

test('title overlay and music mix', () => {
    const args = buildExportArgs(
        timeline({
            title: { text: 'Привет', position: 'bottom', size: 'm' },
            music: { name: 'song.mp3', volume: 0.4 },
        }),
        ['clip0.mp4'],
        { titleImageName: 'title.png', musicName: 'music.mp3' }
    );
    const filter = filterOf(args);
    assert.match(filter, /\[vcat\]\[1:v\]overlay=0:0:shortest=1/);
    assert.match(filter, /\[2:a\]atrim=0:10.*volume=0\.4/);
    assert.match(filter, /\[acat\]\[mus\]amix=inputs=2:duration=first/);
    assert.equal(args.includes('-loop'), true);
    assert.equal(args.includes('-stream_loop'), true);
    assert.equal(args.includes('[aout]'), true);
});

test('muted original audio with music only, and fully silent export', () => {
    const musicOnly = buildExportArgs(
        timeline({ keepOriginalAudio: false, music: { name: 's.mp3', volume: 1 } }),
        ['clip0.mp4'],
        { musicName: 'music.mp3' }
    );
    assert.match(filterOf(musicOnly), /\[mus\]anull\[aout\]/);
    assert.equal(filterOf(musicOnly).includes('[0:a]'), false);

    const silent = buildExportArgs(timeline({ keepOriginalAudio: false }), ['clip0.mp4']);
    assert.equal(silent.includes('-c:a'), false);
    assert.equal(filterOf(silent).includes('concat'), false);
});

test('splitClip splits at midpoint and at a given second', () => {
    const [a, b] = splitClip(clip({ trimStart: 2, trimEnd: 8 }));
    assert.deepEqual([a.trimStart, a.trimEnd, b.trimStart, b.trimEnd], [2, 5, 5, 8]);
    const [c, d] = splitClip(clip({ trimStart: 2, trimEnd: 8 }), 3.5);
    assert.deepEqual([c.trimStart, c.trimEnd, d.trimStart, d.trimEnd], [2, 3.5, 3.5, 8]);
    assert.equal(splitClip(clip({ trimStart: 2, trimEnd: 8 }), 2), null);
    assert.equal(splitClip(clip({ trimStart: 2, trimEnd: 8 }), 8), null);
    assert.equal(splitClip(clip({ trimStart: 2, trimEnd: 2.1 })), null);
    // Split parts keep the source identity fields for the component to reuse.
    assert.equal(a.name, 'a.mp4');
    assert.equal(b.duration, 10);
});

test('timed text layers overlay with enable windows', () => {
    const tl = timeline({
        clips: [clip({ trimEnd: 6 })],
        textLayers: [
            { text: 'Первая', start: 0, end: 2, position: 'bottom', size: 'm' },
            { text: 'Вторая', start: 3, end: 99, position: 'top', size: 'l' },
            { text: '  ', start: 1, end: 2, position: 'center', size: 's' },
        ],
    });
    assert.deepEqual(
        textLayerWindows(tl).map(({ start, end }) => [start, end]),
        [[0, 2], [3, 6]]
    );
    const args = buildExportArgs(tl, ['clip0.mp4'], {
        textLayerImageNames: ['layer0.png', 'layer1.png'],
    });
    const filter = filterOf(args);
    assert.match(filter, /\[vcat\]\[1:v\]overlay=0:0:shortest=1:enable='between\(t,0,2\)',format=yuv420p\[vlayer0\]/);
    assert.match(filter, /\[vlayer0\]\[2:v\]overlay=0:0:shortest=1:enable='between\(t,3,6\)',format=yuv420p\[vout\]/);
    assert.equal(args.filter((arg) => arg === '-loop').length, 2);
});

test('title plus text layers chain in order', () => {
    const args = buildExportArgs(
        timeline({
            title: { text: 'Заголовок', position: 'bottom', size: 'm' },
            textLayers: [{ text: 'Слой', start: 1, end: 4, position: 'center', size: 's' }],
            music: { name: 'song.mp3', volume: 0.5 },
        }),
        ['clip0.mp4'],
        { titleImageName: 'title.png', textLayerImageNames: ['layer0.png'], musicName: 'music.mp3' }
    );
    const filter = filterOf(args);
    assert.match(filter, /\[vcat\]\[1:v\]overlay=0:0:shortest=1,format=yuv420p\[vtitle\]/);
    assert.match(filter, /\[vtitle\]\[2:v\]overlay=0:0:shortest=1:enable='between\(t,1,4\)',format=yuv420p\[vout\]/);
    assert.match(filter, /\[3:a\]atrim=0:10/);
});

test('parseAudioStreams reads ffmpeg probe logs', () => {
    const log = [
        "Input #0, mov,mp4,m4a,3gp,3g2,mj2, from 'clip0.mp4':",
        '  Stream #0:0(und): Video: h264 (High), yuv420p, 1920x1080, 30 fps',
        '  Stream #0:1(und): Audio: aac (LC), 48000 Hz, stereo',
        "Input #1, mov,mp4,m4a,3gp,3g2,mj2, from 'clip1.mp4':",
        '  Stream #1:0(und): Video: h264 (High), yuv420p, 1280x720, 30 fps',
    ].join('\n');
    assert.deepEqual(parseAudioStreams(log, 2), [true, false]);
});

test('timelineSegments and locateTimelineTime map output to source time', () => {
    const tl = timeline({
        clips: [
            clip({ trimStart: 2, trimEnd: 5 }),
            clip({ name: 'b.mp4', duration: 6, trimStart: 1, trimEnd: 6 }),
        ],
    });
    assert.deepEqual(timelineSegments(tl).map(({ start, end }) => [start, end]), [[0, 3], [3, 8]]);
    const hit = locateTimelineTime(tl, 4.5);
    assert.deepEqual([hit.index, hit.offset, hit.sourceTime, hit.total], [1, 1.5, 2.5, 8]);
    assert.equal(locateTimelineTime(tl, -5).sourceTime, 2);
    assert.equal(locateTimelineTime(tl, 99).index, 1);
    assert.equal(locateTimelineTime(timeline({ clips: [] }), 1), null);
    // Split at the playhead: locate then splitClip at the source second.
    const parts = splitClip(hit.clip, hit.sourceTime);
    assert.deepEqual([parts[0].trimStart, parts[0].trimEnd, parts[1].trimStart, parts[1].trimEnd], [1, 2.5, 2.5, 6]);
});

test('clampTrim keeps dragged edges inside the source with 0.1s minimum', () => {
    const c = clip({ trimStart: 2, trimEnd: 8 });
    assert.equal(clampTrim(c, 'start', -1), 0);
    assert.equal(clampTrim(c, 'start', 99), 7.9);
    assert.equal(clampTrim(c, 'end', 99), 10);
    assert.equal(clampTrim(c, 'end', 0), 2.1);
});
