import type { MetadataRoute } from "next";
import { getAllPosts, getAllSeries } from "@/lib/posts";
import { SITE_URL } from "@/lib/site";
import { COURSES } from "@/lib/courses";
import { LINK_TOPICS, getAllLinks } from "@/lib/links";
import { getAllNews } from "@/lib/news";
import { COMPARISONS } from "@/lib/getfreeai-comparisons";
import { ALL_STATIONS } from "@/lib/studio-stations";
import { getMeshaCategories, getMeshaObjects } from "@/lib/mesha";

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getAllPosts();
  const series = getAllSeries();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: SITE_URL, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/free-ai`, changeFrequency: "weekly", priority: 0.95 },
    { url: `${SITE_URL}/free-ai/gherkin`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${SITE_URL}/free-ai/game-logic`, changeFrequency: "weekly", priority: 0.7 },
    ...ALL_STATIONS.map((item) => ({
      url: `${SITE_URL}/free-ai/${item.meta.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.75,
    })),
    ...COMPARISONS.map((c) => ({
      url: `${SITE_URL}/free-ai/vs/${c.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.75,
    })),
    { url: `${SITE_URL}/products`, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/dev`, changeFrequency: "daily", priority: 0.8 },
    { url: `${SITE_URL}/announcements`, changeFrequency: "daily", priority: 0.8 },
    { url: `${SITE_URL}/links`, changeFrequency: "daily", priority: 0.8 },
    { url: `${SITE_URL}/news`, changeFrequency: "daily", priority: 0.8 },
    { url: `${SITE_URL}/games`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/promote`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${SITE_URL}/archive`, changeFrequency: "daily", priority: 0.8 },
    { url: `${SITE_URL}/series`, changeFrequency: "weekly", priority: 0.6 },
    { url: `${SITE_URL}/courses`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/locations/grand-rapids`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/about`, changeFrequency: "monthly", priority: 0.3 },
  ];

  const postRoutes: MetadataRoute.Sitemap = posts.map((post) => ({
    url: `${SITE_URL}/posts/${post.slug}`,
    lastModified: post.date,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  const seriesRoutes: MetadataRoute.Sitemap = series.map(({ name }) => ({
    url: `${SITE_URL}/series/${encodeURIComponent(name)}`,
    changeFrequency: "weekly",
    priority: 0.5,
  }));

  const courseRoutes: MetadataRoute.Sitemap = COURSES.flatMap((c) => [
    { url: `${SITE_URL}/courses/${c.slug}`, lastModified: c.updated, changeFrequency: "monthly" as const, priority: 0.8 },
    ...c.lessons.map((l) => ({
      url: `${SITE_URL}/courses/${c.slug}/${l.slug}`,
      lastModified: c.updated,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ]);

  const linkRoutes: MetadataRoute.Sitemap = [
    ...Object.keys(LINK_TOPICS).map((topic) => ({
      url: `${SITE_URL}/links/topic/${topic}`,
      changeFrequency: "daily" as const,
      priority: 0.5,
    })),
    ...getAllLinks().map((link) => ({
      url: `${SITE_URL}/links/${link.slug}`,
      lastModified: link.date,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
  ];

  const meshaRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/mesha`, changeFrequency: "weekly", priority: 0.9 },
    ...getMeshaCategories().map((c) => ({
      url: `${SITE_URL}/mesha/${c.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...getMeshaObjects().map((o) => ({
      url: `${SITE_URL}${o.href}`,
      changeFrequency: "monthly" as const,
      priority: 0.75,
    })),
  ];

  const newsRoutes: MetadataRoute.Sitemap = getAllNews().map((item) => ({
    url: `${SITE_URL}/news/${item.slug}`,
    lastModified: item.date,
    changeFrequency: "weekly" as const,
    priority: 0.6,
  }));

  return [...staticRoutes, ...meshaRoutes, ...courseRoutes, ...postRoutes, ...linkRoutes, ...newsRoutes, ...seriesRoutes];
}
