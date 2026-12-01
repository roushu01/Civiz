import React, { useState, useEffect } from "react";
import SliderModule from "react-slick";

import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

// Some bundlers expose react-slick as { default: Slider }, others directly.
const Slider = SliderModule.default || SliderModule;

/*
  Put your real photos in the /public/images folder (or use full URLs).
  Example: public/images/damaged-road-1.jpg  ->  img: "/images/damaged-road-1.jpg"
  If an image is missing or fails to load, a coloured placeholder is shown instead.
*/
const feedbacks = [
  {
    id: 1,
    name: "Ramesh Kumar",
    area: "Kankarbagh",
    issue: "Damaged road",
    img: "/images/damaged-road-1.jpg",
    feedback:
      "The road outside our lane had deep potholes and two bike riders fell in one week. It was patched and levelled within 3 days of my complaint.",
    resolved: "Fixed in 3 days",
    tone: "bg-amber-100 text-amber-800",
    fallback: "bg-amber-200",
  },
  {
    id: 2,
    name: "Sunita Devi",
    area: "Digha Ghat",
    issue: "Dirty river",
    img: "/images/dirty-river-1.jpg",
    feedback:
      "Garbage and plastic were piling up at the riverbank and the smell was unbearable. A cleanup team came in two days and put bins along the ghat.",
    resolved: "Fixed in 2 days",
    tone: "bg-sky-100 text-sky-800",
    fallback: "bg-sky-200",
  },
  {
    id: 3,
    name: "Anil Singh",
    area: "Boring Road",
    issue: "Unmanaged market",
    img: "/images/market-1.jpg",
    feedback:
      "Carts blocked the whole market road and nobody could walk through. Vending zones were marked and the road was cleared in just 4 days.",
    resolved: "Fixed in 4 days",
    tone: "bg-emerald-100 text-emerald-800",
    fallback: "bg-emerald-200",
  },
  {
    id: 4,
    name: "Priya Sharma",
    area: "Rajendra Nagar",
    issue: "Damaged road",
    img: "/images/damaged-road-2.jpg",
    feedback:
      "Rain had washed away half of our main road. Repair work started the next day and finished in 2 days.",
    resolved: "Fixed in 2 days",
    tone: "bg-amber-100 text-amber-800",
    fallback: "bg-amber-200",
  },
  {
    id: 5,
    name: "Mohammad Arif",
    area: "Gai Ghat",
    issue: "Dirty river",
    img: "/images/dirty-river-2.jpg",
    feedback:
      "Drain water was flowing straight into the river near our colony. They blocked the outlet and cleaned the stretch within 5 days.",
    resolved: "Fixed in 5 days",
    tone: "bg-sky-100 text-sky-800",
    fallback: "bg-sky-200",
  },
  {
    id: 6,
    name: "Kavita Verma",
    area: "Patna City Market",
    issue: "Unmanaged market",
    img: "/images/market-2.jpg",
    feedback:
      "Waste from the vegetable market was left on the road every evening. Now there is a fixed collection time and the market stays clean.",
    resolved: "Fixed in 3 days",
    tone: "bg-emerald-100 text-emerald-800",
    fallback: "bg-emerald-200",
  },
];

const initials = (name) =>
  name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2);

// Shows the photo; if it can't load, shows a coloured block with the issue name.
function SituationImage({ src, alt, issue, fallback }) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex h-52 sm:h-44 w-full items-center justify-center ${fallback} text-slate-700 font-medium`}
      >
        {issue}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className="h-52 sm:h-44 w-full object-cover"
    />
  );
}

// true on phone-sized screens (under 640px)
function useIsMobile() {
  const query = "(max-width: 639px)";
  const [isMobile, setIsMobile] = useState(
    typeof window !== "undefined" && window.matchMedia(query).matches
  );

  useEffect(() => {
    const mql = window.matchMedia(query);
    const onChange = (e) => setIsMobile(e.matches);
    setIsMobile(mql.matches);
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  return isMobile;
}

export function Crousel() {
  const isMobile = useIsMobile();

  const settings = {
    dots: true,
    infinite: true,
    slidesToShow: isMobile ? 1 : 4, // phone: exactly one card
    slidesToScroll: 1,
    autoplay: !isMobile, // phone: moves only when the user swipes
    autoplaySpeed: 3500,
    speed: 900,
    cssEase: "cubic-bezier(0.22, 1, 0.36, 1)",
    pauseOnHover: true,
    swipeToSlide: true,
    arrows: false,
    useTransform: true,
    // No breakpoints on phones, so nothing can override the single card
    responsive: isMobile
      ? []
      : [
          { breakpoint: 1200, settings: { slidesToShow: 3 } },
          { breakpoint: 900, settings: { slidesToShow: 2 } },
        ],
  };

  return (
    <section className="w-full max-w-7xl mx-auto px-4 py-8 md:py-10 overflow-hidden">
      {/* Makes every card the same height, so the slider doesn't jump on phones */}
      <style>{`
        .slick-list { overflow: hidden; }
        .slick-track { display: flex !important; }
        .slick-slide { height: auto !important; }
        .slick-slide > div { height: 100%; }
      `}</style>
      <div className="text-center mb-8 md:mb-10">
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-slate-900">
          Complaints raised, problems solved
        </h2>
        <p className="mt-3 text-sm sm:text-base text-slate-600 max-w-xl mx-auto">
          Citizens share the problem they reported — a broken road, a dirty
          river, a messy market — and how quickly it was fixed.
        </p>
      </div>

      <div className="pb-8">
        <Slider key={isMobile ? "mobile" : "desktop"} {...settings}>
          {feedbacks.map((item) => (
            <div key={item.id} className="px-2 py-2">
              <article className="h-full flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="relative">
                  <SituationImage
                    src={item.img}
                    alt={`${item.issue} reported in ${item.area}`}
                    issue={item.issue}
                    fallback={item.fallback}
                  />
                  <span
                    className={`absolute left-3 top-3 rounded-full px-3 py-1 text-sm font-medium ${item.tone}`}
                  >
                    {item.issue}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <p className="flex-1 text-sm text-slate-700 leading-relaxed min-h-[110px]">
                    “{item.feedback}”
                  </p>

                  <p className="mt-4 text-sm font-semibold text-emerald-700">
                    {item.resolved}
                  </p>

                  <div className="mt-3 flex items-center gap-3 border-t border-slate-100 pt-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-900 text-sm font-semibold text-white">
                      {initials(item.name)}
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900 leading-tight">
                        {item.name}
                      </p>
                      <p className="text-sm text-slate-500">{item.area}</p>
                    </div>
                  </div>
                </div>
              </article>
            </div>
          ))}
        </Slider>
      </div>
    </section>
  );
}

export default Crousel;
