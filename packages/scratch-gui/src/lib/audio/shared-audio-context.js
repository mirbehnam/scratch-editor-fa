import StartAudioContext from 'startaudiocontext';
import bowser from 'bowser';

let audioContext;

// The sound tab can mount before any document input, e.g. through a native command.
// A suspended context can already create buffers. StartAudioContext unlocks playback on interaction.
const getSharedAudioContext = () => {
    if (!audioContext) {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
        StartAudioContext(audioContext);
    }
    return audioContext;
};

if (!bowser.msie) {
    const initAudioContext = () => {
        document.removeEventListener('mousedown', initAudioContext);
        document.removeEventListener('touchstart', initAudioContext);
        document.removeEventListener('keydown', initAudioContext);
        const context = getSharedAudioContext();
        if (context.state === 'suspended') context.resume();
    };
    document.addEventListener('mousedown', initAudioContext);
    document.addEventListener('touchstart', initAudioContext);
    document.addEventListener('keydown', initAudioContext);
}

export default getSharedAudioContext;
