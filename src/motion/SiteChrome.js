import { gsap } from 'gsap';
import {
  animation,
  onSceneReady,
  query,
  queryAll,
  smoothScroll,
  mediaQueries,
} from './runtime';
import { emitSceneEvent, onSceneEvent, offSceneEvent } from '../engine';
export function mountSiteChrome() {
  const mobile = query('[data-navigation="mobile"]');
  const desktop = query('[data-navigation="desktop"]');
  const menu = query('.pointer-events-none.h-0', mobile);
  const button = query('button', mobile);
  const menuText = query('.overflow-hidden > .relative', button);
  const bars = queryAll('.scale-x-0', button);
  const { timeline, splitText } = animation();
  const intro = timeline({
    paused: true,
  });
  if (mediaQueries().is('lg').value) {
    intro
      .to(query('.svg', desktop), {
        strokeDashoffset: '0%',
        duration: 1.6,
      })
      .to(
        query('.opacity-0', desktop),
        {
          opacity: 1,
          duration: 0.6,
        },
        0.8,
      )
      .from(
        queryAll('.js-fade-lg', desktop),
        {
          opacity: 0,
          stagger: 0.1,
          duration: 0.8,
        },
        0.8,
      );
  } else
    intro.to(
      queryAll('.js-fade-mob', mobile),
      {
        opacity: 1,
        stagger: 0.1,
        duration: 0.8,
      },
      0,
    );
  onSceneReady(() => intro.play());
  let menuTimeline;
  let expanded = false;
  const toggleMenu = (next) => {
    if (!menuTimeline) {
      const links = queryAll('li a', menu).map((link) =>
        splitText(link, {
          type: 'chars',
        }),
      );
      gsap.set(menu, {
        height: 'auto',
      });
      menuTimeline = timeline({
        paused: true,
      })
        .from(menu, {
          height: 0,
          duration: 0.8,
          ease: 'joe.inOut',
        })
        .fromTo(
          bars,
          {
            scaleX: 0,
          },
          {
            scaleX: 1,
            stagger: 0.1,
            duration: 0.6,
            ease: 'joe.inOut',
          },
          0,
        )
        .fromTo(
          menuText,
          {
            y: '0%',
          },
          {
            y: '-100%',
            duration: 0.6,
            ease: 'joe.inOut',
          },
          0,
        );
      links.forEach((link, index) =>
        menuTimeline.fromTo(
          link.chars,
          {
            opacity: 0,
          },
          {
            opacity: 1,
            stagger: 0.03,
            duration: 0.8,
          },
          index * 0.1,
        ),
      );
    }
    expanded = next;
    button.setAttribute('aria-expanded', String(next));
    menu.style.pointerEvents = next ? 'auto' : 'none';
    if (next) menuTimeline.timeScale(1).play();
    else menuTimeline.timeScale(1.4).reverse();
  };
  button.setAttribute('aria-label', 'Toggle navigation');
  button.setAttribute('aria-expanded', 'false');
  button.setAttribute('aria-controls', 'mobile-navigation');
  menu.id = 'mobile-navigation';
  const click = (event) => {
    if (button.contains(event.target)) toggleMenu(!expanded);
    else if (expanded && !mobile.contains(event.target)) toggleMenu(false);
    const anchor = event.target.closest('a');
    if (!anchor) return;
    const href = anchor.getAttribute('href');
    const section = href?.startsWith('/?section=')
      ? new URL(anchor.href).searchParams.get('section')
      : null;
    if (section || href === '/') {
      event.preventDefault();
      smoothScroll().scrollTo(section ? `#${section}` : 0, {
        duration: section ? 0.02 : 1,
      });
      if (expanded) toggleMenu(false);
    }
  };
  const keydown = (event) => {
    if (event.key === 'Escape' && expanded) {
      toggleMenu(false);
      button.focus();
    }
  };
  const pointer = (event) => {
    const spans = queryAll('.coords span');
    spans[0].textContent = event.clientX.toFixed(2).padStart(4, '0');
    spans[1].textContent = event.clientY.toFixed(2).padStart(4, '0');
  };
  const white = () =>
    queryAll('.coords,.email').forEach((node) =>
      node.classList.add('is-white'),
    );
  const dark = () =>
    queryAll('.coords,.email').forEach((node) =>
      node.classList.remove('is-white'),
    );
  onSceneEvent('header:white', white);
  onSceneEvent('header:dark', dark);
  document.addEventListener('click', click);
  document.addEventListener('keydown', keydown);
  window.addEventListener('pointermove', pointer);
  animation(({ timeline, scrollTrigger }) => {
    const trigger = query('[data-footer-reveal]'),
      card = query('footer .footer');
    timeline({
      scrollTrigger: {
        trigger,
        scrub: 1.5,
        start: 'top 50%',
        end: 'bottom bottom',
      },
    }).from(
      card,
      {
        rotation: -10,
        y: '100%',
      },
      0,
    );
    scrollTrigger(trigger, {
      scrub: true,
      start: 'top bottom',
      end: 'top top',
      onUpdate: (self) => emitSceneEvent('footer:progress', self.progress),
    });
    scrollTrigger(card, {
      scrub: true,
      start: 'top 10%',
      end: 'top 10%',
      onEnter: white,
      onLeaveBack: dark,
    });
  });
  return () => {
    document.removeEventListener('click', click);
    document.removeEventListener('keydown', keydown);
    window.removeEventListener('pointermove', pointer);
    offSceneEvent('header:white', white);
    offSceneEvent('header:dark', dark);
  };
}
