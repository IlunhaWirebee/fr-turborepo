import { BlogPostFeature } from '@/features/BlogPostFeature';
import { sanityClient } from '../../../../sanity/sanity-utils';
import { groq } from 'next-sanity';

export async function getServerSideProps({ params }) {
  const slug = params.slug;

  // @ts-ignore
  const data = await sanityClient.fetch(groq`*[_type == "post" && slug.current == "${slug}"]{ 
      slug, publishedAt, _updatedAt, categories[0]->{title}, shortDescription, title, timeToRead, body_1_h2,
      body_1[]{
        ...,
        markDefs[]{
          ...,
          _type == "internalPostLink" => {
            "slug": @.reference->slug
          }
        }
      }, body_2_h2, 
      body_2[]{
        ...,
        markDefs[]{
          ...,
          _type == "internalPostLink" => {
            "slug": @.reference->slug
          }
        }
      }, 
      body_3[]{
        ...,
        markDefs[]{
          ...,
          _type == "internalPostLink" => {
            "slug": @.reference->slug
          }
        }
      }, body_3_h2, 
      body_4[]{
        ...,
        markDefs[]{
          ...,
          _type == "internalPostLink" => {
            "slug": @.reference->slug
          }
        }
      }, body_4_h2, 
      body_5[]{
        ...,
        markDefs[]{
          ...,
          _type == "internalPostLink" => {
            "slug": @.reference->slug
          }
        }
      }, body_5_h2, seoTitle, seoDesc, ogImage, customSchema,
      mainImage, mainImageAlt, grayBoxContent, footerContent, "headingsBody": [body_1_h2,body_2_h2,body_3_h2, body_4_h2, body_5_h2], "headingGrayBox": grayBoxContent[length(style) == 2 && string::startsWith(style, "h2")]{'h2': children[0].text},
      "previousPost": *[_type == "post" && ^._createdAt < _createdAt]|order(_createdAt asc)[0] { 
        "slug": slug.current, linkShortName
      },
      "nextPost": *[_type == "post" && ^._createdAt > _createdAt]|order(_createdAt desc)[0] { 
        "slug": slug.current, linkShortName
      },
    }`);

  if (!data.length) {
    return {
      notFound: true,
    };
  }

  return { props: { data } };
}

export default function BlogPost({ data }) {
  return <BlogPostFeature blogPost={data[0]} />;
}
