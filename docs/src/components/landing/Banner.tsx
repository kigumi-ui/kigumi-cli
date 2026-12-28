import { useState } from 'react';
import { Button } from '@/components/ui/Button/Button';
import { Icon } from '@/components/ui/Icon/Icon';

const BANNER_STORAGE_KEY = 'banner-20261228-dismissed';

export const Banner = () => {
  const [isDismissed, setIsDismissed] = useState(() => {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem(BANNER_STORAGE_KEY) === 'true';
  });

  const handleDismiss = () => {
    localStorage.setItem(BANNER_STORAGE_KEY, 'true');
    setIsDismissed(true);
  };

  if (isDismissed) {
    return null;
  }

  return (
    <div
      slot="banner"
      className="banner wa-gap-xs wa-justify-content-center wa-align-items-center"
    >
      <div className="banner__content wa-gap-s wa-align-items-center wa-justify-content-center">
        <span>
          <strong>8 new components in Kigumi 1.5</strong>: Timeline, Lightbox,
          Counter and more for free, plus Data Grid and Rich Text Editor for
          Pro.{' '}
          <a
            href={
              import.meta.env.DEV
                ? 'http://localhost:6006/?path=/docs/general-changelog--docs'
                : 'https://docs.kigumi.style/?path=/docs/general-changelog--docs'
            }
            target="_blank"
            rel="noopener noreferrer"
            className="wa-text-link"
          >
            See what's new
          </a>
        </span>
      </div>
      <Button
        onClick={handleDismiss}
        appearance="plain"
        size="small"
        aria-label="Dismiss banner"
        variant="neutral"
        pill
        className="banner__dismiss"
      >
        <Icon name="xmark" />
      </Button>
    </div>
  );
};
