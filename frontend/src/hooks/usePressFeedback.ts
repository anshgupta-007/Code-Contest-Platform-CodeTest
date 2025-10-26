import { useEffect } from 'react';

const controls = 'button, a.button-primary, a.button-secondary, [role="button"]';

export function usePressFeedback() {
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const activeAnimations = new Map<HTMLElement, Animation>();

    function animatePress(event: MouseEvent) {
      if (reducedMotion.matches || !(event.target instanceof Element)) return;

      const control = event.target.closest<HTMLElement>(controls);
      if (!control || control.matches(':disabled, [aria-disabled="true"]')) return;

      activeAnimations.get(control)?.cancel();
      const animation = control.animate(
        [{ scale: '0.965' }, { scale: '1' }],
        { duration: 220, easing: 'cubic-bezier(.17, .75, .32, 1)' },
      );
      activeAnimations.set(control, animation);
      animation.onfinish = () => {
        if (activeAnimations.get(control) === animation) activeAnimations.delete(control);
      };
    }

    function stopAnimations() {
      for (const animation of activeAnimations.values()) animation.cancel();
      activeAnimations.clear();
    }

    document.addEventListener('click', animatePress, true);
    reducedMotion.addEventListener('change', stopAnimations);
    return () => {
      document.removeEventListener('click', animatePress, true);
      reducedMotion.removeEventListener('change', stopAnimations);
      stopAnimations();
    };
  }, []);
}
