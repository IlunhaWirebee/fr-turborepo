import { groq } from 'next-sanity';
import { sanityClient } from '../../sanity/sanity-utils';

function generateSiteMap(posts, carriers) {
  return `<?xml version="1.0" encoding="UTF-8"?>
  <urlset
        xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
        xsi:schemaLocation="http://www.sitemaps.org/schemas/sitemap/0.9
              http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd">
  <!-- created with Free Online Sitemap Generator www.xml-sitemaps.com -->
  
  
  <url>
    <loc>https://freightrate.com/</loc>
    <lastmod>2026-04-21T09:55:22+00:00</lastmod>
    <priority>1.00</priority>
    <changefreq>daily</changefreq>
  </url>
  <url>
    <loc>https://freightrate.com/features</loc>
    <lastmod>2026-04-21T09:55:22+00:00</lastmod>
    <priority>0.80</priority>
    <changefreq>yearly</changefreq>
  </url>
  <url>
    <loc>https://freightrate.com/ltl-freight</loc>
    <lastmod>2026-04-21T09:55:22+00:00</lastmod>
    <priority>0.80</priority>
    <changefreq>yearly</changefreq>
  </url>
  <url>
    <loc>https://freightrate.com/truckload-ftl</loc>
    <lastmod>2026-04-21T09:55:22+00:00</lastmod>
    <priority>0.80</priority>
    <changefreq>yearly</changefreq>
  </url>
  <url>
    <loc>https://freightrate.com/about-us</loc>
    <lastmod>2026-04-21T09:55:22+00:00</lastmod>
    <priority>0.80</priority>
    <changefreq>yearly</changefreq>
  </url>
  <url>
    <loc>https://freightrate.com/about-us/editorial-team/</loc>
    <lastmod>2026-04-21T00:00:00+00:00</lastmod>
    <priority>0.60</priority>
    <changefreq>yearly</changefreq>
  </url>
  <url>
    <loc>https://freightrate.com/blog</loc>
    <lastmod>2026-04-21T09:55:22+00:00</lastmod>
    <priority>0.80</priority>
    <changefreq>monthly</changefreq>
  </url>
  <url>
    <loc>https://freightrate.com/case-studies</loc>
    <lastmod>2026-04-21T09:55:22+00:00</lastmod>
    <priority>0.80</priority>
    <changefreq>yearly</changefreq>
  </url>
  <url>
    <loc>https://freightrate.com/contact</loc>
    <lastmod>2026-04-21T09:55:22+00:00</lastmod>
    <priority>0.80</priority>
    <changefreq>yearly</changefreq>
  </url>
  <url>
    <loc>https://freightrate.com/faq</loc>
    <lastmod>2026-04-21T09:55:22+00:00</lastmod>
    <priority>0.80</priority>
    <changefreq>yearly</changefreq>
  </url>
  <url>
    <loc>https://freightrate.com/terms</loc>
    <lastmod>2026-04-21T09:55:22+00:00</lastmod>
    <priority>0.80</priority>
    <changefreq>yearly</changefreq>
  </url>
  <url>
    <loc>https://freightrate.com/privacy-policy</loc>
    <lastmod>2026-04-21T09:55:22+00:00</lastmod>
    <priority>0.80</priority>
    <changefreq>yearly</changefreq>
  </url>
  <url>
    <loc>https://freightrate.com/cookies</loc>
    <lastmod>2026-04-21T09:55:22+00:00</lastmod>
    <priority>0.80</priority>
    <changefreq>yearly</changefreq>
  </url>
  ${posts
    .map((post) => {
      return ` <url>
       <loc>https://freightrate.com/blog/${post.slug.current}</loc>
       <lastmod>${post._updatedAt.replace('Z', '+00:00')}</lastmod>
       <priority>${post.sitemapPriority ? post.sitemapPriority : '0.6'}</priority>
       <changefreq>monthly</changefreq>
       </url>`;
    })
    .join('')}
      ${carriers
        .map((carrier) => {
          return ` <url>
        <loc>https://freightrate.com/carriers/${carrier.slug.current}</loc>
        <lastmod>${carrier._updatedAt.replace('Z', '+00:00')}</lastmod>
        <priority>0.80</priority>
        <changefreq>monthly</changefreq>
       </url>`;
        })
        .join('')}
       <url>
          <loc>https://freightrate.com/carriers</loc>
          <lastmod>2024-09-25T09:55:22+00:00</lastmod>
          <priority>0.80</priority>
          <changefreq>monthly</changefreq>
       </url>
       <url>
          <loc>https://freightrate.com/freight-calculator</loc>
          <lastmod>2024-10-14T09:55:22+00:00</lastmod>
          <priority>0.80</priority>
          <changefreq>weekly</changefreq>
       </url>
       <url>
          <loc>https://freightrate.com/freight-class-calculator</loc>
          <lastmod>2024-10-14T09:55:22+00:00</lastmod>
          <priority>0.80</priority>
          <changefreq>weekly</changefreq>
       </url>
  </urlset>
 `;
}

function SiteMap() {}

export async function getServerSideProps({ res }) {
  // @ts-ignore
  const posts = await sanityClient.fetch(groq`
  *[_type == "post"] | order(sitemapPriority desc) { 
    slug, _updatedAt, sitemapPriority
  }`);
  // @ts-ignore
  const carriers = await sanityClient.fetch(groq`
  *[_type == "carriers"] {
    slug, _updatedAt,
  }`);

  const sitemap = generateSiteMap(posts, carriers);

  res.setHeader('Content-Type', 'text/xml');
  res.write(sitemap);
  res.end();

  return {
    props: {},
  };
}

export default SiteMap;
