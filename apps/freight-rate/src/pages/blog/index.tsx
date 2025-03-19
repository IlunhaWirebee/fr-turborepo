import { BlogFeature } from '@/features/BlogFeature';
import { sanityClient } from '../../../sanity/sanity-utils';
import { groq } from 'next-sanity';

const pageSize = 5;

export async function getServerSideProps({ query: { page = 1, category, search } }) {
  const pageIndex = +page;
  const rangeStart = (pageIndex - 1) * pageSize;
  const rangeEnd = rangeStart + pageSize;

  const categoryFilterString =
    category && category !== 'all' ? `&& "${category}" in categories[]->slug.current` : '';
  const searchFilterString = search
    ? `&& (title match "${search}*" || shortDescription match "${search}*")`
    : '';
  // @ts-ignore
  const blogPostsData = await sanityClient.fetch(groq`
    *[_type == "post" ${categoryFilterString} ${searchFilterString}]
    | order(publishedAt desc) [${rangeStart}...${rangeEnd}] { 
      slug, publishedAt, categories[0]->{title, slug}, shortDescription, title, timeToRead
    }
  `);
  // @ts-ignore
  const categoriesData = await sanityClient.fetch(groq`
    *[_type == "blogCategory"]{ title, slug }
  `);
  // @ts-ignore
  const blogItemsCount = await sanityClient.fetch(groq`
    count(*[_type == "post" ${categoryFilterString} ${searchFilterString}])
  `);

  const pageCount = Math.ceil(blogItemsCount / pageSize);

  return {
    props: {
      blogPostsData,
      categoriesData,
      pageCount,
      pageIndex,
      query: JSON.parse(JSON.stringify({ category, search, page })),
    },
  };
}

export default function Blog({ blogPostsData, categoriesData, pageCount, pageIndex, query }) {
  return (
    <BlogFeature
      blogPosts={blogPostsData}
      categories={categoriesData}
      pageCount={pageCount}
      pageIndex={pageIndex}
      query={query}
    />
  );
}
