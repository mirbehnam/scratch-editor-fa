/* global WebAudioTestAPI */
import 'web-audio-test-api';
WebAudioTestAPI.setState({
    'AudioContext#resume': 'enabled'
});

import getSharedAudioContext from '../../../src/lib/audio/shared-audio-context';
import AudioBufferPlayer from '../../../src/lib/audio/audio-buffer-player';

describe('Shared Audio Context', () => {
    test('can open the sound tab before a document gesture and reuse the same context afterwards', () => {
        const samples = new Float32Array([0.25, -0.5]);
        const player = new AudioBufferPlayer(samples, 22050);
        expect(player.buffer.getChannelData(0)).toEqual(samples);
        for (const gesture of ['touchstart', 'mousedown', 'keydown']) {
            document.dispatchEvent(new Event(gesture));
            expect(getSharedAudioContext()).toBe(player.audioContext);
        }
    });
});
