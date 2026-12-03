export type DemoId = 'library' | 'motion' | 'workflow' | 'source' | 'details';

const demos = {
  library: {
    title: 'Prompt Library',
    steps: [
      'Browse 545 motion prompts and their video previews.',
      'Choose a direction and sign in to copy the prompt.',
      'Paste it into your AI coding tool and customize it.',
    ],
  },
  motion: {
    title: 'Cinematic Motion',
    steps: [
      'Preview the movement before you start building.',
      'Choose the composition, pacing, and interaction that fit your brief.',
      'Use the prompt to bring that direction into your own website.',
    ],
  },
  workflow: {
    title: 'Ready-to-Use Prompts',
    steps: [
      'Sign in and copy a complete motion prompt.',
      'Paste it into your preferred AI coding tool.',
      'Replace the copy and branding, then refine the result.',
    ],
  },
  source: {
    title: 'Full Source Included',
    steps: [
      'Unlock premium prompts with one Lifetime purchase.',
      'Download the source code included with the prompt.',
      'Edit the components and interactions in your own project.',
    ],
  },
  details: {
    title: 'Motion Details',
    steps: [
      'Explore animation, background, and interaction previews.',
      'Choose a motion detail that complements your website.',
      'Customize the implementation for your own visual direction.',
    ],
  },
} as const;

function HandDrawnRule() {
  return (
    <svg viewBox="0 0 325 5" className="origin-left" aria-hidden="true">
      <path
        d="M323.81 1.93c-.93-.07-5.82-.05-13.08-.03H14.2c-2-.04-6.87-.02-13.52 0-1.1 0-4.44-.14-3.82.62.14.19.48.31.82.31h322.81c1.9 0 1.49-.86.14-.91Z"
        fill="#5b5b5b"
      />
    </svg>
  );
}

export default function DemoContent({ id }: { id: DemoId }) {
  const demo = demos[id];
  return (
    <>
      <div className="mb-16 tracking-2 leading-0.9 text-24 text-[#5B5B5B] font-architect inline-block">
        <HandDrawnRule />
        feature overview
        <HandDrawnRule />
      </div>
      <h2 className="text-64 lg:text-102 font-f37 font-500 leading-0.9 text-black mb-24">
        {demo.title}
      </h2>
      <ol className="font-graphik list-decimal list-outside ml-22 text-18 text-[#636363] -tracking-3 leading-1.15 mb-24">
        {demo.steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
      <div
        data-demo-placeholder
        className="aspect-[1920/1080] mb-24"
        aria-hidden="true"
      />
    </>
  );
}
