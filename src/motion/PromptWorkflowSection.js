import {
  elementRef,
  animation,
  emitSceneEvent,
  queryAll,
  query,
  gridMask,
  viewport,
  mediaQueries,
  responsive,
  onResize,
  nextTick,
  browserLinks,
} from './runtime';
export function mountPromptWorkflowSection() {
  const leftSideTimingElRef = elementRef(
      'leftSideTimingEl',
      'PromptWorkflowSection',
    ),
    leftSideHideTimingElRef = elementRef(
      'leftSideHideTimingEl',
      'PromptWorkflowSection',
    ),
    contentPinRef = elementRef('contentPin', 'PromptWorkflowSection'),
    contentRef = elementRef('content', 'PromptWorkflowSection'),
    sectionInRef = elementRef('sectionIn', 'PromptWorkflowSection'),
    inputRef = elementRef('input', 'PromptWorkflowSection'),
    inputTextRef = elementRef('inputText', 'PromptWorkflowSection'),
    inputBtnRef = elementRef('inputBtn', 'PromptWorkflowSection');
  let mobileContext, desktopContext;
  const setupMobileMotion = () => {
      mobileContext?.revert();
      desktopContext?.revert();
      const { timeline, scrollTrigger, splitText, ctx } = animation();
      mobileContext = ctx;
      const height = contentRef.value.getBoundingClientRect().height;
      scrollTrigger(sectionInRef.value, {
        start: 'top bottom',
        end: `bottom bottom-=${height}px`,
        onUpdate: (de) => {
          emitSceneEvent('scrollProgress:5', de.progress);
        },
      });
      scrollTrigger(contentPinRef.value, {
        start: `top bottom-=${height}px`,
        end: 'bottom bottom',
        onUpdate: (de) => {
          emitSceneEvent('scrollProgress:6', de.progress);
        },
      });
      scrollTrigger(contentPinRef.value, {
        pin: contentRef.value,
        start: `top bottom-=${height}px`,
        end: `bottom bottom-=${height}px`,
      });
      const E = splitText(inputTextRef.value, {
        type: 'chars',
      });
      timeline({
        scrollTrigger: {
          trigger: contentPinRef.value,
          scrub: true,
          start: 'top top',
          end: 'bottom top',
        },
      })
        .to(
          inputRef.value,
          {
            scale: 1,
            duration: 1,
          },
          0,
        )
        .from(
          E.chars,
          {
            opacity: 0,
            stagger: {
              amount: 2,
            },
            onComplete: () => {
              timeline()
                .to(
                  inputBtnRef.value.$el,
                  {
                    x: 4,
                    y: 4,
                    duration: 0.2,
                  },
                  0,
                )
                .to(
                  inputBtnRef.value.$el,
                  {
                    x: 0,
                    y: 0,
                    duration: 0.2,
                  },
                  0.2,
                )
                .to(
                  '.js-input-spin',
                  {
                    rotation: '+=360',
                    duration: 0.6,
                    ease: 'joe.inOut',
                    transformOrigin: 'center',
                  },
                  0,
                );
            },
          },
          1,
        )
        .to(
          inputRef.value,
          {
            scale: 0,
            opacity: 0,
            duration: 0.8,
          },
          4.5,
        );
      const modalButtonElements = queryAll(
          '.js-modal-button',
          contentRef.value,
        ),
        modalButtonBgElements = queryAll(
          '.js-modal-button-bg',
          contentRef.value,
        ),
        modalButtonInnerElements = queryAll(
          '.js-modal-button-inner',
          contentRef.value,
        ),
        titleSplit = splitText(query('.js-title', contentRef.value), {
          type: 'chars,words',
        }),
        titleBgSplit = splitText(query('.js-title-bg', contentRef.value), {
          type: 'chars,words',
        }),
        textSplit = splitText(query('.js-text', contentRef.value), {
          type: 'words',
        }),
        eyebrowSplit = splitText(query('.js-eyebrow', contentRef.value), {
          type: 'chars',
        });
      timeline({
        defaults: {
          ease: 'joe.out',
          duration: 0.8,
        },
        scrollTrigger: {
          trigger: leftSideTimingElRef.value,
          start: 'top bottom',
          end: 'bottom 26%',
          toggleActions: 'play none none reverse',
        },
      })
        .fromTo(
          eyebrowSplit.chars,
          {
            opacity: 0,
          },
          {
            opacity: 1,
            stagger: 0.02,
          },
          0.3,
        )
        .fromTo(
          queryAll('.js-line', contentRef.value),
          {
            scaleX: 0,
            opacity: 0,
          },
          {
            scaleX: 1,
            ease: 'joe.inOut',
            opacity: 1,
            stagger: 0.05,
            duration: 0.4,
          },
          0.3,
        )
        .fromTo(
          titleBgSplit.chars,
          {
            opacity: 0,
          },
          {
            opacity: 1,
            stagger: 0.02,
          },
          0,
        )
        .fromTo(
          titleSplit.chars,
          {
            opacity: 0,
          },
          {
            opacity: 1,
            stagger: 0.02,
          },
          0.15,
        )
        .fromTo(
          textSplit.words,
          {
            opacity: 0,
          },
          {
            opacity: 1,
            stagger: 0.02,
          },
          0.1,
        )
        .fromTo(
          modalButtonElements,
          {
            opacity: 0,
          },
          {
            opacity: 1,
            stagger: 0.04,
          },
          0.3,
        )
        .fromTo(
          modalButtonElements[0],
          {
            scale: 0,
          },
          {
            scale: 1,
            duration: 0.6,
          },
          0.3,
        )
        .fromTo(
          modalButtonBgElements[0],
          {
            x: '-101%',
          },
          {
            x: '0%',
            duration: 0.6,
          },
          0.5,
        )
        .fromTo(
          modalButtonInnerElements[0],
          {
            x: '101%',
          },
          {
            x: '0%',
            duration: 0.6,
          },
          0.6,
        );
    },
    setupDesktopMotion = () => {
      mobileContext?.revert();
      desktopContext?.revert();
      const { timeline, scrollTrigger, splitText, ctx } = animation(),
        { getTweenToState } = gridMask();
      desktopContext = ctx;
      timeline({
        scrollTrigger: {
          trigger: leftSideTimingElRef.value,
          scrub: true,
          start: 'top bottom',
          end: 'bottom bottom',
        },
      }).add(getTweenToState('toLeft', 'openToNav', 'joe.out'), 0);
      timeline({
        scrollTrigger: {
          trigger: leftSideHideTimingElRef.value,
          scrub: true,
          start: 'top bottom',
          end: 'bottom bottom',
        },
      }).add(getTweenToState('openToNav', 'toLeft'), 0);
      scrollTrigger(sectionInRef.value, {
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: (h) => {
          emitSceneEvent('scrollProgress:5', h.progress);
        },
      });
      const { height } = viewport(),
        height2 = leftSideHideTimingElRef.value.getBoundingClientRect().height;
      scrollTrigger(contentPinRef.value, {
        start: 'top top',
        end: `bottom ${height.value - height2}px`,
        onUpdate: (h) => {
          emitSceneEvent('scrollProgress:6', h.progress);
        },
      });
      scrollTrigger(contentPinRef.value, {
        pin: contentRef.value,
      });
      const U = splitText(inputTextRef.value, {
        type: 'chars',
      });
      timeline({
        scrollTrigger: {
          trigger: contentPinRef.value,
          scrub: true,
          start: 'top top',
          end: 'bottom top',
        },
      })
        .to(
          inputRef.value,
          {
            scale: 1,
            duration: 1,
          },
          0,
        )
        .from(
          U.chars,
          {
            opacity: 0,
            stagger: {
              amount: 2,
            },
            onComplete: () => {
              timeline()
                .to(
                  inputBtnRef.value.$el,
                  {
                    x: 4,
                    y: 4,
                    duration: 0.2,
                  },
                  0,
                )
                .to(
                  inputBtnRef.value.$el,
                  {
                    x: 0,
                    y: 0,
                    duration: 0.2,
                  },
                  0.2,
                )
                .to(
                  '.js-input-spin',
                  {
                    rotation: '+=360',
                    duration: 0.6,
                    ease: 'joe.inOut',
                    transformOrigin: 'center',
                  },
                  0,
                );
            },
          },
          1,
        )
        .to(
          inputRef.value,
          {
            scale: 0,
            duration: 1,
          },
          5,
        );
      timeline({
        scrollTrigger: {
          trigger: leftSideTimingElRef.value,
          scrub: true,
          start: 'top bottom',
          end: 'bottom 76%',
        },
      }).fromTo(
        contentRef.value,
        {
          x: '-100%',
          rotation: 45,
        },
        {
          x: '0%',
          rotation: 0,
          ease: 'sine.out',
          duration: 1,
        },
        0,
      );
      const modalButtonElements = queryAll(
          '.js-modal-button',
          contentRef.value,
        ),
        modalButtonBgElements = queryAll(
          '.js-modal-button-bg',
          contentRef.value,
        ),
        modalButtonInnerElements = queryAll(
          '.js-modal-button-inner',
          contentRef.value,
        ),
        titleSplit = splitText(query('.js-title', contentRef.value), {
          type: 'chars,words',
        }),
        titleBgSplit = splitText(query('.js-title-bg', contentRef.value), {
          type: 'chars,words',
        }),
        textSplit = splitText(query('.js-text', contentRef.value), {
          type: 'words',
        }),
        eyebrowSplit = splitText(query('.js-eyebrow', contentRef.value), {
          type: 'chars',
        });
      timeline({
        defaults: {
          ease: 'joe.out',
          duration: 0.8,
        },
        scrollTrigger: {
          trigger: contentRef.value,
          start: 'top bottom',
          scrub: true,
          end: 'top -60%',
        },
      })
        .fromTo(
          eyebrowSplit.chars,
          {
            opacity: 0,
          },
          {
            opacity: 1,
            stagger: 0.02,
          },
          0.3,
        )
        .fromTo(
          queryAll('.js-line', contentRef.value),
          {
            scaleX: 0,
            opacity: 0,
          },
          {
            scaleX: 1,
            ease: 'joe.inOut',
            opacity: 1,
            stagger: 0.05,
            duration: 0.4,
          },
          0.3,
        )
        .fromTo(
          titleBgSplit.chars,
          {
            opacity: 0,
          },
          {
            opacity: 1,
            stagger: 0.02,
          },
          0,
        )
        .fromTo(
          titleSplit.chars,
          {
            opacity: 0,
          },
          {
            opacity: 1,
            stagger: 0.02,
          },
          0.15,
        )
        .fromTo(
          textSplit.words,
          {
            opacity: 0,
          },
          {
            opacity: 1,
            stagger: 0.02,
          },
          0.1,
        )
        .fromTo(
          modalButtonElements,
          {
            opacity: 0,
          },
          {
            opacity: 1,
            stagger: 0.04,
          },
          0.3,
        );
      timeline({
        scrollTrigger: {
          trigger: leftSideTimingElRef.value,
          start: 'bottom 76%',
          end: 'bottom 26%',
          toggleActions: 'play none none reverse',
        },
      })
        .fromTo(
          modalButtonElements[0],
          {
            scale: 0,
          },
          {
            scale: 1,
            duration: 0.6,
          },
          0,
        )
        .fromTo(
          modalButtonBgElements[0],
          {
            x: '-101%',
          },
          {
            x: '0%',
            duration: 0.6,
          },
          0.2,
        )
        .fromTo(
          modalButtonInnerElements[0],
          {
            x: '101%',
          },
          {
            x: '0%',
            duration: 0.6,
          },
          0.2,
        );
      const { is } = mediaQueries();
      timeline({
        scrollTrigger: {
          trigger: leftSideHideTimingElRef.value,
          scrub: true,
          start: 'top bottom',
          end: 'bottom bottom',
        },
      }).fromTo(
        contentRef.value,
        {
          opacity: 1,
        },
        {
          x: is('retina').value ? '-150%' : '-100%',
          opacity: 0,
          ease: 'none',
        },
        0,
      );
    };
  responsive(
    ({ upToLg, lg }) => {
      upToLg.add(() => {
        setupMobileMotion();
      });
      lg.add(() => {
        setupDesktopMotion();
      });
    },
    {
      breakpoints: {
        upToLg: '(max-width: 1080px)',
      },
    },
  );
  onResize(async () => {
    const { is } = mediaQueries();
    await nextTick();
    await nextTick();
    await nextTick();
    is('lg').value ? setupDesktopMotion() : setupMobileMotion();
  });
}
