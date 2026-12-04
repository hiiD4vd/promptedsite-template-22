import {
  elementRef,
  animation,
  mediaQueries,
  emitSceneEvent,
  onReady,
  onResize,
} from './runtime';
export function mountOpenLetterSection() {
  const introTimingElRef = elementRef('introTimingEl', 'OpenLetterSection'),
    envelopeStickyRef = elementRef('envelopeSticky', 'OpenLetterSection'),
    envelopeRef = elementRef('envelope', 'OpenLetterSection'),
    topRef = elementRef('top', 'OpenLetterSection'),
    paperRef = elementRef('paper', 'OpenLetterSection'),
    envelopeTransformRef = elementRef('envelopeTransform', 'OpenLetterSection'),
    eyebrowRef = elementRef('eyebrow', 'OpenLetterSection'),
    titleRef = elementRef('title', 'OpenLetterSection'),
    titleBgRef = elementRef('titleBg', 'OpenLetterSection'),
    headerRef = elementRef('header', 'OpenLetterSection'),
    r = () => {
      const { timeline, scrollTrigger, splitText, ctx } = animation(),
        { is } = mediaQueries();
      timeline({
        scrollTrigger: {
          trigger: introTimingElRef.value,
          scrub: true,
          start: 'top bottom',
          end: 'bottom bottom',
          onUpdate: (U) => {
            emitSceneEvent('cubesProgress', U.progress);
          },
          onEnter: () => {
            emitSceneEvent('cubesStart', 1);
          },
          onLeave: () => {
            emitSceneEvent('cubesComplete', 1);
            emitSceneEvent('header:white');
          },
          onEnterBack: () => {
            emitSceneEvent('cubesStart', -1);
            emitSceneEvent('header:dark');
          },
          onLeaveBack: () => {
            emitSceneEvent('cubesComplete', -1);
          },
        },
      });
      const height = envelopeRef.value.getBoundingClientRect().height;
      scrollTrigger(envelopeStickyRef.value, {
        trigger: envelopeStickyRef.value,
        start: `top bottom-=${height * (is('lg').value ? 0.4 : 0.5)}`,
        end: 'top -80%',
        pin: envelopeRef.value,
      });
      timeline({
        scrollTrigger: {
          trigger: envelopeStickyRef.value,
          scrub: true,
          start: `top bottom-=${height * 0.2}`,
          end: `bottom bottom+=${height * 0.3}`,
        },
      })
        .from(topRef.value, {
          rotateX: -180,
          ease: 'joe.out',
          duration: 1,
        })
        .fromTo(
          paperRef.value,
          {
            y: '101%',
          },
          {
            y: '1%',
            ease: 'joe.out',
            duration: 1,
          },
          0.18,
        )
        .call(() => {}, null, 1.5);
      const k = splitText(eyebrowRef, {
          type: 'chars, words',
        }),
        E = splitText(titleRef, {
          type: 'chars,words',
        }),
        D = splitText(titleBgRef, {
          type: 'chars,words',
        });
      timeline({
        scrollTrigger: {
          trigger: envelopeStickyRef.value,
          scrub: true,
          start: is('lg').value ? 'top bottom' : 'top 60%',
          end: 'top 20%',
        },
      })
        .set(headerRef.value, {
          autoAlpha: 1,
        })
        .fromTo(
          k.chars,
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
          D.chars,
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
          E.chars,
          {
            opacity: 0,
          },
          {
            opacity: 1,
            stagger: 0.02,
          },
          0.2,
        );
      timeline({
        scrollTrigger: {
          trigger: envelopeStickyRef.value,
          scrub: true,
          start: 'top -80%',
          end: 'bottom 20%',
        },
      })
        .to(
          envelopeTransformRef.value,
          {
            y: '80%',
            ease: 'none',
            duration: 1,
          },
          0,
        )
        .to(
          headerRef.value,
          {
            autoAlpha: 0,
            duration: 0.1,
          },
          is('retina').value ? 0.1 : 0.3,
        )
        .to(
          paperRef.value,
          {
            y: '-400%',
            rotation: -6,
            ease: 'none',
            duration: 1,
          },
          0,
        )
        .to(
          envelopeTransformRef.value,
          {
            autoAlpha: 0,
            duration: 0.1,
          },
          0.9,
        );
    };
  onReady(() => {
    const { set } = animation();
    set(headerRef, {
      autoAlpha: 0,
    });
    r();
  });
  onResize(() => {});
}
