/**
 * FIRST-VISIT INTRO — a short (about 2 second) black curtain with the
 * Performance Elite wordmark and a gold line, then it lifts away. Shown once per
 * browser tab; later pages in the same visit skip it. Styles and timing are
 * in globals.css (search for ".intro"). To remove it, delete <Intro /> from
 * src/app/(site)/layout.tsx.
 */
import { Wordmark } from "@/components/ui/Logo";

// Runs before the page paints: marks the intro as seen for this tab.
const script = `try{var k="pe-intro";if(sessionStorage.getItem(k)){document.documentElement.setAttribute("data-intro-seen","")}else{sessionStorage.setItem(k,"1")}}catch(e){}`;

export function Intro() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: script }} />
      <div className="intro" aria-hidden>
        <div className="flex flex-col items-center">
          <Wordmark className="intro-mark text-[18px] text-white sm:text-[28px]" />
          <span className="intro-line hairline-gold mt-6 block w-[min(60vw,320px)]" />
        </div>
      </div>
    </>
  );
}
