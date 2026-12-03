export default function SiteNavigation() {
  return (
    <>
      <div
        data-navigation="mobile"
        className="container fixed top-0 left-0 pt-16 w-full px-16 z-10 lg:hidden sm:px-48"
        data-scope-navigation=""
      >
        <div
          className="opacity-0 js-fade-mob | shadow | bg-nav border border-[#9C9C9C] rounded-2 p-6 pl-8"
          data-scope-navigation=""
        >
          <div
            className="flex justify-between items-center"
            data-scope-navigation=""
          >
            <a href="/" data-scope-navigation="">
              <svg
                className="js-fade-mob | h-26 w-160 opacity-0"
                data-scope-navigation=""
              >
                <use xlinkHref="/icons.svg#sprite-monument-studio" />
              </svg>
            </a>
            <button
              className="opacity-0 js-fade-mob | inline-flex items-center gap-12 relative h-20"
              data-scope-navigation=""
            >
              <div
                className="overflow-hidden pr-8 -mr-8"
                data-scope-navigation=""
              >
                <div className="relative" data-scope-navigation="">
                  <div
                    className="font-geist text-12 font-500 leading-1 -tracking-2 text-[#212121]"
                    data-scope-navigation=""
                  >
                    {' Menu '}
                  </div>
                  <div
                    className="font-geist text-12 font-500 leading-1 -tracking-2 text-[#212121] absolute top-full h-full"
                    data-scope-navigation=""
                  >
                    {' Close '}
                  </div>
                </div>
              </div>
              <div
                className="bg-[#3B60C5] absolute w-19 h-6 top-1 right-1 scale-x-0 origin-left"
                data-scope-navigation=""
              />
              <div
                className="bg-[#3B60C5] absolute w-19 h-6 top-13 right-1 scale-x-0 origin-right"
                data-scope-navigation=""
              />
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="size-20 relative z-2"
                viewBox="0 0 20 20"
                fill="none"
                data-scope-navigation=""
              >
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M19.375 0C19.7202 0 20 0.279822 20 0.625V19.375C20 19.7202 19.7202 20 19.375 20H0.625C0.279822 20 0 19.7202 0 19.375V0.625C0 0.279822 0.279822 0 0.625 0H19.375ZM1.875 13.75C1.52982 13.75 1.25 14.0298 1.25 14.375V18.125C1.25 18.4702 1.52982 18.75 1.875 18.75H18.125C18.4702 18.75 18.75 18.4702 18.75 18.125V14.375C18.75 14.0298 18.4702 13.75 18.125 13.75H1.875ZM1.875 7.5C1.52982 7.5 1.25 7.77982 1.25 8.125V11.875C1.25 12.2202 1.52982 12.5 1.875 12.5H18.125C18.4702 12.5 18.75 12.2202 18.75 11.875V8.125C18.75 7.77982 18.4702 7.5 18.125 7.5H1.875ZM1.875 1.25C1.52982 1.25 1.25 1.52982 1.25 1.875V5.625C1.25 5.97018 1.52982 6.25 1.875 6.25H18.125C18.4702 6.25 18.75 5.97018 18.75 5.625V1.875C18.75 1.52982 18.4702 1.25 18.125 1.25H1.875Z"
                  fill="#3B60C5"
                  data-scope-navigation=""
                />
              </svg>
            </button>
          </div>
          <div
            className="pointer-events-none h-0 overflow-hidden"
            data-scope-navigation=""
          >
            <div
              className="flex flex-col items-center justify-center pt-90 pb-32"
              data-scope-navigation=""
            >
              <ul
                className="mb-32 font-graphik text-[#373737] text-36 font-500 leading-1.3 -tracking-2 text-center"
                data-scope-navigation=""
              >
                <li data-scope-navigation="">
                  <a
                    className="pointer-events-auto"
                    href="/?section=features"
                    data-scope-navigation=""
                  >
                    {'Features'}
                  </a>
                </li>
                <li data-scope-navigation="">
                  <a
                    className="pointer-events-auto"
                    href="/?section=pricing"
                    data-scope-navigation=""
                  >
                    {'Pricing'}
                  </a>
                </li>
                <li data-scope-navigation="">
                  <a
                    className="pointer-events-auto"
                    href="/?section=faqs"
                    data-scope-navigation=""
                  >
                    {'FAQs'}
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
      <nav
        data-navigation="desktop"
        className="hidden lg:block z-3 top-16 left-1/2 -translate-x-1/2 absolute h-64 rounded-2"
        style={{ width: 'calc(var(--spacing) * 506)' }}
        data-scope-navigation=""
      >
        <svg
          className="absolute inset-0 z-10 pointer-events-none"
          viewBox="0 0 506 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          data-scope-navigation=""
        >
          <rect
            x="0.5"
            y="0.5"
            width="505"
            height="63"
            rx="2"
            stroke="#9C9C9C"
            className="svg"
            data-scope-navigation=""
          />
        </svg>
        <div
          className="opacity-0 absolute size-full inset-0 bg-white rounded-2 flex items-center justify-between pr-8 pl-12"
          data-scope-navigation=""
        >
          <a
            href="/"
            className="flex gap-12 items-center"
            data-scope-navigation=""
          >
            <MonumentMark />
            <svg className="js-fade-lg | h-26 w-160" data-scope-navigation="">
              <use xlinkHref="/icons.svg#sprite-monument-studio" />
            </svg>
          </a>
          <ul
            className="flex gap-24 font-geist font-500 leading-1 -tracking-2 text-[#414141]"
            data-scope-navigation=""
          >
            <li className="js-fade-lg" data-scope-navigation="">
              <a
                className="relative inline-block transform-gpu translate-y-2"
                href="/?section=features"
                data-scope-navigation=""
                data-scope-nav-link=""
              >
                <span
                  className="inline-block overflow-hidden"
                  data-scope-nav-link=""
                >
                  <span
                    className="relative inline-block"
                    data-scope-nav-link=""
                  >
                    <span data-scope-nav-link="">{' Features '}</span>
                    <span
                      className="absolute size-full inset-0 top-full text-[#3B60C5]"
                      data-scope-nav-link=""
                    >
                      {' Features '}
                    </span>
                  </span>
                </span>
                <span
                  className="clip -translate-x-[105%]"
                  data-scope-nav-link=""
                >
                  <span
                    className="underline translate-x-[105%]"
                    data-scope-nav-link=""
                  />
                </span>
              </a>
            </li>
            <li className="js-fade-lg" data-scope-navigation="">
              <a
                className="relative inline-block transform-gpu translate-y-2"
                href="/?section=pricing"
                data-scope-navigation=""
                data-scope-nav-link=""
              >
                <span
                  className="inline-block overflow-hidden"
                  data-scope-nav-link=""
                >
                  <span
                    className="relative inline-block"
                    data-scope-nav-link=""
                  >
                    <span data-scope-nav-link="">{' Pricing '}</span>
                    <span
                      className="absolute size-full inset-0 top-full text-[#3B60C5]"
                      data-scope-nav-link=""
                    >
                      {' Pricing '}
                    </span>
                  </span>
                </span>
                <span
                  className="clip -translate-x-[105%]"
                  data-scope-nav-link=""
                >
                  <span
                    className="underline translate-x-[105%]"
                    data-scope-nav-link=""
                  />
                </span>
              </a>
            </li>
            <li className="js-fade-lg" data-scope-navigation="">
              <a
                className="relative inline-block transform-gpu translate-y-2"
                href="/?section=faqs"
                data-scope-navigation=""
                data-scope-nav-link=""
              >
                <span
                  className="inline-block overflow-hidden"
                  data-scope-nav-link=""
                >
                  <span
                    className="relative inline-block"
                    data-scope-nav-link=""
                  >
                    <span data-scope-nav-link="">{' FAQs '}</span>
                    <span
                      className="absolute size-full inset-0 top-full text-[#3B60C5]"
                      data-scope-nav-link=""
                    >
                      {' FAQs '}
                    </span>
                  </span>
                </span>
                <span
                  className="clip -translate-x-[105%]"
                  data-scope-nav-link=""
                >
                  <span
                    className="underline translate-x-[105%]"
                    data-scope-nav-link=""
                  />
                </span>
              </a>
            </li>
          </ul>
        </div>
      </nav>
      <div
        className="coords | fixed top-37 left-32 z-3 font-architect text-12 leading-1 hidden lg:block tabular-nums transition-colors duration-200"
        data-scope-navigation=""
      >
        <div data-scope-navigation="">
          <span data-scope-navigation="">{'X'}</span>
          {' 0.00'}
        </div>
        <div data-scope-navigation="">
          <span data-scope-navigation="">{'Y'}</span>
          {' 0.00'}
        </div>
      </div>
      <div
        className="email | fixed top-42 right-32 z-3 font-architect text-18 leading-1 hidden lg:block transition-colors duration-200"
        data-scope-navigation=""
      ></div>
    </>
  );
}

function MonumentMark() {
  return (
    <svg
      className="js-fade-lg | size-40"
      viewBox="0 0 40 40"
      fill="none"
      aria-label="Monument Studio"
      data-scope-navigation=""
    >
      <rect width="40" height="40" rx="2" fill="#203A6E" />
      <path
        d="M7 31V9h5.4L20 20.2 27.6 9H33v22h-5.5V18.2L20 29.3l-7.5-11.1V31H7Z"
        fill="#F6EDDA"
      />
    </svg>
  );
}
