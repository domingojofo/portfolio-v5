"use client";
// Home: the phone layout (MobileHome, the canvas's "Mobile 1 v2") at <= 760px, the web one (HomePage) above.
// The loader sits here, above both, so it plays once whichever layout shows (zipper on a phone, slot on web).
// The server renders the web layout; a phone swaps to its own before the first paint, under the loader's black.
import { useSyncExternalStore } from "react";
import HomePage from "./HomePage";
import MobileHome from "./MobileHome";
import Loader, { MOBILE } from "./Loader";

const subscribe = (cb: () => void) => {
  const mq = window.matchMedia(MOBILE);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

export default function HomeSwitch() {
  const phone = useSyncExternalStore(subscribe, () => window.matchMedia(MOBILE).matches, () => false);
  return (
    <>
      <Loader />
      {phone ? <MobileHome /> : <HomePage />}
    </>
  );
}
