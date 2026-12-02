import { createFileRoute } from "@tanstack/react-router";
import { GoldEmblem, MetalNav } from "@/components/metal-brand";
import { pageMeta } from "@/lib/page-meta";

export const Route = createFileRoute("/loading-screen")({
  head: () =>
    pageMeta(
      "Loading Screen & App Icon",
      "The HATIDKOAPPS loading screen and app icon in brushed dark silver and gold, for HATID KO logistics corp.",
    ),
  component: LoadingScreen,
});

function LoadingScreen() {
  return (
    <div className="metal">
      <main>
        <h1 className="sr-only">Loading screen and app icon preview</h1>
        <section className="loading-stage" aria-label="Loading screen">
          <div className="loading-logo">
            <GoldEmblem size={148} label="HATID KO logistics corp. gold logo" />
            <span className="name">HATID KO</span>
            <span className="sub">logistics corp.</span>
          </div>
          <div className="gold-spinner" aria-hidden="true" />
          <p className="loading-percent" role="status">
            75% Loading...
          </p>
          <p className="loading-app">HATIDKOAPPS</p>
        </section>
        <section className="icon-preview" aria-labelledby="app-icon-title">
          <h2 id="app-icon-title" className="metal-label">
            App Icon
          </h2>
          <div className="app-icon">
            <GoldEmblem size={96} label="Gold globe and wing emblem" />
            <span>HATID KO</span>
          </div>
        </section>
      </main>
      <MetalNav />
    </div>
  );
}
