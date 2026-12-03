export default function HeroSection() {
  return (
    <>
      <div className="h-dvh hidden lg:flex items-center justify-center" />
      <div>
        <div className="bg-grid pointer-events-none pt-96 lg:pt-128 pb-80 lg:pb-64 lg:bg-none! lg:bg-transparent! lg:fixed lg:z-2 lg:inset-0 lg:h-full">
          <span
            className="pagetitle-left-mob -rotate-4 font-architect leading-0.9 text-24 text-[#8B8B8B] inline-block lg:hidden ml-16 opacity-0"
            aria-hidden="true"
          >
            {' motion-first '}
            <svg
              xmlns="http://www.w3.org/2000/svg"
              data-name="Layer 1"
              viewBox="0 0 325 5"
              className="pagetitle-line-mob origin-left"
            >
              <path
                d="M323.81 1.93c-.93-.07-5.82-.05-13.08-.03-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.23 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.23 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.22 0-2-.04-6.87-.02-13.52 0-1.1 0-4.44-.14-3.82.62.14.19.48.31.82.31h322.81c1.9 0 1.49-.86.14-.91Z"
                fill="#5b5b5b"
              />
            </svg>
          </span>
          <h1
            data-motion-ref="HeroSection.title"
            className="opacity-0 | text-center text-64 sm:text-72 lg:text-148 font-f37 title text-black font-500 relative leading-0.9 mx-26 sm:mx-56 md:mx-96 lg:w-1280 lg:mx-auto no-kern"
          >
            <span className="sr-only">
              {'Premium websites, one prompt away.'}
            </span>
            <span
              className="pagetitle-bg | block leading-0.9 text-transparent text-stroke-1 text-stroke-black"
              aria-hidden="true"
            >
              {'Premium websites, one prompt away.'}
            </span>
            <span
              className="pagetitle-fill | block leading-0.9 text-black inset-0 size-full absolute"
              aria-hidden="true"
            >
              {'Premium websites, one prompt away.'}
            </span>
            <span className="pagetitle-left absolute top-64 left-0 -rotate-4 font-architect leading-0.9 text-24 text-[#8B8B8B] hidden lg:block">
              {' motion-first '}
              <svg
                xmlns="http://www.w3.org/2000/svg"
                data-name="Layer 1"
                viewBox="0 0 325 5"
                className="pagetitle-line origin-left"
              >
                <path
                  d="M323.81 1.93c-.93-.07-5.82-.05-13.08-.03-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.23 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.23 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.22 0-1.87-.03-6.24-.02-12.22 0-2-.04-6.87-.02-13.52 0-1.1 0-4.44-.14-3.82.62.14.19.48.31.82.31h322.81c1.9 0 1.49-.86.14-.91Z"
                  fill="#5b5b5b"
                />
              </svg>
            </span>
            <span className="pagetitle-right absolute -bottom-64 lg:bottom-32 -right-16 lg:-right-64 -rotate-4 font-architect leading-0.9 text-24 text-[#8B8B8B]">
              <span className="font-symbols inline-block -translate-y-6 absolute -left-4 top-2 rotate-210 lg:-rotate-2">
                {'K'}
              </span>
              <span className="inline-block">
                <div className="pagetitle-right-line origin-center transform-gpu w-full h-px bg-[#5b5b5b]" />
                {' not '}
                <div className="pagetitle-right-line origin-center transform-gpu w-full h-px bg-[#5b5b5b]" />
              </span>
              <div>{'software'}</div>
            </span>
          </h1>
        </div>
      </div>
      <div data-motion-ref="HeroSection.intro" className="h-[100dvh]" />
    </>
  );
}
