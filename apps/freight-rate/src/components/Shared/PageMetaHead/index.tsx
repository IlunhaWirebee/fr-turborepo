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
  useCanonicalTag = true,
  children,
}: PageMetaHeadProps) => {
  return (
    <Head>
      <title>{title}</title>
      <meta key="description" name="description" content={description} />
      <meta key="og:title" property="og:title" content={title} />
      <meta key="og:description" property="og:description" content={description} />
      <meta key="og:type" property="og:type" content="website" />
      <meta key="og:url" property="og:url" content={`https://freightrate.com/${pagePath}`} />
      <meta key="twitter:title" name="twitter:title" content={title}></meta>
      <meta key="twitter:description" name="twitter:description" content={description}></meta>
      {nofollow && <meta key="robots" name="robots" content="noindex" />}
      {useCanonicalTag && (
        <link key="canonical" rel="canonical" href={`https://freightrate.com/${pagePath}/`} />
      )}
      {ogImage ? (
        <>
          <meta key="og:image" property="og:image" content={ogImage} />
          <meta key="twitter:image" name="twitter:image" content={ogImage}></meta>
        </>
      ) : (
        <>
          <meta key="og:image" property="og:image" content="/assets/images/ogimage.webp" />
          <meta
            key="twitter:image"
            name="twitter:image"
            content="/assets/images/ogimage.webp"
          ></meta>
        </>
      )}
      {children}
    </Head>
  );
};
