/** Plays a mechanical movement: a short click with a softer one just behind it, in time. */
export function startTicking(beatsPerSecond: number): () => void {
  const audio = new AudioContext();
  void audio.resume(); // Safari can start it suspended, even after a tap.
  const out = audio.createGain();
  out.gain.value = 0.5;
  out.connect(audio.destination);

  // 30 ms of noise that dies away fast. Filtering it gives the click its pitch.
  const noise = audio.createBuffer(1, audio.sampleRate * 0.03, audio.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (audio.sampleRate * 0.0035));
  }
  const click = (at: number, pitch: number, volume: number) => {
    const source = audio.createBufferSource();
    source.buffer = noise;
    const tone = audio.createBiquadFilter();
    tone.type = "bandpass";
    tone.frequency.value = pitch;
    tone.Q.value = 3.2;
    const level = audio.createGain();
    level.gain.value = volume;
    source.connect(tone).connect(level).connect(out);
    source.start(at);
  };

  let beat = 0;
  const first = audio.currentTime + 0.05;
  // Queue slightly ahead: timers drift, the audio clock does not.
  const queue = () => {
    while (first + beat / beatsPerSecond < audio.currentTime + 0.3) {
      const at = first + beat / beatsPerSecond;
      const tick = beat % 2 === 0;
      click(at, tick ? 4200 : 3300, tick ? 1 : 0.75);
      click(at + 0.011, tick ? 5600 : 4700, 0.35);
      beat++;
    }
  };
  queue();
  const timer = window.setInterval(queue, 100);
  return () => {
    window.clearInterval(timer);
    void audio.close();
  };
}
