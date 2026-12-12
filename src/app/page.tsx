import { Collage } from "@/components/kairox/collage";
import { KairoxFooter } from "@/components/kairox/footer";
import { KairoxNav } from "@/components/kairox/nav";
import { KairoxSections } from "@/components/kairox/sections";

export default function Home() {
  return (
    <div className="bg-white text-[#1c1c1e]">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-[#1c1c1e] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to content
      </a>
      <KairoxNav />
      <main id="main">
        <Collage />
        <KairoxSections />
      </main>
      <KairoxFooter />
    </div>
  );
}
