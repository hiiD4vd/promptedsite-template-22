import {
  elementRef,
  animation,
  gridMask,
  emitSceneEvent,
  responsive,
  onResize,
  mediaQueries,
  nextTick,
  smoothScroll,
  currentRoute,
  query,
  onSceneReady,
} from './runtime';
export function mountHeroSection() {
  const titleRef = elementRef('title', 'HeroSection'),
    introRef = elementRef('intro', 'HeroSection');
  let desktopContext;
  const setupDesktopMotion = () => {
    desktopContext?.revert();
    const { timeline, ctx } = animation(),
      { getTweenToState } = gridMask();
    desktopContext = ctx;
    timeline({
      scrollTrigger: {
        trigger: introRef.value,
        scrub: true,
        start: 'top bottom',
        end: 'bottom bottom',
        onUpdate: (d) => {
          const progress = d.progress;
          emitSceneEvent('scrollProgress:0', progress);
        },
      },
    })
      .add(getTweenToState('openToNav', 'open'), 0)
      .to(
        titleRef.value,
        {
          y: '-160%',
          ease: 'none',
        },
        0,
      )
      .to(
        '.js-subheading',
        {
          autoAlpha: 0,
        },
        0,
      );
  };
  responsive(({ lg }) => {
    lg.add(() => {
      setupDesktopMotion();
    });
  });
  onResize(async () => {
    const { is } = mediaQueries();
    if (!is('lg').value) {
      desktopContext?.revert();
      return;
    }
    await nextTick();
    await nextTick();
    await nextTick();
    setupDesktopMotion();
  });
  animation(({ splitText, timeline }) => {
    const pagetitleBgSplit = splitText('.pagetitle-bg', {
        type: 'chars, lines',
        aria: 'none',
      }),
      pagetitleFillSplit = splitText('.pagetitle-fill', {
        type: 'chars, lines',
        aria: 'none',
      });
    onResize(() => {
      pagetitleBgSplit.revert();
      pagetitleFillSplit.revert();
    });
    const f = timeline({
        paused: true,
      })
        .set(titleRef.value, {
          opacity: 1,
        })
        .fromTo(
          pagetitleBgSplit.chars,
          {
            opacity: 0,
          },
          {
            opacity: 1,
            ease: 'joe.out',
            stagger: 0.04,
            duration: 1.2,
          },
          0.3,
        )
        .fromTo(
          pagetitleFillSplit.chars,
          {
            opacity: 0,
          },
          {
            opacity: 1,
            ease: 'joe.out',
            stagger: 0.04,
            duration: 1.2,
          },
          0.7,
        )
        .call(
          () => {
            const { unlockScroll } = smoothScroll();
            unlockScroll();
          },
          null,
          1.6,
        )
        .call(
          () => {
            const { scrollTo } = smoothScroll(),
              c = currentRoute();
            if (c.query.section) {
              scrollTo(`#${c.query.section}`, {
                force: true,
                duration: 1,
              });
            }
          },
          null,
          2,
        ),
      { is } = mediaQueries();
    if (is('md').value) {
      const pagetitleLeftSplit = splitText('.pagetitle-left', {
          type: 'chars',
        }),
        pagetitleRightSplit = splitText('.pagetitle-right', {
          type: 'chars',
        });
      f.from(
        pagetitleLeftSplit.chars,
        {
          opacity: 0,
          stagger: 0.04,
          duration: 1.2,
        },
        0.2,
      )
        .fromTo(
          '.pagetitle-line',
          {
            scaleX: 0,
            opacity: 0,
          },
          {
            scaleX: 1,
            opacity: 1,
            stagger: 0.05,
            duration: 0.6,
          },
          0.6,
        )
        .from(
          pagetitleRightSplit.chars,
          {
            opacity: 0,
            stagger: 0.04,
            duration: 1.2,
          },
          1.3,
        )
        .fromTo(
          '.pagetitle-right-line',
          {
            scaleX: 0,
          },
          {
            scaleX: 1,
            duration: 0.4,
            ease: 'joe.inOut',
            stagger: 0.1,
          },
          1.2,
        );
    } else {
      const pagetitleLeftMobElement = query('.pagetitle-left-mob'),
        c = splitText(pagetitleLeftMobElement, {
          type: 'chars',
        }),
        pagetitleRightSplit = splitText('.pagetitle-right', {
          type: 'chars',
        });
      f.set(
        pagetitleLeftMobElement,
        {
          opacity: 1,
        },
        0,
      )
        .from(
          c.chars,
          {
            opacity: 0,
            stagger: 0.04,
            duration: 1.2,
          },
          0.2,
        )
        .fromTo(
          '.pagetitle-line-mob',
          {
            scaleX: 0,
            opacity: 0,
          },
          {
            scaleX: 1,
            opacity: 1,
            stagger: 0.05,
            duration: 0.6,
          },
          0.6,
        )
        .from(
          pagetitleRightSplit.chars,
          {
            opacity: 0,
            stagger: 0.04,
            duration: 1.2,
          },
          1.3,
        )
        .fromTo(
          '.pagetitle-right-line',
          {
            scaleX: 0,
          },
          {
            scaleX: 1,
            duration: 0.4,
            ease: 'joe.inOut',
            stagger: 0.1,
          },
          1.2,
        );
    }
    onSceneReady(() => {
      f.play();
    });
  });
}
