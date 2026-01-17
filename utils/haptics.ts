export const triggerHaptic = (hapticsEnabled: boolean) => {
  if (hapticsEnabled && navigator.vibrate) {
    navigator.vibrate(50);
  }
};
