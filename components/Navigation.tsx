'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useHydrated } from './useHydrated';

type NavItem = {
  href: string;
  label: string;
  shortLabel: string;
  description: string;
};

const navItems: NavItem[] = [
  { href: '/', label: 'Cost calculator', shortLabel: 'Calculator', description: 'Estimate request, session, and recurring AI costs' },
  { href: '/format-comparison/', label: 'Format comparison', shortLabel: 'Formats', description: 'Compare TOON, JSON, YAML, XML, and CSV' },
  { href: '/token-efficiency/', label: 'Output tradeoffs', shortLabel: 'Tradeoffs', description: 'Combine token rates with measured output length' },
  { href: '/about/', label: 'About', shortLabel: 'About', description: 'What this utility does' },
  { href: '/contact/', label: 'Contact', shortLabel: 'Contact', description: 'Contact Hello.World Consulting' },
];

function normalizePath(path: string) {
  return path.length > 1 ? path.replace(/\/$/, '') : path;
}

export default function Navigation() {
  const hydrated = useHydrated();
  const pathname = usePathname();
  const normalizedPathname = normalizePath(pathname);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  const closeMenu = (restoreFocus = true) => {
    const dialog = dialogRef.current;
    if (dialog?.open) dialog.close();
    setIsOpen(false);
    if (restoreFocus) triggerRef.current?.focus();
  };

  const openMenu = () => {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    dialog.showModal();
    setIsOpen(true);
  };

  useEffect(() => {
    if (!isOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  useEffect(() => {
    closeMenu(false);
  }, [pathname]);

  return (
    <>
      <nav className="eco-nav hidden sm:flex" aria-label="Main navigation">
        {navItems.map(item => {
          const isActive = normalizedPathname === normalizePath(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              prefetch={false}
              className="eco-nav-link"
              aria-current={isActive ? 'page' : undefined}
            >
              <span className="hidden lg:inline">{item.label}</span>
              <span className="lg:hidden">{item.shortLabel}</span>
            </Link>
          );
        })}
      </nav>

      <button
        ref={triggerRef}
        disabled={!hydrated}
        type="button"
        onClick={openMenu}
        aria-expanded={isOpen}
        aria-controls="mobile-primary-navigation"
        aria-label="Open navigation menu"
        className="eco-icon-btn eco-menu-btn sm:hidden"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
      </button>

      <dialog
        ref={dialogRef}
        id="mobile-primary-navigation"
        aria-label="Primary navigation"
        onCancel={event => {
          event.preventDefault();
          closeMenu();
        }}
        onClick={event => {
          if (event.target === event.currentTarget) closeMenu();
        }}
        className="pi-menu sm:hidden"
      >
        <div className="pi-menu-head">
          <span>Menu</span>
          <button
            type="button"
            onClick={() => closeMenu()}
            aria-label="Close navigation menu"
            className="eco-icon-btn eco-menu-btn"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
        <nav className="pi-menu-list" aria-label="Mobile primary navigation">
          {navItems.map(item => {
            const isActive = normalizedPathname === normalizePath(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch={false}
                onClick={() => closeMenu(false)}
                aria-current={isActive ? 'page' : undefined}
                className="pi-menu-link"
              >
                <span>{item.label}</span>
                <small>{item.description}</small>
              </Link>
            );
          })}
        </nav>
      </dialog>
    </>
  );
}
