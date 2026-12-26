/**
 * Settle every animation so a Chromatic snapshot shows one fixed frame.
 *
 * Chromatic's own `pauseAnimationAtEnd` does not reach a looping animation
 * inside a shadow root: the Button's loading spinner, Spinner, Skeleton and
 * the indeterminate Progress Bar kept moving and made snapshots flaky. Web
 * Awesome's Spinner ignores reduced motion too, so this walks the Web
 * Animations API instead. A finite animation jumps to its end (an opened
 * dialog shows fully open); a looping one stops at its first frame.
 */

function collectAnimations(root: Document): Set<Animation> {
  const animations = new Set<Animation>(root.getAnimations());
  const visit = (scope: Document | ShadowRoot) => {
    for (const element of scope.querySelectorAll('*')) {
      const shadow = element.shadowRoot;
      if (!shadow) continue;
      for (const animation of shadow.getAnimations()) animations.add(animation);
      visit(shadow);
    }
  };
  visit(root);
  return animations;
}

function settle(animation: Animation): void {
  const iterations = animation.effect?.getComputedTiming().iterations;
  if (iterations !== Infinity) {
    try {
      animation.finish();
      return;
    } catch (_error) {
      // finish() throws for an animation with no end (playback rate 0, an
      // endless delay); stopping it at its first frame below still settles it.
    }
  }
  animation.pause();
  animation.currentTime = 0;
}

export function settleAnimations(root: Document = document): void {
  for (const animation of collectAnimations(root)) settle(animation);
}

/**
 * Keep settling while a story renders: components upgrade and start their
 * animations after the first paint, and overlays animate when they open.
 */
export function keepAnimationsSettled(intervalMs = 50): () => void {
  settleAnimations();
  const id = setInterval(() => settleAnimations(), intervalMs);
  return () => clearInterval(id);
}
