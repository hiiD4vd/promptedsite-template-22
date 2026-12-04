import { animation, query, queryAll } from './runtime';

export function mountButtonMotion() {
  const { timeline } = animation();
  const listeners = [];
  function listen(element, enter, leave) {
    element.addEventListener('pointerenter', enter);
    element.addEventListener('pointerleave', leave);
    listeners.push(() => {
      element.removeEventListener('pointerenter', enter);
      element.removeEventListener('pointerleave', leave);
    });
  }
  for (const link of queryAll(
    'a[data-scope-nav-link], a[data-scope-footer-link]',
  )) {
    const clip = query('.clip', link),
      line = query('.underline', link),
      words = query('span > span', link);
    const hover = timeline({ paused: true })
      .fromTo(
        clip,
        { x: '-105%' },
        { x: '0%', duration: 0.4, ease: 'joe.inOut' },
      )
      .fromTo(
        line,
        { x: '105%' },
        { x: '0%', duration: 0.4, ease: 'joe.inOut' },
        0,
      )
      .to(words, { y: '-100%', duration: 0.4, ease: 'joe.inOut' }, 0);
    listen(
      link,
      () => hover.play(),
      () => hover.reverse(),
    );
  }
  for (const button of queryAll('.button-modal')) {
    const arrow = query('svg', button),
      words = queryAll('.js-modal-button-bg > div', button);
    let arrowBusy = false,
      labelMotion;
    listen(
      button,
      () => {
        labelMotion?.kill();
        if (!arrowBusy) {
          arrowBusy = true;
          timeline({ defaults: { duration: 0.2 } })
            .to(arrow, { x: '180%', ease: 'joe.in' })
            .set(arrow, { x: '-180%' })
            .to(arrow, {
              x: '0%',
              ease: 'joe.out',
              onComplete: () => {
                arrowBusy = false;
              },
            });
        }
        labelMotion = timeline().to(words, { y: '-100%', duration: 0.4 }, 0);
      },
      () => {
        labelMotion?.kill();
        labelMotion = timeline({
          onComplete: () => {
            arrowBusy = false;
          },
        }).to(words, { y: '0%', duration: 0.45, ease: 'joe.out' }, 0);
      },
    );
  }
  for (const button of queryAll('.button-paper[data-scope-faq-button]')) {
    const cover = button.firstElementChild,
      icon = query('svg', button),
      arrow = query('path', icon);
    const arrow2 = query('svg.scale-0', button),
      dots = query('g', icon),
      circles = queryAll('circle', icon);
    const fade = query('rect.opacity-0', icon),
      fadeBack = query('rect', icon),
      words = query(':scope > .font-geist', button);
    let current;
    listen(
      button,
      () => {
        current?.kill();
        current = timeline({ defaults: { duration: 0.7, ease: 'joe.inOut' } })
          .to(arrow, { x: '300%', duration: 0.3 }, 0)
          .to(
            arrow2,
            {
              scale: 1,
              ease: 'joe.out',
              transformOrigin: 'center',
              duration: 0.4,
            },
            0.1,
          )
          .to(dots, { x: '25%', ease: 'joe.in', duration: 0.3 }, 0)
          .to(cover, { scale: 1 }, 0)
          .to(fade, { opacity: 1 }, 0)
          .to(fadeBack, { opacity: 0, duration: 0.2 }, 0.4)
          .to(words, { y: '-90%' }, 0);
        circles.forEach((circle, index) =>
          current.to(
            circle,
            { fillOpacity: index === 4 ? 0 : (index + 1) * 0.2 },
            0,
          ),
        );
      },
      () => {
        current?.kill();
        current = timeline({ defaults: { duration: 0.6, ease: 'joe.inOut' } })
          .to(arrow, { x: '0%', duration: 0.3 }, 0.2)
          .to(
            arrow2,
            {
              scale: 0,
              ease: 'joe.in',
              transformOrigin: 'center',
              duration: 0.3,
            },
            0,
          )
          .to(dots, { x: '0%', ease: 'joe.in', duration: 0.3 }, 0)
          .to(cover, { scale: 0 }, 0)
          .to(fade, { opacity: 0 }, 0)
          .to(fadeBack, { opacity: 1 }, 0)
          .to(words, { y: '0%' }, 0);
        circles.forEach((circle, index) =>
          current.to(circle, { fillOpacity: index === 4 ? 1 : index * 0.2 }, 0),
        );
      },
    );
  }
  for (const button of queryAll('.button-demo')) {
    const cover = button.firstElementChild,
      svg = query('svg', button),
      drawbridge = query('path[d^="M32 28.8"]', svg);
    const fade = query('rect.opacity-0', svg),
      fadeBack = query('rect', svg),
      words = query(':scope > .font-geist', button);
    let current;
    listen(
      button,
      () => {
        current?.kill();
        current = timeline({ defaults: { duration: 0.7, ease: 'joe.inOut' } })
          .to(drawbridge, { rotation: -90, transformOrigin: '1px 50%' })
          .to(cover, { scale: 1 }, 0)
          .to(fade, { opacity: 1 }, 0)
          .to(fadeBack, { opacity: 0, duration: 0.2 }, 0.4)
          .to(words, { y: '-90%' }, 0);
      },
      () => {
        current?.kill();
        current = timeline({ defaults: { duration: 0.6, ease: 'joe.inOut' } })
          .to(drawbridge, { rotation: 0, transformOrigin: '1px 50%' })
          .to(cover, { scale: 0 }, 0)
          .to(fade, { opacity: 0 }, 0)
          .to(fadeBack, { opacity: 1 }, 0)
          .to(words, { y: '0%' }, 0);
      },
    );
  }
  return () => listeners.forEach((remove) => remove());
}
