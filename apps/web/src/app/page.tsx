import GameApp from "@/components/GameApp";
import RotateNotice from "@/components/RotateNotice";

// h-dvh is the visible screen height, so the game fills the screen exactly and never scrolls.
// The padding keeps content clear of notches and the home bar (needs viewport-fit=cover in layout.tsx).
// The title only shows on tall screens (.brand-title in globals.css) so short phones keep the space.
export default function Home() {
  return (
    <main className="flex h-dvh flex-col bg-black pt-[max(0.75rem,env(safe-area-inset-top))] pr-[max(0.75rem,env(safe-area-inset-right))] pb-[max(0.75rem,env(safe-area-inset-bottom))] pl-[max(0.75rem,env(safe-area-inset-left))] text-white">
      <h1 className="brand-title shrink-0 pb-3 text-center text-2xl font-bold text-blue-500">
        memorydots
      </h1>
      <div className="mx-auto flex min-h-0 w-full max-w-[420px] flex-1 flex-col">
        <GameApp />
      </div>
      <RotateNotice />
    </main>
  );
}