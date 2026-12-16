// Two soft notes when a round or break ends. Browsers only allow sound after you have
// clicked something on the page, which pressing Start already does.
export function chime() {
  try {
    const audio = new AudioContext();
    [660, 880].forEach((pitch, i) => {
      const start = audio.currentTime + i * 0.35;
      const note = audio.createOscillator();
      const volume = audio.createGain();
      note.frequency.value = pitch;
      volume.gain.setValueAtTime(0.25, start);
      volume.gain.exponentialRampToValueAtTime(0.001, start + 0.9);
      note.connect(volume).connect(audio.destination);
      note.start(start);
      note.stop(start + 0.9);
    });
    setTimeout(() => void audio.close(), 2000);
  } catch {
    /* sound isn't available: the page and tab title still show that time is up */
  }
}
