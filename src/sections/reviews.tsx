import {
  memo,
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type TouchEvent,
} from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";
import reviewsHands from "../assets/reviews/reviews-hands.webp";
import reviewContactDivider from "../assets/section_divider/Review_Contact_section_divider_pc.webp";
import { EVENT_TESTIMONIALS } from "../data/eventsData";

interface ReviewItem {
  id: string;
  author: string;
  content: string;
  rating: number;
}

interface SwapState {
  key: number;
  direction: 1 | -1;
  flyingReview: ReviewItem;
  underneathReview: ReviewItem;
}

const REVIEWS: ReviewItem[] = EVENT_TESTIMONIALS.map((item, idx) => ({
  id: `testimonial-${idx}`,
  author: item.name,
  content: item.text,
  rating: 5,
}));

const HORIZONTAL_WRIST_MASK =
  "linear-gradient(to right, transparent 0%, black 6%, black 94%, transparent 100%)";
const BOTTOM_WRIST_MASK =
  "linear-gradient(to bottom, black 87%, transparent 100%)";
const LEFT_THUMB_CLIP =
  "polygon(0% 38%, 17.6% 38%, 21.8% 41.5%, 22.5% 44.5%, 22.5% 47%, 21.4% 50.5%, 19.4% 55%, 17.4% 57%, 17.0% 62%, 17.0% 100%, 0% 100%)";
const RIGHT_THUMB_CLIP =
  "polygon(100% 38%, 77.8% 38%, 73.5% 41.5%, 72.7% 44.5%, 72.7% 47%, 73.8% 50.5%, 75.8% 55%, 77.8% 57%, 78.4% 62%, 78.4% 100%, 100% 100%)";

const AUTO_ADVANCE_MS = 5000;
const SWAP_DURATION = 0.82;
const NEXT_TIMES = [0, 0.38, 0.42, 0.72, 0.88, 1];
const PREV_TIMES = [0, 0.4, 0.44, 0.78, 0.9, 1];

function getInitials(name: string): string {
  return name
    .replace(/[^a-zA-Z\s]/g, "")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

const ReviewCardBody = memo(function ReviewCardBody({
  review,
  activeIndex,
  timerResetKey,
  isTimerRunning,
  isTimerPaused,
  reduceMotion,
  interactive = true,
  onPrev,
  onNext,
  onJump,
}: {
  review: ReviewItem;
  activeIndex: number;
  timerResetKey: number;
  isTimerRunning: boolean;
  isTimerPaused: boolean;
  reduceMotion: boolean;
  interactive?: boolean;
  onPrev?: () => void;
  onNext?: () => void;
  onJump?: (idx: number) => void;
}) {
  return (
    <div
      className={`w-full h-full font-card-ui flex flex-col justify-between py-[1.5%] px-[1.5%] ${
        interactive ? "" : "pointer-events-none select-none"
      }`}
    >
      {/* Top Bar: 5 Stars + Counter (padded past top-left quote mark) */}
      <div className="flex items-center justify-between gap-2 pl-[6%] pr-[2%]">
        <div
          className="flex items-center gap-0.5 sm:gap-1"
          aria-label={
            interactive ? `${review.rating} out of 5 stars` : undefined
          }
        >
          {Array.from({ length: review.rating }).map((_, i) => (
            <Star
              key={i}
              className="w-3.5 h-3.5 sm:w-4 sm:h-4 md:w-[18px] md:h-[18px] fill-[#F59E0B] text-[#F59E0B]"
            />
          ))}
        </div>
        <span className="text-[10px] sm:text-xs font-semibold tracking-wider text-royal/65 uppercase">
          {activeIndex + 1} / {REVIEWS.length}
        </span>
      </div>

      {/* Quote Text */}
      <div className="flex-1 flex items-center py-1 sm:py-2 overflow-hidden">
        <p className="text-[12.5px] sm:text-base md:text-lg lg:text-xl xl:text-[22px] font-medium text-royal-dark leading-[1.38] sm:leading-relaxed">
          {review.content}
        </p>
      </div>

      {/* Bottom Bar: Divider + Reviewer + Prev/Next Buttons + Progress + Dots (padded past bottom-right quote mark) */}
      <div className="pr-[8%] flex flex-col gap-1.5 sm:gap-2">
        <div className="w-12 sm:w-20 md:w-24 h-[1.5px] sm:h-[2px] bg-royal/20 rounded-full mb-2 sm:mb-3" />

        <div className="flex items-center justify-between gap-2">
          {/* Reviewer Name */}
          <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
            <div
              aria-hidden="true"
              className="w-7 h-7 sm:w-9 sm:h-9 rounded-xl bg-royal text-beige flex items-center justify-center font-bold text-[10px] sm:text-xs shrink-0 shadow-sm ring-1 ring-royal/20"
            >
              {getInitials(review.author)}
            </div>
            <h3 className="text-xs sm:text-sm md:text-base font-bold text-royal-dark leading-tight truncate">
              {review.author}
            </h3>
          </div>

          {/* Navigation Buttons */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              tabIndex={interactive ? 0 : -1}
              onClick={onPrev}
              className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full bg-white/90 text-royal-dark border border-royal/20 hover:bg-royal hover:text-beige transition-colors shadow-sm active:scale-95 cursor-pointer touch-manipulation focus:outline-none focus-visible:ring-2 focus-visible:ring-royal"
              aria-label="Previous Review"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              tabIndex={interactive ? 0 : -1}
              onClick={onNext}
              className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full bg-white/90 text-royal-dark border border-royal/20 hover:bg-royal hover:text-beige transition-colors shadow-sm active:scale-95 cursor-pointer touch-manipulation focus:outline-none focus-visible:ring-2 focus-visible:ring-royal"
              aria-label="Next Review"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Progress Bar + Pagination Dots */}
        <div className="flex items-center gap-2 sm:gap-3">
          {isTimerRunning && (
            <div
              className="flex-1 h-1 sm:h-1.5 rounded-full bg-royal/15 overflow-hidden"
              title="Auto-advance timer"
            >
              {!reduceMotion && (
                <div
                  key={
                    interactive ? `${activeIndex}-${timerResetKey}` : "static"
                  }
                  className={`h-full w-full bg-royal rounded-full ${
                    interactive ? "animate-review-progress" : ""
                  }`}
                  style={
                    interactive
                      ? {
                          animationPlayState: isTimerPaused
                            ? "paused"
                            : "running",
                        }
                      : { transform: "scaleX(0)" }
                  }
                />
              )}
            </div>
          )}

          <div
            className={`flex items-center gap-0.5 sm:gap-1 shrink-0 ${
              isTimerRunning ? "" : "ml-auto"
            }`}
          >
            {REVIEWS.map((item, index) => (
              <button
                key={item.id}
                type="button"
                tabIndex={interactive ? 0 : -1}
                onClick={() => onJump?.(index)}
                className="p-0.5 sm:p-1 cursor-pointer touch-manipulation focus:outline-none focus-visible:ring-1 focus-visible:ring-royal rounded-full"
                aria-label={`Jump to review ${index + 1}`}
              >
                <span
                  className={`block transition-all duration-300 rounded-full ${
                    index === activeIndex
                      ? "w-4 sm:w-6 h-1.5 sm:h-2 bg-royal"
                      : "w-1.5 sm:w-2 h-1.5 sm:h-2 bg-royal/25 hover:bg-royal/55"
                  }`}
                />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
});

export default function Reviews() {
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { margin: "100px 0px" });
  const reduceMotion = !!useReducedMotion();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [hasManuallyNavigated, setHasManuallyNavigated] = useState(false);
  const [timerResetKey, setTimerResetKey] = useState(0);
  const [swapState, setSwapState] = useState<SwapState | null>(null);

  const swapCounter = useRef(0);
  const touchStartX = useRef(0);
  const touchEndX = useRef(0);
  const remainingMsRef = useRef(AUTO_ADVANCE_MS);
  const startedAtRef = useRef<number | null>(null);

  const isTimerRunning = !hasManuallyNavigated;
  const isTimerPaused = isPaused || !inView;

  const triggerSwap = useCallback(
    (nextIdx: number, dir?: 1 | -1, manual = true) => {
      const normalized = (nextIdx + REVIEWS.length) % REVIEWS.length;
      if (normalized === currentIndex) return;

      const resolvedDir: 1 | -1 = dir ?? (normalized > currentIndex ? 1 : -1);
      const oldReview = REVIEWS[currentIndex];
      const nextReviewItem = REVIEWS[normalized];

      if (manual) {
        setHasManuallyNavigated(true);
      }

      remainingMsRef.current = AUTO_ADVANCE_MS;
      startedAtRef.current = null;
      setCurrentIndex(normalized);
      setTimerResetKey((prev) => prev + 1);

      if (reduceMotion) {
        setSwapState(null);
        return;
      }

      swapCounter.current += 1;
      setSwapState({
        key: swapCounter.current,
        direction: resolvedDir,
        flyingReview: resolvedDir === 1 ? oldReview : nextReviewItem,
        underneathReview: resolvedDir === 1 ? nextReviewItem : oldReview,
      });
    },
    [currentIndex, reduceMotion],
  );

  const nextReview = useCallback(() => {
    triggerSwap(currentIndex + 1, 1, true);
  }, [currentIndex, triggerSwap]);

  const prevReview = useCallback(() => {
    triggerSwap(currentIndex - 1, -1, true);
  }, [currentIndex, triggerSwap]);

  useEffect(() => {
    if (!isTimerRunning || isTimerPaused) {
      if (startedAtRef.current !== null) {
        const elapsed = performance.now() - startedAtRef.current;
        remainingMsRef.current = Math.max(0, remainingMsRef.current - elapsed);
        startedAtRef.current = null;
      }
      return;
    }

    startedAtRef.current = performance.now();
    const timeout = setTimeout(() => {
      triggerSwap(currentIndex + 1, 1, false);
    }, remainingMsRef.current);

    return () => {
      clearTimeout(timeout);
      if (startedAtRef.current !== null) {
        const elapsed = performance.now() - startedAtRef.current;
        remainingMsRef.current = Math.max(0, remainingMsRef.current - elapsed);
        startedAtRef.current = null;
      }
    };
  }, [currentIndex, isTimerPaused, isTimerRunning, timerResetKey, triggerSwap]);

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    touchStartX.current = e.touches[0].clientX;
    touchEndX.current = e.touches[0].clientX;
    setIsPaused(true);
  };

  const handleTouchMove = (e: TouchEvent<HTMLDivElement>) => {
    touchEndX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = () => {
    setIsPaused(false);
    const delta = touchStartX.current - touchEndX.current;
    if (delta > 35) nextReview();
    else if (delta < -35) prevReview();
  };

  const handleTouchCancel = () => {
    setIsPaused(false);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      nextReview();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      prevReview();
    }
  };

  const currentReview = REVIEWS[currentIndex];
  const restingReview =
    swapState && swapState.direction === -1
      ? swapState.underneathReview
      : currentReview;
  const restingIndex =
    swapState && swapState.direction === -1
      ? REVIEWS.findIndex((r) => r.id === swapState.underneathReview.id)
      : currentIndex;
  const flyingIndex = swapState
    ? REVIEWS.findIndex((r) => r.id === swapState.flyingReview.id)
    : currentIndex;

  return (
    <section
      ref={sectionRef}
      id="reviews"
      aria-label="Community Reviews"
      className="w-full sm:min-h-screen bg-beige text-royal-dark flex flex-col justify-start sm:justify-between items-center pt-10 sm:pt-14 pb-0"
    >
      {/* Section Header */}
      <div className="relative z-30 text-center pt-2 px-6 mb-24 sm:mb-20 lg:mb-24">
        <h2 className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-wider uppercase text-royal-dark">
          Reviews
        </h2>
        <div className="w-20 sm:w-24 h-1.5 bg-royal mx-auto mt-2.5 sm:mt-3 rounded-full" />
        <p className="mt-2.5 sm:mt-3 text-[11px] sm:text-sm uppercase tracking-[0.18em] sm:tracking-[0.2em] text-royal-dark/65">
          Voices of Our Growing Community
        </p>
      </div>

      {/* Bottom Unit: Hands Illustration + Section Divider locked together */}
      <div className="w-full sm:mt-auto flex flex-col items-center">
        {/* Hands & Review Card Illustration */}
        <div className="relative z-10 w-full overflow-x-clip flex justify-center mb-3 sm:-mb-[calc(6vw+36px)] md:-mb-[calc(6vw+44px)]">
          <div className="relative shrink-0 min-w-[460px] w-[138vw] sm:min-w-0 sm:w-full sm:max-w-[720px] md:max-w-[820px] lg:max-w-[900px] xl:max-w-[960px] aspect-[1659/948] translate-x-[2.3%]">
            {/* Base Hands + Stack Frame (z-10) */}
            <div
              className="relative z-10 w-full h-full pointer-events-none select-none"
              style={{
                WebkitMaskImage: BOTTOM_WRIST_MASK,
                maskImage: BOTTOM_WRIST_MASK,
              }}
            >
              <img
                src={reviewsHands}
                alt="Illustrated hands holding a community review card"
                loading="lazy"
                decoding="async"
                draggable={false}
                className="w-full h-full block select-none pointer-events-none"
                style={{
                  WebkitMaskImage: HORIZONTAL_WRIST_MASK,
                  maskImage: HORIZONTAL_WRIST_MASK,
                }}
              />
            </div>

            {/* Active / Resting Card Content (z-15) */}
            <div
              role="region"
              aria-roledescription="carousel"
              aria-label="Participant reviews"
              tabIndex={0}
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
              onTouchCancel={handleTouchCancel}
              onKeyDown={handleKeyDown}
              className="absolute z-[15] top-[13%] bottom-[22.5%] left-[23.5%] right-[28%] touch-pan-y outline-none focus-visible:ring-2 focus-visible:ring-royal/50 rounded-2xl"
            >
              <motion.div
                key={`resting-${restingReview.id}`}
                initial={
                  swapState?.direction === 1 && !reduceMotion
                    ? { scale: 0.96, y: 6, opacity: 0.75 }
                    : false
                }
                animate={{ scale: 1, y: 0, opacity: 1 }}
                transition={{
                  duration: 0.65,
                  delay: 0.08,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="w-full h-full will-change-transform"
              >
                <ReviewCardBody
                  review={restingReview}
                  activeIndex={restingIndex}
                  timerResetKey={timerResetKey}
                  isTimerRunning={isTimerRunning}
                  isTimerPaused={isTimerPaused}
                  reduceMotion={reduceMotion}
                  onPrev={prevReview}
                  onNext={nextReview}
                  onJump={(idx) => triggerSwap(idx, undefined, true)}
                />
              </motion.div>
            </div>

            {/* Flying Card Layer: pure GPU transform + opacity (zero boxShadow repaints) */}
            {swapState && (
              <motion.div
                key={swapState.key}
                aria-hidden="true"
                initial={
                  swapState.direction === 1
                    ? {
                        x: "0%",
                        y: "0%",
                        scale: 1,
                        rotate: 0,
                        opacity: 1,
                        zIndex: 25,
                      }
                    : {
                        x: "0%",
                        y: "4%",
                        scale: 0.89,
                        rotate: 0,
                        opacity: 0,
                        zIndex: 5,
                      }
                }
                animate={
                  swapState.direction === 1
                    ? {
                        x: ["0%", "10%", "10%", "-3%", "0%", "0%"],
                        y: ["0%", "-32%", "-32%", "18%", "6%", "2%"],
                        scale: [1, 0.96, 0.95, 0.92, 0.9, 0.89],
                        rotate: [0, 6, 5, -3, -1, 0],
                        opacity: [1, 1, 0.98, 0.75, 0.25, 0],
                        zIndex: [25, 25, 5, 5, 5, 5],
                      }
                    : {
                        x: ["0%", "-8%", "-7%", "0%", "0%", "0%"],
                        y: ["4%", "34%", "36%", "2%", "-1%", "0%"],
                        scale: [0.89, 0.92, 0.94, 0.98, 1, 1],
                        rotate: [0, -5, -4, -0.5, 0.3, 0],
                        opacity: [0, 0.92, 1, 1, 1, 1],
                        zIndex: [5, 5, 25, 25, 25, 25],
                      }
                }
                transition={{
                  duration: SWAP_DURATION,
                  times: swapState.direction === 1 ? NEXT_TIMES : PREV_TIMES,
                  ease:
                    swapState.direction === 1
                      ? ["easeOut", "linear", "easeInOut", "easeOut", "easeOut"]
                      : ["easeOut", "linear", "easeInOut", "easeOut", "easeOut"],
                }}
                onAnimationComplete={() =>
                  setSwapState((cur) =>
                    cur?.key === swapState.key ? null : cur,
                  )
                }
                className="absolute top-[8.76%] bottom-[20.46%] left-[17.12%] right-[21.70%] bg-[#FBEFE6] border-[2.5px] sm:border-[3px] border-[#0A0A0A] pointer-events-none select-none will-change-transform"
                style={{ borderRadius: "11.5% / 17.9%" }}
              >
                {/* GPU-composited shadow layer (animates opacity instead of repainting boxShadow) */}
                <motion.div
                  initial={{ opacity: swapState.direction === 1 ? 0.2 : 0.15 }}
                  animate={{
                    opacity:
                      swapState.direction === 1
                        ? [0.2, 0.9, 0.85, 0.6, 0.25, 0]
                        : [0.15, 0.85, 0.9, 0.6, 0.2, 0],
                  }}
                  transition={{
                    duration: SWAP_DURATION,
                    times: swapState.direction === 1 ? NEXT_TIMES : PREV_TIMES,
                  }}
                  className="absolute inset-0 -z-10 rounded-[inherit] shadow-[0_14px_32px_rgba(10,22,35,0.2)]"
                />
                <div className="w-full h-full pt-[6%] pb-[2.9%] pl-[10.4%] pr-[10.3%]">
                  <ReviewCardBody
                    review={swapState.flyingReview}
                    activeIndex={flyingIndex}
                    timerResetKey={timerResetKey}
                    isTimerRunning={isTimerRunning}
                    isTimerPaused={true}
                    reduceMotion={reduceMotion}
                    interactive={false}
                  />
                </div>
              </motion.div>
            )}

            {/* Foreground Thumbs Overlay (z-30) so flying card slides out from under the thumbs */}
            <div
              aria-hidden="true"
              className="absolute inset-0 z-30 pointer-events-none select-none"
              style={{
                WebkitMaskImage: BOTTOM_WRIST_MASK,
                maskImage: BOTTOM_WRIST_MASK,
              }}
            >
              <img
                src={reviewsHands}
                alt=""
                loading="lazy"
                decoding="async"
                draggable={false}
                className="absolute inset-0 w-full h-full block select-none pointer-events-none"
                style={{
                  clipPath: LEFT_THUMB_CLIP,
                  WebkitMaskImage: HORIZONTAL_WRIST_MASK,
                  maskImage: HORIZONTAL_WRIST_MASK,
                }}
              />
              <img
                src={reviewsHands}
                alt=""
                loading="lazy"
                decoding="async"
                draggable={false}
                className="absolute inset-0 w-full h-full block select-none pointer-events-none"
                style={{
                  clipPath: RIGHT_THUMB_CLIP,
                  WebkitMaskImage: HORIZONTAL_WRIST_MASK,
                  maskImage: HORIZONTAL_WRIST_MASK,
                }}
              />
            </div>
          </div>
        </div>

        {/* Section Divider between Reviews and Contact */}
        <div className="w-full relative z-20 select-none pointer-events-none translate-y-10 sm:translate-y-16 md:translate-y-20 overflow-hidden">
          <img
            src={reviewContactDivider}
            alt="Reviews to Contact Section Divider"
            loading="lazy"
            decoding="async"
            className="w-full h-auto block object-cover object-bottom"
          />
        </div>
      </div>
    </section>
  );
}
