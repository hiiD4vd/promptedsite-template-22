import { elementRef, ref, responsive, animation } from './runtime';
export function mountFaqSection() {
  const introTimingElRef = elementRef('introTimingEl', 'FaqSection'),
    bgElRef = elementRef('bgEl', 'FaqSection'),
    i = ref([]);
  responsive(
    ({ upToLg, lg }) => {
      upToLg.add(() => {
        const { timeline } = animation();
        timeline({
          scrollTrigger: {
            trigger: introTimingElRef.value,
            scrub: true,
            start: 'top bottom',
            end: 'top top',
          },
        }).fromTo(
          bgElRef.value,
          {
            rotation: 4,
          },
          {
            rotation: 0,
            ease: 'none',
          },
        );
      });
      lg.add(() => {
        const { timeline } = animation();
        timeline({
          scrollTrigger: {
            trigger: introTimingElRef.value,
            scrub: 1.1,
            start: 'top bottom',
            end: 'bottom -5%',
          },
        }).fromTo(
          bgElRef.value,
          {
            rotation: 8,
          },
          {
            rotation: -8,
            ease: 'none',
          },
        );
      });
    },
    {
      breakpoints: {
        upToLg: '(max-width: 1080px)',
      },
    },
  );
}
