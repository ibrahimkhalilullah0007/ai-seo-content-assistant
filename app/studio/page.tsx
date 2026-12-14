import { Suspense } from "react";
import Studio from "@/components/Studio";

// Rendering: static shell with a client island. The page frame builds at
// deploy time, the interactive studio hydrates in the browser, and the
// generation itself streams per request from the route handler.
export const dynamic = "force-static";

export default function StudioPage() {
  return (
    <section className="section">
      <p className="eyebrow">Content studio</p>
      <h1 className="pageTitle">
        Brief it. Generate it. Judge it with numbers.
      </h1>
      <p className="lead narrow">
        One clear main action per screen. Write the brief on the left, review
        the streaming result on the right, then copy what earns its place.
      </p>
      <Suspense fallback={<p className="finePrint">Loading the studio.</p>}>
        <Studio />
      </Suspense>
    </section>
  );
}
