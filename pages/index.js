import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import Ubuntu from "../components/ubuntu";
import Meta from "../components/SEO/Meta";
import { profile } from "../data/resume";

function App() {
  const router = useRouter();

  // The Desktop consumes deep links (?post=, ?app=) on mount; tidy the URL afterwards.
  // Must wait for router.isReady: on static pages Next re-applies the query after hydration.
  useEffect(() => {
    if (router.isReady && (router.query.post || router.query.app)) {
      router.replace("/", undefined, { shallow: true });
    }
  }, [router]);

  return (
    <>
      <Meta />
      <h1 className="sr-only">{profile.name}, {profile.shortTitle}</h1>
      {/* The desktop renders client-side; give crawlers and screen readers plain links */}
      <nav className="sr-only">
        <Link href="/about/">About Win Yan Naing Htut</Link>
        <Link href="/blog/">Blog</Link>
      </nav>
      <Ubuntu />
    </>
  )
}

export default App;
