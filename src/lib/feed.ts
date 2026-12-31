import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { SITE_TITLE } from '../consts';
import { useTranslations, type Lang } from '../i18n/ui';
import { getPostUrl, getPublishedPosts, getSeries } from './posts';

export async function buildFeed(context: APIContext, lang: Lang) {
  const t = useTranslations(lang);
  const posts = await getPublishedPosts(lang);
  const items = await Promise.all(
    posts.map(async (post) => {
      const series = await getSeries(post);
      const prefix = series ? `${t.project.label}: ${series.project.data.title}. ` : '';
      return {
        title: post.data.title,
        description: prefix + post.data.description,
        pubDate: post.data.date,
        link: getPostUrl(post),
      };
    }),
  );
  return rss({
    title: SITE_TITLE,
    description: t.description,
    site: context.site!,
    items,
    customData: `<language>${lang}</language>`,
  });
}
