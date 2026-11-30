import Image from "next/image";
import { GAME_MODES } from "@/data/modes";
import { GAME_URL } from "@/lib/siteUrls";
import { withBasePath } from "@/lib/basePath";
import HudSection from "@/components/HudSection";
import ModeCard from "@/components/ModeCard";
import CtaButton from "@/components/CtaButton";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "About the Frontier",
  description:
    "Learn the story of Sector Zero, the UEC Vanguard, the Kepler Exodus, and the persistent frontier beyond the original campaign.",
  path: "/about/",
});

export default function AboutPage() {
  return (
    <>
      <section className="page-hero" aria-labelledby="about-title">
        <Image
          src={withBasePath("/images/backgrounds/sector-zero-key-art.webp")}
          alt="Illustrative key art of a starship flying above a planet in Sector Zero"
          fill
          priority
          sizes="100vw"
          className="hero-art"
        />
        <div className="hero-shade" />
        <div className="page-grid">
          <p className="eyebrow">The story so far</p>
          <h1 id="about-title">
            Forty-seven ships.
            <br />
            One unanswered signal.
          </h1>
          <p className="page-lead">
            You are the last pilot of Sector Zero. The UEC Vanguard is your way
            in. The truth is waiting on the other side.
          </p>
        </div>
      </section>
      <HudSection label="2535 · The Kepler Exodus" title="They never arrived.">
        <div className="story-layout">
          <div className="reading-copy">
            <p>
              In 2535, forty-seven colony ships launched toward the edge of
              known space. The Kepler Exodus: humanity&apos;s boldest leap. Two
              million souls chasing a new home.
            </p>
            <p>
              The region was sealed off and renamed Sector Zero. For 312 years,
              no one went in. Then a signal started broadcasting from inside.
            </p>
            <p>
              Commander Voss, Lieutenant Reyes, and Doc Kael are the crew of the
              UEC Vanguard, sent to investigate. Their story anchors a persistent
              frontier of journeys, settlements and dangerous work. The original
              40-mission campaign remains available through Legacy Campaign.
            </p>
            <details className="story-spoilers">
              <summary>Reveal story spoilers</summary>
              <div>
                <p>
                  The Hollow are evolved humans: descendants of the Kepler
                  colonists, merged into a collective consciousness over
                  centuries of isolation.
                </p>
                <p>
                  The original campaign offers a choice: destroy the Hollow Mind
                  or merge with it. The evolving galaxy is intended to continue
                  beyond its opening story, with the final transformation optional.
                </p>
              </div>
            </details>
          </div>
          <aside className="mission-facts" aria-label="Game at a glance">
            <p className="eyebrow">The current direction</p>
            <dl>
              <div>
                <dt>First reference world</dt>
                <dd>Ashfall</dd>
              </div>
              <div>
                <dt>Legacy missions</dt>
                <dd>40</dd>
              </div>
              <div>
                <dt>Progress</dt>
                <dd>Saved locally</dd>
              </div>
            </dl>
            <CtaButton
              href={GAME_URL}
              external
            >
              Begin your mission
            </CtaButton>
          </aside>
        </div>
      </HudSection>
      <HudSection
        label="The gameplay"
        title="Adapt to every encounter."
        className="bordered-section"
      >
        <div className="modes-grid">
          {GAME_MODES.map((mode) => (
            <ModeCard key={mode.id} mode={mode} />
          ))}
        </div>
      </HudSection>
      <HudSection
        label="An independent game"
        title="Made for the browser."
        className="bordered-section"
      >
        <div className="reading-copy">
          <p>
            Sector Zero is built by{" "}
            <a
              href="https://nichalasbarnes.com/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Nic Barnes
            </a>
            , using HTML5 Canvas, TypeScript, React, and Next.js.
          </p>
          <p>
            Follow the game’s development, explore the source, or jump straight
            into the pilot’s seat.
          </p>
          <CtaButton
            href="https://github.com/colorpulse6/sector-zero"
            external
            secondary
          >
            Explore the source
          </CtaButton>
        </div>
      </HudSection>
    </>
  );
}
