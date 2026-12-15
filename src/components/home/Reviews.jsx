/**
 * File: src/components/home/Reviews.jsx
 * Testimonials carousel: shows 3 quotes at a time (1 on phones), moves to the next 3 every 5 seconds
 * and returns to the first page after the last. Stops while hovered or focused, and for reduced motion.
 * Arrows and dots move it by hand.
 * Used by: pages/Home.jsx
 */
import { useEffect, useRef, useState } from "react";
import { reviews } from "../../data/homeContent.js";

const AUTO_MS = 5000;

export default function Reviews() {
  const trackRef = useRef(null);
  const [page, setPage] = useState(0);
  const [pages, setPages] = useState(1);
  const [perView, setPerView] = useState(3);
  const [paused, setPaused] = useState(false);

  // How many pages fit: cards per view comes from the card width the CSS gives.
  useEffect(() => {
    function measure() {
      const track = trackRef.current;
      if (!track || !track.firstElementChild) return;
      const perView = Math.max(1, Math.round(track.clientWidth / track.firstElementChild.offsetWidth));
      setPerView(perView);
      setPages(Math.ceil(reviews.length / perView));
    }
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  // Scroll the track to the current page.
  useEffect(() => {
    const track = trackRef.current;
    const first = track && track.children[page * perView];
    if (first) track.scrollTo({ left: first.offsetLeft - track.firstElementChild.offsetLeft, behavior: "smooth" });
  }, [page, perView]);

  // Auto advance, looping back to the first page.
  useEffect(() => {
    const still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (paused || still || pages < 2) return undefined;
    const id = setInterval(() => setPage((p) => (p + 1) % pages), AUTO_MS);
    return () => clearInterval(id);
  }, [paused, pages]);

  function go(step) {
    setPage((p) => (p + step + pages) % pages);
  }

  return (
    <section className="hm-section" id="reviews">
      <div className="hm-section-head hm-reviews-head reveal">
        <div>
          <p className="hm-eyebrow">Testimonials</p>
          <h2 className="hm-h2">Loved by traders worldwide</h2>
        </div>
        <div className="hm-reviews-arrows">
          <button type="button" className="btn btn-secondary hm-round" onClick={() => go(-1)} aria-label="Previous reviews">
            <i className="bi bi-arrow-left" aria-hidden="true"></i>
          </button>
          <button type="button" className="btn btn-secondary hm-round" onClick={() => go(1)} aria-label="Next reviews">
            <i className="bi bi-arrow-right" aria-hidden="true"></i>
          </button>
        </div>
      </div>

      <div
        className="hm-reviews"
        ref={trackRef}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
        aria-roledescription="carousel"
        aria-label="Testimonials"
      >
        {reviews.map((r, i) => (
          <figure className="hm-review" key={i}>
            <blockquote>{r.text}</blockquote>
            <figcaption>
              <img src={"/assets/" + r.img} alt="" loading="lazy" />
              {r.name}
            </figcaption>
          </figure>
        ))}
      </div>

      <div className="hm-dots" role="tablist" aria-label="Review pages">
        {Array.from({ length: pages }, (_, i) => (
          <button
            key={i}
            type="button"
            role="tab"
            aria-selected={i === page}
            aria-label={"Page " + (i + 1)}
            className={i === page ? "hm-dot is-active" : "hm-dot"}
            onClick={() => setPage(i)}
          >
            {i === page && !paused && pages > 1 && <span style={{ animationDuration: AUTO_MS + "ms" }}></span>}
          </button>
        ))}
      </div>
    </section>
  );
}
