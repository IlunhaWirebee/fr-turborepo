import Head from 'next/head';
type PageMetaHeadProps = {
  title: string;
  description: string;
  pagePath: string;
  nofollow?: boolean;
  ogImage?: string;
  useCanonicalTag?: boolean;
  children?: React.ReactNode;
};

export const PageMetaHead = ({
  title,
  description,
  pagePath,
  nofollow,
  ogImage,
  useCanonicalTag,
  children,
}: PageMetaHeadProps) => {
  return (
    <Head>
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={`https://freightrate.com/${pagePath}`} />
      <meta name="twitter:title" content={title}></meta>
      <meta name="twitter:description" content={description}></meta>
      {nofollow && <meta name="robots" content="noindex" />}
      {useCanonicalTag && <link rel="canonical" href={`https://freightrate.com/${pagePath}/`} />}
      {ogImage ? (
        <>
          <meta property="og:image" content={ogImage} />
          <meta name="twitter:image" content={ogImage}></meta>
        </>
      ) : (
        <>
          <meta property="og:image" content="/assets/images/ogimage.webp" />
          <meta name="twitter:image" content="/assets/images/ogimage.webp"></meta>
        </>
      )}
      {children}
    </Head>
  );
};
