import { Button } from '@omuk/ui/button';
import { LoadingBar, whileBusy } from '@omuk/ui/loading-bar';

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export default function LoadingBarMenuItem() {
  return (
    <>
      {/* One bar in each layout: it draws at the window's top. */}
      <LoadingBar />
      <div className="flex flex-wrap gap-3">
        <Button
          variant="outline"
          onClick={() => {
            void whileBusy(wait(2500));
          }}
        >
          Wait 2.5 s
        </Button>
        <Button
          variant="outline"
          onClick={() => {
            void whileBusy(wait(100));
          }}
        >
          Wait 0.1 s (no bar)
        </Button>
      </div>
    </>
  );
}
