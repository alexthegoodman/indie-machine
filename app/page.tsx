import { HomeYumon } from "@/components/home/HomeYumon";
import "./home.css";

// Most home page visitors come from our other domains for Yumon, so the home page is only Yumon:
// no app shell (components/shell/AppShell.tsx skips it on "/"), no feed. Crawlers find the posts
// through the sitemap. The old feed components (components/media/Billboard, HomeFeed) are unused now.
export default function Home() {
  return <HomeYumon />;
}
