import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { HeroSection } from '@/components/HeroSection';
import { Container } from '@/components/Shared/Container';
import { Section } from '@/components/Shared/Section';
import BlogHeroImage from '../../../public/assets/images/blog-hero.webp';
import { HeadingH2 } from '@/components/Typography/HeadingH2';
import { ArrowUpRight, SearchIcon } from 'lucide-react';
import { Paragraph } from '@/components/Typography/Paragraph';
import { format } from 'date-fns';
import { PageMetaHead } from '@/components/Shared/PageMetaHead';
import { BreadcrumbJsonLd } from '@/components/Shared/BreadcrumbJsonLd';
import { useState } from 'react';
import ReactPaginate from 'react-paginate';
import { useRouter } from 'next/router';
import { removeQueryParametersWithoutScroll, scrollToSection } from '@/lib/helpers';
import { cn } from '@/lib/utils';
import { HeadingH3 } from '@/components/Typography/HeadingH3';
import { ArrowNarrowLeft, ArrowNarrowRight } from '@/components/Shared/Icons';

export type BlogPostCart = {
  slug: {
    current: string;
    _type: string;
  };
  publishedAt: string;
  categories: {
    title: string;
    slug: {
      current: string;
    };
  };
  shortDescription: string;
  title: string;
  timeToRead: string;
  isLastItem?: boolean;
};
type BlogFeatureProps = {
  blogPosts: BlogPostCart[];
  categories: {
    title: string;
  }[];
  pageCount: number;
  pageIndex: number;
  query?: {
    page: string;
    category: string;
    search: string;
  };
};

export function BlogFeature({
  blogPosts,
  categories,
  pageCount,
  pageIndex,
  query,
}: BlogFeatureProps) {
  return (
    <>
      <PageMetaHead
        title="Resources & Insights | Freight Rate"
        description="Tired of overpaying for freight? Discover how our platform instantly compares quotes from top carriers, saving you time and money."
        pagePath="blog"
        nofollow={!!query?.category || !!query?.search}
      >
        <BreadcrumbJsonLd
          items={[
            { name: 'Home', item: 'https://freightrate.com/' },
            { name: 'Blog', item: 'https://freightrate.com/blog/' },
          ]}
        />
      </PageMetaHead>
      <Header isFixed />
      <HeroSection
        heroBgImage={BlogHeroImage}
        headingText={'Resources & Insights'}
        description={
          <>
            Explore industry trends, gain insights into cutting-edge technologies,{' '}
            <span className="lg:block">and discover strategies to optimize your supply chain.</span>
          </>
        }
        headingTextClassName="xl:pr-[22rem] lg:pr-[19rem]"
      />

      <Section id="blogSection">
        <Container>
          <div className="grid lg:grid-cols-[1fr_280px] gap-6">
            <div className="w-full lg:max-w-3xl row-start-2 lg:row-start-auto">
              {blogPosts &&
                blogPosts.map((item, index) => (
                  <BlogItemCart key={index} {...item} isLastItem={blogPosts.length === index + 1} />
                ))}
              {blogPosts.length === 0 && (
                <HeadingH3 className="text-center mt-6">No blog posts found</HeadingH3>
              )}
            </div>
            <BlogSidebar categories={categories} />
          </div>
          <Pagination pageCount={pageCount} currentPage={pageIndex} />
        </Container>
      </Section>

      <Footer />
    </>
  );
}

const BlogItemCart = ({
  slug,
  title,
  publishedAt,
  categories,
  shortDescription,
  timeToRead,
  isLastItem,
}: BlogPostCart) => {
  const formattedPublishedAt = format(new Date(publishedAt), 'MMM d, yyyy');
  return (
    <div>
      <a
        href={`/blog/${slug.current}`}
        className="p-8 rounded-3xl flex flex-col gap-6 group/blog-item hover:bg-gray-50 transition-colors duration-200"
      >
        <div>
          <div className="text-sm text-freight-rate-primary-700 font-semibold mb-3">
            {categories.title}
          </div>
          <div className="flex gap-4 justify-between mb-2">
            <HeadingH2 className="text-xl sm:text-2xl sm:leading-8 group-hover/blog-item:text-golden-700 transition-colors">
              {title}
            </HeadingH2>
            <ArrowUpRight className="text-gray-900 min-w-[24px] w-6 h-6 group-hover/blog-item:text-golden-700 group-hover/blog-item:rotate-45 transition-transform duration-200" />
          </div>
          <Paragraph>{shortDescription}</Paragraph>
        </div>
        <div>
          <div className="text-sm text-gray-900 font-semibold">{formattedPublishedAt}</div>
          <div className="text-sm text-gray-600">{timeToRead}</div>
        </div>
      </a>
      {!isLastItem && (
        <div className="my-6 px-8">
          <div className="w-full h-px bg-gray-200"></div>
        </div>
      )}
    </div>
  );
};

const Pagination = ({ pageCount, currentPage }) => {
  const router = useRouter();

  const handleCurrentPageClick = (event) => {
    const newQuery = { ...router.query, page: event.selected + 1 };
    router
      .push({ pathname: router.pathname, query: newQuery }, undefined, { scroll: false })
      .then(() => {
        scrollToSection('blogSection');
      });
  };

  return (
    <>
      {pageCount > 1 && (
        <div className="border-t border-gray-200 pt-5 mt-[60px]">
          <div className="w-full justify-center items-center inline-flex relative">
            <ReactPaginate
              breakLabel="..."
              nextLabel={
                <button
                  className="absolute top-0 -right-[42px] sm:-right-[95px] sm:px-3.5 px-2 py-2 bg-white rounded-lg shadow border border-gray-300 justify-center items-center gap-2 flex hover:bg-gray-50 transition-colors duration-200 focus:bg-transparent focus:ring-[#F2F4F7] focus:ring-4 disabled:opacity-40"
                  disabled={currentPage === pageCount}
                >
                  <div className="text-gray-700 text-sm font-semibold leading-tight hidden sm:block">
                    Next
                  </div>
                  <ArrowNarrowRight className="w-5 h-5 text-gray-700" />
                </button>
              }
              onPageChange={handleCurrentPageClick}
              marginPagesDisplayed={2}
              pageRangeDisplayed={3}
              renderOnZeroPageCount={null}
              pageCount={pageCount}
              forcePage={currentPage - 1}
              containerClassName="w-auto justify-center items-center gap-0.5 flex relative"
              pageLinkClassName="w-10 h-10 self-stretch p-3 rounded-lg justify-center items-center flex text-gray-800 text-sm font-medium hover:bg-gray-50"
              activeClassName="bg-gray-50 rounded-lg"
              previousLabel={
                <button
                  className="absolute top-0 -left-[42px] sm:-left-[120px] sm:px-3.5 px-2 py-2 bg-white rounded-lg shadow border border-gray-300 justify-center items-center gap-2 flex hover:bg-gray-50 transition-colors duration-200 focus:bg-transparent focus:ring-[#F2F4F7] focus:ring-4 disabled:opacity-40"
                  disabled={currentPage === 1}
                >
                  <ArrowNarrowLeft className="w-5 h-5 text-gray-700" />

                  <div className="text-slate-700 text-sm font-semibold font-['Inter'] leading-tight hidden sm:block">
                    Previous
                  </div>
                </button>
              }
            />
          </div>
        </div>
      )}
    </>
  );
};

const BlogSidebar = ({ categories }) => {
  return (
    <div className="relative h-full row-start-1 lg:row-start-auto">
      <div className="sticky top-20">
        <SearchInput />
        <BlogCategories categories={categories} />
        <div className="w-full bg-gray-200 h-px my-8"></div>
      </div>
    </div>
  );
};

const SearchInput = () => {
  const router = useRouter();
  const [searchValue, setSearchValue] = useState((router.query.search as string) || null);
  const handleSearch = (search: string) => {
    const newQuery = { ...router.query, search, page: 1 };
    router
      .push({ pathname: router.pathname, query: newQuery }, undefined, { scroll: false })
      .then(() => {
        scrollToSection('blogSection');
      });
  };
  const onInputChange = (e) => {
    setSearchValue(e.target.value);
    if (e.target.value.length === 0) {
      removeQueryParametersWithoutScroll(router, ['search']);
      return;
    }
    handleSearch(e.target.value);
  };
  return (
    <>
      <div className="relative mb-8">
        <SearchIcon className="w-5 h-5 absolute left-[14px] top-1/2 -translate-y-1/2" />
        <input
          placeholder="Search"
          className={cn(
            'flex h-10 w-full rounded-[8px] border focus-visible:border-gray-500 bg-transparent px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground shadow-sm',
            'focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring',
            'disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-500',
            'h-11 py-2.5 px-3.5 text-base placeholder:text-base',
            'pl-10 h-11 py-2.5 pr-3.5 text-base placeholder:text-base',
          )}
          name="search-input"
          onChange={onInputChange}
          value={searchValue || ''}
        />
      </div>
    </>
  );
};
const BlogCategories = ({ categories }) => {
  const router = useRouter();

  const [activeCategory, setActiveCategory] = useState<string | null>(
    (router.query.category as string) || null,
  );
  const handleClick = (slug: string) => {
    setActiveCategory(slug);
    const newQuery = { ...router.query, category: slug, page: 1 };
    router
      .push({ pathname: router.pathname, query: newQuery }, undefined, { scroll: false })
      .then(() => {
        scrollToSection('blogSection');
      });
  };
  return (
    <div className="grid gap-5">
      <div className="text-sm font-semibold text-freight-rate-primary-700">Categories</div>
      <div className="grid gap-1">
        <CategoryButton
          title="View all"
          slug={'all'}
          isActive={activeCategory === 'all'}
          onClick={() => handleClick('all')}
        />
        {categories &&
          categories.map((item, index) => (
            <CategoryButton
              key={index}
              title={item.title}
              slug={item.slug.current}
              isActive={activeCategory === item.slug.current}
              onClick={handleClick}
            />
          ))}
      </div>
    </div>
  );
};

const CategoryButton = ({ title, slug, isActive, onClick }) => {
  return (
    <button
      className={cn(
        `w-full h-11 px-3.5 py-2.5 rounded-md justify-start items-center gap-2 inline-flex text-gray-500 
          text-base font-semibold hover:bg-gray-50 hover:text-gray-700 transition-colors duration-200`,
        `${isActive && 'bg-gray-50 text-gray-700'}`,
      )}
      onClick={() => onClick(slug)}
    >
      {title}
    </button>
  );
};
