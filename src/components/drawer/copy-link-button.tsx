import { Check, Link } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

/** How long the tick stays before the button offers to copy again. */
const COPIED_MS = 2000;

/** Copies the address, which already holds the open card and the filters. */
export function CopyLinkButton() {
  /** Goes up with each copy, so that copying again restarts the timer. Zero shows no tick. */
  const [copies, setCopies] = useState(0);
  const isCopied = copies > 0;

  useEffect(() => {
    if (copies === 0) return;
    const timer = setTimeout(() => setCopies(0), COPIED_MS);
    return () => clearTimeout(timer);
  }, [copies]);

  async function copy() {
    try {
      // Missing on pages without HTTPS, and the browser can refuse. Both end up below.
      await navigator.clipboard.writeText(window.location.href);
      setCopies((count) => count + 1);
    } catch {
      setCopies(0);
      toast("Couldn’t copy the link. You can copy it from the address bar.", { id: "copy-link" });
    }
  }

  return (
    <>
      <span role="status" className="sr-only">
        {isCopied && "Link copied"}
      </span>
      <button
        type="button"
        onClick={() => void copy()}
        className="flex h-9 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 text-sm font-medium text-muted hover:bg-text/5 hover:text-text"
      >
        {isCopied ? (
          <Check aria-hidden className="size-4" />
        ) : (
          <Link aria-hidden className="size-4" />
        )}
        Copy link
      </button>
    </>
  );
}
