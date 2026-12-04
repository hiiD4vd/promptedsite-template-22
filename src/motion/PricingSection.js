import {
  elementRef,
  ref,
  animation,
  emitSceneEvent,
  responsive,
  browserLinks,
} from './runtime';
export function mountPricingSection() {
  const introTimingElRef = elementRef('introTimingEl', 'PricingSection'),
    bgElRef = elementRef('bgEl', 'PricingSection'),
    card1Ref = elementRef('card1', 'PricingSection'),
    card2Ref = elementRef('card2', 'PricingSection'),
    card3Ref = elementRef('card3', 'PricingSection'),
    n = ref(false),
    setupMobileMotion = () => {
      const { timeline } = animation();
      timeline({
        scrollTrigger: {
          trigger: introTimingElRef.value,
          scrub: true,
          start: 'top bottom',
          end: 'top top-=10%',
          onLeave: () => {
            emitSceneEvent('letterStop');
          },
          onEnterBack: () => {
            emitSceneEvent('letterStart');
          },
        },
      });
      timeline({
        scrollTrigger: {
          trigger: introTimingElRef.value,
          scrub: 1.2,
          start: 'top bottom',
          end: 'top 5%',
          onLeave: () => {
            emitSceneEvent('header:dark');
          },
          onEnterBack: () => {
            emitSceneEvent('header:white');
          },
        },
      }).from(bgElRef.value, {
        rotation: -4,
        ease: 'none',
      });
    },
    setupDesktopMotion = () => {
      const { timeline } = animation();
      timeline({
        scrollTrigger: {
          trigger: introTimingElRef.value,
          scrub: true,
          start: 'top bottom',
          end: 'top top-=10%',
          onLeave: () => {
            emitSceneEvent('letterStop');
          },
          onEnterBack: () => {
            emitSceneEvent('letterStart');
          },
        },
      });
      timeline({
        scrollTrigger: {
          trigger: introTimingElRef.value,
          scrub: 1.2,
          start: 'top bottom',
          end: 'top 5%',
          onLeave: () => {
            emitSceneEvent('header:dark');
          },
          onEnterBack: () => {
            emitSceneEvent('header:white');
          },
        },
      }).from(bgElRef.value, {
        rotation: -10,
        ease: 'none',
      });
      timeline({
        scrollTrigger: {
          trigger: introTimingElRef.value,
          scrub: 1.2,
          start: 'top 90%',
          end: 'top -10%',
        },
      })
        .from(
          card1Ref.value,
          {
            rotation: -30,
            y: '80%',
            stagger: 0.05,
            ease: 'joe.inOut',
          },
          0,
        )
        .from(
          card2Ref.value,
          {
            rotation: -20,
            y: '80%',
            stagger: 0.05,
            ease: 'joe.inOut',
          },
          0.05,
        )
        .from(
          card3Ref.value,
          {
            rotation: -10,
            y: '80%',
            stagger: 0.05,
            ease: 'joe.inOut',
          },
          0.1,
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
}
