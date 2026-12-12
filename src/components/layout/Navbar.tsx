import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { NAV_ITEMS, UI_TEXT } from '@/config/site';
import { cn } from '@/lib/cn';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Logo, LogoMark } from './Logo';
import { ShareDialog } from './ShareDialog';

const NAV_ICONS: Record<string, IconName> = {
  '/': 'book',
  '/exam': 'clipboard',
  '/quiz': 'cards',
  '/interview': 'mic',
};

/**
 * Collapsible Claude-inspired Left Sidebar drawer:
 * - Collapsed by default into a compact top-left floating logo/toggle pill so study content
 *   gets the entire viewport cleanly with zero distraction.
 * - Expanding slides out the Left Sidebar with nested dropdown sub-items (chapters / exam sets /
 *   quiz sets) under each main section, plus the Share QR button at the bottom.
 */
export function Navbar() {
  const { pathname } = useLocation();
  const [searchParams] = useSearchParams();
  const activeSetParam = searchParams.get('set');
  const reduceMotion = useReducedMotion();

  const [open, setOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});

  const toggleRef = useRef<HTMLButtonElement>(null);
  const shareRef = useRef<HTMLButtonElement>(null);
  const siteUrl = `${window.location.origin}${import.meta.env.BASE_URL}`;

  // Close drawer with Escape (unless ShareDialog is open and handling Escape itself)
  useEffect(() => {
    if (!open || shareOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, shareOpen]);

  const closeDrawer = useCallback(() => {
    setOpen(false);
  }, []);

  const closeShare = useCallback(() => {
    setShareOpen(false);
    shareRef.current?.focus();
  }, []);

  const toggleGroup = (route: string, currentOpen: boolean) => {
    setOpenGroups((prev) => ({ ...prev, [route]: !currentOpen }));
  };

  return (
    <header>
      {/* Compact floating toggle pill at top-left when sidebar is collapsed */}
      <div className="fixed top-3.5 left-3.5 z-40 pt-[env(safe-area-inset-top)]">
        <button
          ref={toggleRef}
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-label={open ? UI_TEXT.menuClose : UI_TEXT.menuOpen}
          title={open ? UI_TEXT.menuClose : UI_TEXT.menuOpen}
          className="tactile-btn-outline inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-pill px-3 py-1.5 text-primary"
        >
          <LogoMark className="size-7" />
          <Icon name="panel-left" size={18} className="text-body-muted" />
        </button>
      </div>

      {/* Collapsible slide-out Left Sidebar drawer */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              key="sidebar-backdrop"
              aria-hidden="true"
              initial={reduceMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.2 }}
              onClick={closeDrawer}
              className="fixed inset-0 z-40 bg-ink/20 backdrop-blur-[2px]"
            />

            <motion.aside
              key="sidebar-drawer"
              aria-label="แถบเมนูด้านข้าง"
              initial={reduceMotion ? false : { x: -296 }}
              animate={{ x: 0 }}
              exit={{ x: -296 }}
              transition={
                reduceMotion
                  ? { duration: 0 }
                  : { type: 'spring', stiffness: 420, damping: 38 }
              }
              className="fixed top-0 bottom-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col border-r-2 border-hairline bg-surface pt-[env(safe-area-inset-top)] shadow-[10px_0_32px_rgba(42,36,31,0.14)]"
            >
              {/* Top logo + collapse button */}
              <div className="flex items-center justify-between gap-2 border-b-2 border-border-light px-4 py-3.5">
                <div onClick={closeDrawer}>
                  <Logo />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    closeDrawer();
                    toggleRef.current?.focus();
                  }}
                  aria-label={UI_TEXT.menuClose}
                  title={UI_TEXT.menuClose}
                  className="inline-flex size-10 cursor-pointer items-center justify-center rounded-sm text-body-muted transition-colors hover:bg-soft-stone hover:text-ink"
                >
                  <Icon name="panel-left" size={20} />
                </button>
              </div>

              {/* Main nav with nested dropdown sub-items */}
              <nav aria-label="หน้าหลัก" className="flex-1 overflow-y-auto px-3 py-4">
                <ul className="space-y-1.5">
                  {NAV_ITEMS.map((item) => {
                    const iconName = NAV_ICONS[item.to] ?? 'book';
                    const isRouteActive = pathname === item.to;
                    const isGroupOpen = openGroups[item.to] ?? isRouteActive;

                    return (
                      <li key={item.to}>
                        <div
                          className={cn(
                            'flex items-center rounded-md transition-colors',
                            isRouteActive
                              ? 'border-2 border-pale-green-edge bg-pale-green shadow-[0_3px_0_var(--color-pale-green-edge)]'
                              : 'border-2 border-transparent hover:bg-soft-stone/70',
                          )}
                        >
                          <NavLink
                            to={item.to}
                            end
                            onClick={closeDrawer}
                            className={({ isActive }) =>
                              cn(
                                'type-body flex min-h-11 flex-1 items-center gap-2.5 px-3 py-2 font-medium',
                                isActive ? 'font-semibold text-primary' : 'text-ink',
                              )
                            }
                          >
                            <Icon
                              name={iconName}
                              size={18}
                              className={isRouteActive ? 'text-primary' : 'text-body-muted'}
                            />
                            <span>{item.label}</span>
                          </NavLink>

                          <button
                            type="button"
                            onClick={() => toggleGroup(item.to, isGroupOpen)}
                            aria-expanded={isGroupOpen}
                            aria-label={`${isGroupOpen ? 'ซ่อน' : 'แสดง'}หัวข้อย่อยของ${item.label}`}
                            className="inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-sm text-body-muted transition-colors hover:text-ink"
                          >
                            <Icon
                              name="chevron-down"
                              size={16}
                              className={cn(
                                'transition-transform duration-200 motion-reduce:transition-none',
                                isGroupOpen && 'rotate-180',
                              )}
                            />
                          </button>
                        </div>

                        <AnimatePresence initial={false}>
                          {isGroupOpen && (
                            <motion.ul
                              initial={reduceMotion ? false : { opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: reduceMotion ? 0 : 0.18 }}
                              className="mt-1.5 ml-5 space-y-1 overflow-hidden border-l-2 border-hairline pl-3"
                            >
                              {item.subItems.map((sub) => {
                                const isSubActive =
                                  isRouteActive && activeSetParam === sub.param;
                                return (
                                  <li key={sub.param}>
                                    <Link
                                      to={`${item.to}?set=${sub.param}`}
                                      onClick={closeDrawer}
                                      aria-current={isSubActive ? 'page' : undefined}
                                      className={cn(
                                        'type-caption flex min-h-9 items-center gap-2 rounded-sm px-3 py-1.5 transition-colors',
                                        isSubActive
                                          ? 'bg-coral/15 font-semibold text-ink'
                                          : 'text-body-muted hover:bg-soft-stone/70 hover:text-ink',
                                      )}
                                    >
                                      <span
                                        aria-hidden="true"
                                        className={cn(
                                          'size-1.5 shrink-0 rounded-full',
                                          isSubActive ? 'bg-coral' : 'bg-hairline',
                                        )}
                                      />
                                      <span className="truncate">{sub.label}</span>
                                    </Link>
                                  </li>
                                );
                              })}
                            </motion.ul>
                          )}
                        </AnimatePresence>
                      </li>
                    );
                  })}
                </ul>
              </nav>

              {/* Share CTA pinned at bottom */}
              <div className="border-t-2 border-border-light p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
                <button
                  ref={shareRef}
                  type="button"
                  onClick={() => setShareOpen(true)}
                  aria-label={UI_TEXT.share}
                  aria-haspopup="dialog"
                  className="tactile-btn-coral type-button inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-pill px-4"
                >
                  <Icon name="share" size={19} />
                  <span>{UI_TEXT.share}</span>
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <ShareDialog open={shareOpen} onClose={closeShare} url={siteUrl} />
    </header>
  );
}
