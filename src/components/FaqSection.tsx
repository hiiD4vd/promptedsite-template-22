import { faqItems } from '../content/faq';
import { useRef, Fragment } from 'react';
import { useAccordion } from '../hooks/useAccordion';
export default function FaqSection() {
  const root = useRef(null);
  useAccordion(root);
  return (
    <>
      <section ref={root} id="faqs" data-scope-faq="">
        <div
          data-motion-ref="FaqSection.introTimingEl"
          className="-mx-24 -mt-80 lg:-mt-320 relative z-2"
          data-scope-faq=""
        >
          <div
            data-motion-ref="FaqSection.bgEl"
            className="origin-top-left -mb-128 -mx-128 relative"
            data-scope-faq=""
          >
            <h2
              className="absolute top-0 -translate-y-[calc(100%-2px)] left-320 lg:left-512 h-32 w-152 lg:h-56 lg:w-296 flex items-center justify-center"
              data-scope-faq=""
            >
              <svg
                id="Layer_2"
                viewBox="0 0 296.86 55.23"
                className="tab absolute size-full inset-0"
                data-scope-faq=""
              >
                <defs data-scope-faq="">
                  <pattern
                    id="faqsBg"
                    patternUnits="userSpaceOnUse"
                    width="296"
                    height="55"
                    data-scope-faq=""
                  >
                    <image
                      href="/images/faqs.jpg"
                      x="0"
                      y="0"
                      width="296"
                      height="300"
                      preserveAspectRatio="xMidYMid slice"
                      data-scope-faq=""
                    />
                  </pattern>
                </defs>
                <path
                  fill="url(#faqsBg)"
                  d="M.68,55.09c18,0,33.61-11.42,37.64-27.55h.01C42.39,11.43,58,0,75.98,0h145.6c18,0,33.61,11.42,37.64,27.55,4.05,16.12,19.66,27.55,37.64,27.55L0,55.23"
                  data-scope-faq=""
                />
              </svg>
              <span
                className="relative z-1 font-geist tracking-5 uppercase font-500 text-12 lg:text-16"
                data-scope-faq=""
              >
                {'FAQs'}
              </span>
            </h2>
            <div
              className="content | pt-80 lg:pt-256 pb-148 lg:pb-256 px-168 relative z-2 flex justify-center"
              data-scope-faq=""
            >
              <div
                className="flex-grid lg:w-10/12 xxlg:w-8/12"
                data-scope-faq=""
              >
                <div
                  className="w-full lg:w-4/10 mb-48 lg:mb-0"
                  data-scope-faq=""
                >
                  <div className="mb-16 -rotate-2" data-scope-faq="">
                    <span
                      className="font-architect text-24 leading-0.9 tracking-2 inline-block"
                      data-scope-faq=""
                    >
                      <div
                        className="origin-center transform-gpu w-full h-px bg-[#5b5b5b]"
                        data-scope-faq=""
                      />
                      {' Need a prompt? '}
                      <div
                        className="origin-center transform-gpu w-full h-px bg-[#5b5b5b]"
                        data-scope-faq=""
                      />
                    </span>
                  </div>
                  <h3
                    className="font-f37 text-56 lg:text-102 leading-0.9 mb-36"
                    data-scope-faq=""
                  >
                    {' Everything you need to know '}
                  </h3>
                  <a
                    aria-disabled="true"
                    rel="noopener noreferrer"
                    className="js-modal-button | button-paper | h-48 inline-flex overflow-clip cursor-pointer bg-[#FDF8F0] text-[#212121] p-6 rounded-4 relative w-244"
                    data-scope-faq=""
                    data-scope-faq-button=""
                  >
                    <div
                      className="absolute inset-[-1%] size-[102%] z-0 scale-0 origin-bottom rounded-4 bg-[#EC633D]"
                      data-scope-faq-button=""
                    />
                    <div
                      className="h-full w-36 shrink-0 flex items-center justify-center z-1 relative"
                      data-scope-faq-button=""
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="37"
                        height="37"
                        viewBox="0 0 37 37"
                        fill="none"
                        className="size-36"
                        data-scope-faq-button=""
                      >
                        <rect
                          width="37"
                          height="37"
                          rx="2"
                          fill="#EC633D"
                          data-scope-faq-button=""
                        />
                        <rect
                          width="37"
                          height="37"
                          rx="2"
                          fill="#3B60C5"
                          className="opacity-0"
                          data-scope-faq-button=""
                        />
                        <path
                          d="M21 25L27 19L21 13"
                          stroke="#EADFC9"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          data-scope-faq-button=""
                        />
                        <g data-scope-faq-button="">
                          <circle
                            cx="4"
                            cy="19"
                            r="1"
                            fill="#D9D9D9"
                            fillOpacity="0"
                            data-scope-faq-button=""
                          />
                          <circle
                            cx="8"
                            cy="19"
                            r="1"
                            fill="#D9D9D9"
                            fillOpacity="0.2"
                            data-scope-faq-button=""
                          />
                          <circle
                            cx="12"
                            cy="19"
                            r="1"
                            fill="#D9D9D9"
                            fillOpacity="0.4"
                            data-scope-faq-button=""
                          />
                          <circle
                            cx="16"
                            cy="19"
                            r="1"
                            fill="#D9D9D9"
                            fillOpacity="0.6"
                            data-scope-faq-button=""
                          />
                          <circle
                            cx="20"
                            cy="19"
                            r="1"
                            fill="#D9D9D9"
                            data-scope-faq-button=""
                          />
                        </g>
                      </svg>
                      <svg
                        width="37"
                        height="37"
                        viewBox="0 0 37 37"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                        className="scale-0 size-36 inset-0 absolute"
                        data-scope-faq-button=""
                      >
                        <path
                          d="M21 25L27 19L21 13"
                          stroke="#EADFC9"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          data-scope-faq-button=""
                        />
                      </svg>
                    </div>
                    <div
                      className="font-geist text-16 font-500 -tracking-2 leading-1 flex w-full items-center justify-center relative z-1 h-full"
                      data-scope-faq-button=""
                    >
                      <div
                        className="w-full text-center"
                        data-scope-faq-button=""
                      >
                        Browse prompts
                      </div>
                      <div
                        className="absolute top-[120%] w-full text-center text-white"
                        data-scope-faq-button=""
                      >
                        Browse prompts
                      </div>
                    </div>
                  </a>
                </div>
                <div className="w-full lg:w-5/9 lg:mt-64" data-scope-faq="">
                  {faqItems.map((item, index) => (
                    <Fragment key={item.question}>
                      <button
                        className="border-b border-dashed border-[#313131] py-10 lg:py-22 w-full font-graphik text-12 lg:text-24 -tracking-2 leading-1.2 font-500 flex justify-between gap-16 items-center text-left cursor-pointer"
                        data-scope-faq=""
                      >
                        {item.question}
                        <span
                          className="accordion-button rounded-2"
                          data-scope-faq=""
                        >
                          <svg
                            className="w-12 h-10 ease-joe.out transition-transform duration-500"
                            data-scope-faq=""
                          >
                            <use xlinkHref="/icons.svg#sprite-chevron" />
                          </svg>
                        </span>
                      </button>
                      <div
                        className="text-16 font-graphik leading-1.4 -tracking-2"
                        data-scope-faq=""
                        style={{
                          display: 'none',
                        }}
                      >
                        <p
                          className="pt-16 lg:pt-22 font-graphik leading-1.4 -tracking-2"
                          data-scope-faq=""
                        >
                          {item.answer}
                        </p>
                      </div>
                    </Fragment>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
