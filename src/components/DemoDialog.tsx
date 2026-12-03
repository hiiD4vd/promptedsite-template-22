import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { gsap } from 'gsap';
import DemoContent, { type DemoId } from './DemoContent';
import { smoothScroll } from '../motion/runtime';

export default function DemoDialog() {
  const [demo, setDemo] = useState<DemoId | null>(null);
  const backdrop = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const closing = useRef(false);
  useEffect(() => {
    const open = (event: MouseEvent) => {
      const trigger = (event.target as Element).closest<HTMLButtonElement>(
        '[data-demo]',
      );
      if (!trigger) return;
      returnFocus.current = trigger;
      setDemo(trigger.dataset.demo as DemoId);
    };
    document.addEventListener('click', open);
    return () => document.removeEventListener('click', open);
  }, []);

  useEffect(() => {
    if (!demo || !backdrop.current) return;
    closing.current = false;
    smoothScroll().lockScroll();
    const right = demo === 'motion' || demo === 'source';
    const offset = innerWidth >= 1080 ? 100 : 120;
    const context = gsap.context(() => {
      gsap.fromTo(
        backdrop.current,
        {
          x: `${right ? offset : -offset}%`,
          y: '10%',
          rotation: right ? 20 : -20,
        },
        { x: '0%', y: '0%', rotation: 1 },
      );
    });
    backdrop.current
      .querySelector<HTMLButtonElement>('button')
      ?.focus({ preventScroll: true });
    const keydown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
      if (event.key !== 'Tab') return;
      const focusable = [
        ...backdrop.current!.querySelectorAll<HTMLElement>(
          'button,a[href],video[controls],[tabindex="0"]',
        ),
      ];
      const first = focusable[0],
        last = focusable.at(-1);
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', keydown);
    return () => {
      document.removeEventListener('keydown', keydown);
      context.revert();
      smoothScroll().unlockScroll();
    };
  }, [demo]);

  async function close() {
    if (closing.current || !demo) return;
    closing.current = true;
    const right = demo === 'motion' || demo === 'source';
    const offset = innerWidth >= 1080 ? 100 : 120;
    await gsap.to(backdrop.current, {
      x: `${right ? offset : -offset}%`,
      rotation: right ? -10 : 10,
      y: '10%',
      ease: 'joe.in',
      duration: 0.6,
    });
    setDemo(null);
    returnFocus.current?.focus({ preventScroll: true });
  }
  if (!demo) return null;
  return createPortal(
    <div
      ref={backdrop}
      className={`fixed z-10 inset-0 size-full flex items-end ${demo === 'motion' || demo === 'source' ? 'justify-end' : 'justify-start'}`}
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Monument Studio feature demo"
        data-lenis-prevent
      >
        <div className="modal origin-center" data-scope-modal="">
          <button
            aria-label="close dialog"
            className="font-architect text-[#5B5B5B] tracking-2 leading-0.9 absolute top-38 right-38 cursor-pointer hover:-translate-x-2 transition-transform ease-joe.inOut duration-200"
            onClick={close}
          >
            close{' '}
            <span className="font-symbols text-32" aria-hidden="true">
              u
            </span>
          </button>
          <DemoContent id={demo} />
        </div>
      </div>
    </div>,
    document.body,
  );
}
