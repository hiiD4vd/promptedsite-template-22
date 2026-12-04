import { useEffect, type RefObject } from 'react';
import { gsap } from 'gsap';

export function useAccordion(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const container = root.current;
    if (!container) return;
    const buttons = [
      ...container.querySelectorAll<HTMLButtonElement>('button'),
    ];
    const panels = buttons.map(
      (button) => button.nextElementSibling as HTMLElement,
    );
    const context = gsap.context(() => {});
    const close = (index: number) => {
      const panel = panels[index];
      buttons[index].setAttribute('aria-expanded', 'false');
      gsap.to(panel, {
        height: 0,
        duration: 0.5,
        overwrite: true,
        onComplete: () => {
          panel.style.display = 'none';
        },
      });
    };
    buttons.forEach((button, index) => {
      const panel = panels[index];
      panel.id = `faq-answer-${index + 1}`;
      button.id = `faq-question-${index + 1}`;
      button.setAttribute('aria-controls', panel.id);
      button.setAttribute('aria-expanded', 'false');
      panel.setAttribute('aria-labelledby', button.id);
      panel.setAttribute('role', 'region');
    });
    const click = (event: MouseEvent) => {
      const button = (event.target as Element).closest('button');
      const index = buttons.indexOf(button as HTMLButtonElement);
      if (index < 0) return;
      context.add(() => {
        if (button!.getAttribute('aria-expanded') === 'true') {
          close(index);
          return;
        }
        buttons.forEach((other, i) => {
          if (i !== index && other.getAttribute('aria-expanded') === 'true')
            close(i);
        });
        button!.setAttribute('aria-expanded', 'true');
        gsap.set(panels[index], {
          display: 'block',
          height: 'auto',
          overflow: 'hidden',
        });
        gsap.from(panels[index], { height: 0, duration: 0.5, overwrite: true });
      });
    };
    container.addEventListener('click', click);
    return () => {
      container.removeEventListener('click', click);
      context.revert();
    };
  }, [root]);
}
