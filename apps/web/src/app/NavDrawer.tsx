import { useEffect, useRef, useState, type ReactNode } from 'react';

import { Icon } from '../components/Icon';

/**
 * The main menu on narrow screens: a drawer that slides in from the left over the page.
 *
 * Follows Modern Web Guidance (navigation-drawer): a modal `<dialog>` (the page behind is
 * inert, Escape works, focus returns to the menu button) holding a horizontal scroll-snap
 * container, so the sheet can be swiped closed with native momentum. An IntersectionObserver
 * decides when it's fully open or closed. Fallbacks cover browsers without
 * `scroll-initial-target` or scroll-driven animations.
 *
 * Choosing a link inside the drawer closes it.
 */
export function NavDrawer({ children }: { children: ReactNode }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    const scroller = scrollerRef.current;
    const sheet = sheetRef.current;
    // Every supported browser has IntersectionObserver; test environments may not.
    if (!dialog || !scroller || !sheet || typeof IntersectionObserver === 'undefined') return;

    // The sheet's visibility is the source of truth, however it moved (button, swipe, snap).
    const visibleThreshold = 1 / window.innerWidth;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries.at(-1);
        if (!entry) return;
        if (entry.intersectionRatio < visibleThreshold && dialog.open) {
          dialog.close();
          setOpen(false);
        }
        if (entry.intersectionRatio === 1) setOpen(true);
      },
      { root: dialog, threshold: [visibleThreshold, 1] },
    );
    observer.observe(sheet);

    // Without scroll-driven animations, fade the backdrop from the scroll position.
    const fadeBackdrop = () => {
      const ratio = 1 - scroller.scrollLeft / sheet.offsetWidth;
      dialog.style.setProperty('--drawer-backdrop', String(Math.max(0, Math.min(1, ratio))));
    };
    const supportsTimeline = CSS.supports('animation-timeline: scroll()');
    if (!supportsTimeline) scroller.addEventListener('scroll', fadeBackdrop);

    return () => {
      observer.disconnect();
      if (!supportsTimeline) scroller.removeEventListener('scroll', fadeBackdrop);
    };
  }, []);

  async function openDrawer() {
    const dialog = dialogRef.current;
    const scroller = scrollerRef.current;
    if (!dialog || !scroller) return;
    dialog.showModal();
    // React handles `autoFocus` itself rather than writing the attribute showModal() looks
    // for, so move focus to the Close button here (without scrolling the swipe surface).
    closeRef.current?.focus({ preventScroll: true });
    if (!CSS.supports('scroll-initial-target', 'nearest')) {
      // Start from the closed position so the sheet slides in.
      scroller.scrollTo({ left: scroller.offsetWidth, behavior: 'instant' });
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    }
    scroller.scrollTo({ left: 0, behavior: 'auto' });
  }

  /** Slides the sheet out; the observer closes the dialog once it's gone. */
  function closeDrawer() {
    const scroller = scrollerRef.current;
    scroller?.scrollTo({ left: scroller.offsetWidth, behavior: 'auto' });
  }

  return (
    <>
      <button
        type="button"
        className="icon-button menu-button"
        aria-label="Menu"
        aria-expanded={open}
        aria-controls="nav-drawer"
        onClick={() => void openDrawer()}
      >
        <Icon name="menu" />
      </button>

      <dialog
        ref={dialogRef}
        id="nav-drawer"
        className="drawer"
        aria-label="Menu"
        onClick={(event) => {
          const target = event.target as Element;
          // A tap outside the sheet, or choosing a page in the menu, closes the drawer.
          if (!sheetRef.current?.contains(target) || target.closest('a')) closeDrawer();
        }}
        onCancel={(event) => {
          if (event.cancelable) {
            event.preventDefault();
            closeDrawer();
          }
        }}
      >
        <div ref={scrollerRef} className="drawer-scroller">
          <nav ref={sheetRef} className="drawer-sheet" aria-label="Main">
            <button
              ref={closeRef}
              type="button"
              className="icon-button drawer-close"
              aria-label="Close menu"
              onClick={closeDrawer}
            >
              <Icon name="close" />
            </button>
            {children}
          </nav>
        </div>
      </dialog>
    </>
  );
}
