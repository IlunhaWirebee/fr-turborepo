import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { Container } from '@/components/Shared/Container';
import { SanityImage } from '@/components/Shared/SanityImage';
import { Section } from '@/components/Shared/Section';
import { HeadingH1 } from '@/components/Typography/HeadingH1';
import { HeadingH3 } from '@/components/Typography/HeadingH3';
import { Paragraph } from '@/components/Typography/Paragraph';
import { format } from 'date-fns';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { PortableRichText } from '@/components/Shared/PortableRichText';
import { HeadingH2 } from '@/components/Typography/HeadingH2';
import { convertHeadingToSlug } from '@/lib/helpers';
import { TableOfContent } from './TableOfContent';
import { BlogPost } from '@/@types/Blog';
import dynamic from 'next/dynamic';
import { PageMetaHead } from '@/components/Shared/PageMetaHead';
import { BreadcrumbJsonLd } from '@/components/Shared/BreadcrumbJsonLd';
import { urlFor } from '../../../sanity/sanity-utils';
import Image from 'next/image';
import AuthorAvatar from '../../../public/assets/images/editorial-team-og.webp';
import Link from 'next/link';

const ShareButtons = dynamic(() => import('./ShareButtons').then((comp) => comp.ShareButtons), {
  loading: () => <p>Loading...</p>,
  ssr: false,
});

export const BlogPostFeature = ({ blogPost }: { blogPost: BlogPost }) => {
  const formattedPublishedAt = format(new Date(blogPost.publishedAt), 'MMM d, yyyy');
  const formattedUpdatedAt = format(new Date(blogPost._updatedAt), 'MMM d, yyyy');
  const ogImageUrl = blogPost?.ogImage && urlFor(blogPost?.ogImage).width(400).url();

  const getArticleBody = () => {
    const textBody_1 = blogPost?.body_1.map((block) =>
      block?.children?.map((child) => child.text).join(' '),
    );
    const textBody_2 = blogPost?.body_2.map((block) =>
      block?.children?.map((child) => child.text).join(' '),
    );
    const textBody_3 = blogPost?.body_3?.map((block) =>
      block?.children?.map((child) => child.text).join(' '),
    );
    const textBody_4 = blogPost?.body_4?.map((block) =>
      block?.children?.map((child) => child.text).join(' '),
    );

    return [textBody_1, textBody_2, textBody_3, textBody_4].join(' .');
  };

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    name: 'Freight Rate',
    headline: blogPost.title,
    description: blogPost.seoDesc,
    url: `https://freightrate.com/blog/${blogPost.slug.current}`,
    image: ogImageUrl,
    datePublished: blogPost.publishedAt,
    dateModified: blogPost._updatedAt,
    articleBody: getArticleBody(),
  };

  return (
    <>
      <PageMetaHead
        title={blogPost.seoTitle}
        description={blogPost.seoDesc}
        pagePath={`blog/${blogPost.slug.current}`}
        ogImage={ogImageUrl}
      >
        <BreadcrumbJsonLd
          items={[
            { name: 'Home', item: 'https://freightrate.com/' },
            { name: 'Blog', item: 'https://freightrate.com/blog/' },
            {
              name: blogPost.title,
              item: `https://freightrate.com/blog/${blogPost.slug.current}/`,
            },
          ]}
        />
        {blogPost.customSchema ? (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: blogPost.customSchema }}
          />
        ) : (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
          />
        )}
      </PageMetaHead>
      <Header whiteBg />
      <article>
        <Section>
          <Container>
            <div className="flex-col gap-16 flex">
              <div className="flex-col justify-start items-center gap-10 flex max-w-[960px] mx-auto">
                <div className="flex-col justify-start items-center gap-6 flex">
                  <div className="self-stretch flex-col justify-start items-center gap-2.5 flex">
                    <div className="self-stretch text-center text-freight-rate-primary-700 text-base font-semibold leading-normal flex justify-center items-center gap-2.5">
                      {formattedPublishedAt}{' '}
                      {blogPost._updatedAt && formattedUpdatedAt !== formattedPublishedAt ? (
                        <div className="px-2.5 py-0.5 mix-blend-multiply bg-[#FDF1D8] rounded-2xl justify-start items-center flex">
                          <span className="font-medium italic text-sm">
                            Updated - {formattedUpdatedAt}
                          </span>
                        </div>
                      ) : (
                        ''
                      )}{' '}
                      <div className="flex items-center gap-2.5">
                        by{' '}
                        <Link
                          href="/about-us/editorial-team/"
                          target="_blank"
                          className="flex items-center gap-1.5 hover:underline"
                          rel="author"
                        >
                          <div className="w-4 h-4 rounded-full flex items-center justify-center overflow-hidden">
                            <Image
                              alt="FreightRate Editorial Team"
                              src={AuthorAvatar}
                              className="w-14 object-cover h-full"
                            />
                          </div>{' '}
                          FreightRate Editorial Team
                        </Link>
                      </div>
                    </div>
                    <HeadingH1>{blogPost.title}</HeadingH1>
                  </div>
                  <Paragraph className="text-center">{blogPost.shortDescription}</Paragraph>
                </div>
                <div className="justify-center items-start gap-2 flex">
                  <div className="px-2.5 py-0.5 mix-blend-multiply bg-[#FDF1D8] rounded-2xl justify-start items-center flex">
                    <div className="text-center text-freight-rate-primary-700 text-sm font-medium leading-tight">
                      {blogPost.categories.title}
                    </div>
                  </div>
                </div>
              </div>
              <SanityImage
                asset={blogPost.mainImage.asset}
                alt={blogPost.mainImageAlt}
                className={'lg:min-w-[560px] rounded-3xl'}
                priority={true}
              />
            </div>
          </Container>
        </Section>
        <Section className="mt-0 sm:pt-0 pt-0">
          <Container>
            <div className="grid gap-9 lg:grid-cols-[280px_1fr] md:px-4">
              <div className="relative h-full">
                <div className="lg:sticky lg:top-1 flex flex-col gap-8">
                  <div className="w-full h-px bg-gray-200"></div>
                  <div>
                    <HeadingH3 className="text-lg mb-4 text-left">Table of contents</HeadingH3>
                    <TableOfContent
                      headings={[
                        ...blogPost.headingsBody,
                        blogPost.headingGrayBox[0]?.h2 ? blogPost.headingGrayBox[0]?.h2 : '',
                      ]}
                    />
                  </div>

                  <div className="w-full h-px bg-gray-200"></div>
                  <ShareButtons slug={blogPost.slug.current} />
                </div>
              </div>
              <div className="lg:max-w-[720px] justify-self-end">
                <PostContent blogPost={blogPost} />
              </div>
            </div>
          </Container>
        </Section>
      </article>
      <Footer />
    </>
  );
};
const PostContent = ({ blogPost }: { blogPost: BlogPost }) => {
  return (
    <>
      <div id={convertHeadingToSlug(blogPost.body_1_h2)}>
        <HeadingH2 className="mb-5 sm:text-3xl sm:leading-[38px]">{blogPost.body_1_h2}</HeadingH2>
        <PortableRichText value={blogPost.body_1} />
      </div>
      <div id={convertHeadingToSlug(blogPost.body_2_h2)}>
        <HeadingH2 className="mb-5 sm:text-3xl sm:leading-[38px]">{blogPost.body_2_h2}</HeadingH2>
        <PortableRichText value={blogPost.body_2} />
      </div>
      <div id={convertHeadingToSlug(blogPost.body_3_h2)}>
        <HeadingH2 className="mb-5 sm:text-3xl sm:leading-[38px]">{blogPost.body_3_h2}</HeadingH2>
        <PortableRichText value={blogPost.body_3} />
      </div>
      {blogPost?.body_4_h2 && blogPost.body_4 && (
        <div id={convertHeadingToSlug(blogPost.body_4_h2)}>
          <HeadingH2 className="mb-5 sm:text-3xl sm:leading-[38px]">{blogPost.body_4_h2}</HeadingH2>
          <PortableRichText value={blogPost.body_4} />
        </div>
      )}
      {blogPost?.body_5_h2 && blogPost.body_5 && (
        <div id={convertHeadingToSlug(blogPost.body_5_h2)}>
          <HeadingH2 className="mb-5 sm:text-3xl sm:leading-[38px]">{blogPost.body_5_h2}</HeadingH2>
          <PortableRichText value={blogPost.body_5} />
        </div>
      )}

      <div
        className="bg-gray-50 sm:p-8 p-5 rounded-2xl my-12"
        id={convertHeadingToSlug(blogPost.headingGrayBox[0]?.h2)}
      >
        <PortableRichText value={blogPost.grayBoxContent} paragraphClassName="last:mb-0" />
      </div>
      {blogPost?.footerContent && <PortableRichText value={blogPost.footerContent} />}
      <div className="w-full h-px bg-gray-200"></div>
      <div className="grid grid-cols-2 gap-6 mt-6">
        <div className="flex items-start">
          {blogPost?.previousPost && (
            <a
              href={`/blog/${blogPost.previousPost.slug}`}
              className="flex justify-center items-center gap-2 h-auto text-gray-600 group/prev-btn hover:text-gray-900 p-0"
            >
              <div>
                <div className="flex gap-2 mb-4 text-base items-center">
                  <ArrowLeft className="min-w-[20px] w-4 h-4 text-gray-600 group-hover/prev-btn:text-gray-900" />{' '}
                  Previous
                </div>
                <span className="block text-base text-gray-600 font-normal group-hover/prev-btn:text-gray-900">
                  {blogPost.previousPost.linkShortName}
                </span>
              </div>
            </a>
          )}
        </div>
        <div className="flex justify-end items-start">
          {blogPost?.nextPost && (
            <a
              href={`/blog/${blogPost.nextPost.slug}`}
              className="flex justify-center items-center gap-2 h-auto text-gray-600 hover:text-gray-900 p-0 group/next-btn"
            >
              <div>
                <div className="flex gap-2 mb-4 text-base items-center justify-end">
                  Next
                  <ArrowRight className="min-w-[20px] w-4 h-4 text-gray-600 group-hover/next-btn:text-gray-900" />
                </div>
                <span className="block text-base text-gray-600 font-normal text-right group-hover/next-btn:text-gray-900">
                  {blogPost.nextPost.linkShortName}
                </span>
              </div>
            </a>
          )}
        </div>
      </div>
    </>
  );
};
