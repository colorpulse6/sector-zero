import Link from "next/link";
import CtaButton from "@/components/CtaButton";
import HudSection from "@/components/HudSection";
import { pageMetadata } from "@/lib/seo";
import { GAME_URL } from "@/lib/siteUrls";

export const metadata = pageMetadata({
  title: "How to Build Your Ashfall Colony",
  description:
    "Reach Ashfall in the Sector Zero browser game, fund a Solar Array with salvage, power a Mine and bring the first settlers to your outpost.",
  path: "/guides/ashfall/",
});

export default function AshfallGuidePage() {
  return (
    <>
      <header className="page-grid page-heading news-page">
        <p className="eyebrow">Browser field guide</p>
        <h1>Build your first Ashfall colony.</h1>
        <p className="page-lead">
          A salvage shift pays for building materials and advances the colony by
          one cycle. You can grow an outpost here without winning a fight.
        </p>
      </header>
      <HudSection label="Galaxy Atlas" title="Reach the outpost">
        <div className="reading-copy">
          <p>
            Choose <strong>Begin Galaxy</strong> for a fresh captain or{" "}
            <strong>Continue Galaxy</strong> for a saved captain. In the Galaxy
            Atlas, select Ashfall and choose <strong>Commit Travel</strong>.
            Choose <strong>Acknowledge Arrival</strong> when the journey finishes.
          </p>
          <p>
            At Ashfall, <strong>Manage Colony</strong> opens the settlement ledger.
            Choose <strong>Descend to Colony</strong> when you want to walk the
            outpost and meet the crew.
          </p>
        </div>
      </HudSection>
      <HudSection label="Construction" title="Power the settlement and start the Mine">
        <div className="reading-copy">
          <p>
            In colony management, <strong>Work a Salvage Shift</strong> earns
            40 colony metal and one travel supply. Two shifts from zero metal
            pay the Solar Array’s 80 metal cost. Commission the array, then work
            another shift to finish its one-cycle build.
          </p>
          <p>
            Save 150 metal and a build slot for the Mine. It takes two cycles to
            finish. Once powered, the Mine produces ten metal per cycle. Travel,
            expeditions, surveys and salvage advance the clock. Completed
            structures appear on your next descent.
          </p>
        </div>
      </HudSection>
      <HudSection label="Population" title="Give settlers a reason to stay">
        <div className="reading-copy">
          <p>
            Build a Habitat Module, then a Farm and Water Purifier as funds allow.
            An operational habitat houses ten. When housing is free and happiness
            is above 60, one settler can arrive per world cycle. The{" "}
            <strong>Next Cycle</strong> line explains what is holding up arrivals.
          </p>
          <p>
            Leave a building underway, travel back to the Vanguard, then return
            to Ashfall. Open the ledger to check who arrived and descend to see
            what the crew finished. If you are short on travel supplies, the
            Quartermaster trades one travel supply for 20 colony metal.
          </p>
          <p>
            <Link href="/coming-soon/">Explore the Ashfall colony</Link> or read
            the <Link href="/news/rpg-exploration/">settlement exploration briefing</Link>.
          </p>
          <CtaButton href={GAME_URL} external>Play in browser</CtaButton>
        </div>
      </HudSection>
    </>
  );
}
