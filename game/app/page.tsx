import type { Metadata } from "next";
import Game from "./components/Game";
import { GAME_JSON_LD, GAME_URL, SHARED_OPEN_GRAPH } from "./seo";

export const metadata: Metadata = {
  alternates: {
    canonical: GAME_URL,
  },
  openGraph: {
    ...SHARED_OPEN_GRAPH,
    url: GAME_URL,
  },
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(GAME_JSON_LD) }}
      />
      <Game />
    </>
  );
}
