export const playSound = (type: 'success' | 'levelUp', soundEnabled: boolean) => {
  if (!soundEnabled) return;

  const audio = new Audio(
    type === 'success'
      ? 'https://assets.mixkit.co/active_storage/sfx/2578/2578-preview.mp3'
      : 'https://assets.mixkit.co/active_storage/sfx/1435/1435-preview.mp3'
  );
  audio.volume = 0.5;
  audio.play().catch(e => console.log('Audio autoplay blocked'));
};
