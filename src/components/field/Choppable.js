import "./Choppable.css";

// Axe damage feedback for something that takes several hits: each hit shakes
// the contents (the wrapper is keyed by hits to replay the animation) and fills
// in one of the damage pips underneath.
export const Choppable = ({ hits = 0, maxHits, children }) => (
  <>
    <div key={hits} className={hits > 0 ? "chopped" : undefined}>
      {children}
    </div>
    {hits > 0 && (
      <div className="chop-pips">
        {Array.from({ length: maxHits }, (_, i) => (
          <span key={i} className={i < hits ? "chop-pip hit" : "chop-pip"} />
        ))}
      </div>
    )}
  </>
);
