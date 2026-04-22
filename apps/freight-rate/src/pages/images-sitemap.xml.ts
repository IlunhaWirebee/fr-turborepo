import { groq } from 'next-sanity';
import { sanityClient, urlFor } from '../../sanity/sanity-utils';

function escapeXml(value) {
  return value
    .replace(/&/g, '&amp;') // Escape &
    .replace(/</g, '&lt;') // Escape <
    .replace(/>/g, '&gt;') // Escape >
    .replace(/'/g, '&apos;') // Escape '
    .replace(/"/g, '&quot;'); // Escape "
}

function generateSiteMap(posts, carriers) {
  return `<?xml version="1.0" encoding="UTF-8"?>
  <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
<url>
<loc>https://freightrate.com/</loc>
<lastmod>2025-01-27T16:25:31+01:00</lastmod>
<priority>0.4</priority>
 <image:image>
 <image:title>Freight Rate Logo White</image:title>
<image:caption>Freight Rate Logo White</image:caption>
  <image:loc>${escapeXml(
    'https://freightrate.com/_next/static/media/FreightRate_logo_white.7d940098.svg',
  )}</image:loc>
 </image:image>
<image:image>
<image:title>Freight Rate Logo Black</image:title>
<image:caption>Freight Rate Logo Black</image:caption>
<image:loc>
${escapeXml('https://freightrate.com/_next/static/media/FreightRate_logo_black.881ceea3.svg')}
</image:loc>
</image:image>
<image:image>
<image:title>Home Hero Background</image:title>
<image:caption>Instantly Compare and Secure the Best Freight Quotes
from Top Carriers Nationwide</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/home-hero-bg.41571dff.webp&w=16&q=79',
)}
</image:loc>
</image:image>
<image:image>
<image:title>Home Hero Background Mobile</image:title>
<image:caption>Instantly Compare and Secure the Best Freight Quotes
from Top Carriers Nationwide</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/home-hero-bg-mob.922b43f0.webp&w=640&q=78',
)}
</image:loc>
</image:image>
<image:image>
<image:title>Freight Calculator</image:title>
<image:caption>Get Accurate Freight Shipping Costs</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/calc-video-img.3ee15843.webp&w=3840&q=75',
)}
</image:loc>
</image:image>
<image:image>
<image:title>Carrier Freight Quote</image:title>
<image:caption>Get Your Carrier Freight Quote on FreightRate</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/adv-platform.2c1dc8b3.webp&w=640&q=75',
)}
</image:loc>
</image:image>
<image:image>
<image:title>Customer Logos</image:title>
<image:caption>Trusted by Leading Companies Nationwide</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/customer-logo-1.e2ae0e68.png&w=256&q=75',
)}
</image:loc>
</image:image>
<image:image>
<image:title>Customer Logos</image:title>
<image:caption>Trusted by Leading Companies Nationwide</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/customer-logo-2.51ac9b36.png&w=128&q=75',
)}
</image:loc>
</image:image>
<image:image>
<image:title>Customer Logos</image:title>
<image:caption>Trusted by Leading Companies Nationwide</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/customer-logo-9.5cfbc379.png&w=256&q=75',
)}
</image:loc>
</image:image>
<image:image>
<image:title>Customer Logos</image:title>
<image:caption>Trusted by Leading Companies Nationwide</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/customer-logo-3.43937e86.png&w=96&q=75',
)}
</image:loc>
</image:image>
<image:image>
<image:title>Customer Logos</image:title>
<image:caption>Trusted by Leading Companies Nationwide</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/customer-logo-4.926af8d8.png&w=256&q=75',
)}
</image:loc>
</image:image>
<image:image>
<image:title>Customer Logos</image:title>
<image:caption>Trusted by Leading Companies Nationwide</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/customer-logo-5.532edd71.png&w=256&q=75',
)}
</image:loc>
</image:image>
<image:image>
<image:title>Customer Logos</image:title>
<image:caption>Trusted by Leading Companies Nationwide</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/customer-logo-7.5e093c0f.png&w=256&q=75',
)}
</image:loc>
</image:image>
<image:image>
<image:title>Customer Logos</image:title>
<image:caption>Trusted by Leading Companies Nationwide</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/customer-logo-8.c0fbbfa7.png&w=384&q=75',
)}
</image:loc>
</image:image>
<image:image>
<image:title>Customer Logos</image:title>
<image:caption>Trusted by Leading Companies Nationwide</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/customer-logo-10.0969d378.png&w=256&q=75',
)}
</image:loc>
</image:image>
<image:image>
<image:title>Customer Logos</image:title>
<image:caption>Trusted by Leading Companies Nationwide</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/customer-logo-6.cbf1c59b.png&w=256&q=75',
)}
</image:loc>
</image:image>
<image:image>
<image:title>Lira Avatar</image:title>
<image:caption>Customer Story</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/lira-avatar.23a9aba5.png&w=128&q=75',
)}
</image:loc>
</image:image>
<image:image>
<image:title>Jordan Avatar</image:title>
<image:caption>Customer Story</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/jordan-avatar.66c1f0d2.png&w=128&q=75',
)}
</image:loc>
</image:image>
<image:image>
<image:title>Keith Avatar</image:title>
<image:caption>Customer Story</image:caption>

<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/keith-avatar.cae37cb1.png&w=128&q=75',
)}
</image:loc>
</image:image>
<image:image>
<image:title>FedEx</image:title>
<image:caption>Our Carrier Partners</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/fed-ex.3b3acd7c.png&w=128&q=75',
)}
</image:loc>
</image:image>
<image:image>
<image:title>Vitran</image:title>
<image:caption>Our Carrier Partners</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/vitran.d6aa2eb9.png&w=256&q=75',
)}
</image:loc>
</image:image>
<image:image>
<image:title>XPO</image:title>
<image:caption>Our Carrier Partners</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/xpo.174e1bbd.png&w=256&q=75',
)}
</image:loc>
</image:image>
<image:image>
<image:title>Day &amp; Ross</image:title>
<image:caption>Our Carrier Partners</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/day-and-ross.69e31254.png&w=64&q=75',
)}
</image:loc>
</image:image>
<image:image>
<image:title>Saia</image:title>
<image:caption>Our Carrier Partners</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/saia.f30bfeba.png&w=128&q=75',
)}
</image:loc>
</image:image>
<image:image>
<image:title>Purolator</image:title>
<image:caption>Our Carrier Partners</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/pulorator.53888d88.png&w=256&q=75',
)}
</image:loc>
</image:image>
<image:image>
<image:title>TForce</image:title>
<image:caption>Our Carrier Partners</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/tforce.7cd118fe.png&w=256&q=75',
)}
</image:loc>
</image:image>
<image:image>
<image:title>GLS</image:title>
<image:caption>Our Carrier Partners</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/gls.73c53144.png&w=256&q=75',
)}
</image:loc>
</image:image>
<image:image>
<image:title>ABF</image:title>
<image:caption>Our Carrier Partners</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/abf.f69838ff.png&w=256&q=75',
)}
</image:loc>
</image:image>
<image:image>
<image:title>CSA</image:title>
<image:caption>Our Carrier Partners</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/csa.a24b7291.png&w=128&q=75',
)}
</image:loc>
</image:image>
<image:image>
<image:title>Manitoulin</image:title>
<image:caption>Our Carrier Partners</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/manitoulin.55f898a2.png&w=256&q=75',
)}
</image:loc>
</image:image>
<image:image>
<image:title>Kindersly</image:title>
<image:caption>Our Carrier Partners</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/kindersly.0ca91192.png&w=64&q=75',
)}
</image:loc>
</image:image>
<image:image>
<image:title>Our Company</image:title>
<image:caption>FreightRate — Empowering Businesses with Smarter Freight Solutions</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/our-company.45081a09.webp&w=3840&q=68',
)}
</image:loc>
</image:image>
<image:image>
<image:title>Google Reviews</image:title>
<image:caption>See What Our Customers Are Saying on Google Reviews</image:caption>
<image:loc>
https://freightrate.com/_next/static/media/Google_Review.5efcd7af.svg
</image:loc>
</image:image>
<image:image>
<image:title>Trustpilot</image:title>
<image:caption>See What Our Customers Are Saying on Trustpilot</image:caption>
<image:loc>
https://freightrate.com/_next/static/media/Trustpilot.a8d25668.svg
</image:loc>
</image:image>
</url>
<url>
<loc>https://freightrate.com/features/</loc>
<lastmod>2025-01-27T16:25:31+01:00</lastmod>
<priority>0.2</priority>
<image:image>
<image:title>Freight Rate Platform Features</image:title>
<image:caption>Discover the Cutting-Edge Capabilities That Set Our Platform Apart</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/features-hero-bg.e3268da3.webp&w=16&q=79',
)}
</image:loc>
</image:image>
<image:image>
<image:title>Comprehensive Freight Quote Comparison</image:title>
<image:caption>Instant access to competitive rates and diverse shipping options including LTL, FTL, and intermodal</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/feature_section_1.0b838047.webp&w=640&q=73',
)}
</image:loc>
</image:image>
<image:image>
<image:title>Tailored Shipping Solutions</image:title>
<image:caption>Customizable shipping options by package size and delivery speed with expert recommendations</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/feature_section_2.399301ac.webp&w=640&q=73',
)}
</image:loc>
</image:image>
<image:image>
<image:title>Global Shipping Network</image:title>
<image:caption>International reach with customs and compliance support across a wide carrier network</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/feature_section_3.95daaee3.webp&w=640&q=73',
)}
</image:loc>
</image:image>
<image:image>
<image:title>Advanced Tracking and Monitoring</image:title>
<image:caption>Real-time shipment updates and intelligent notification system for full visibility</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/feature_section_4.a2f2cda1.webp&w=640&q=73',
)}
</image:loc>
</image:image>
<image:image>
<image:title>Seamless Integration with Business Systems</image:title>
<image:caption>ERP and SCM integration with data-driven insights to optimize your supply chain</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/feature_section_5.4b628d31.webp&w=640&q=73',
)}
</image:loc>
</image:image>
<image:image>
<image:title>Dedicated Customer Support</image:title>
<image:caption>24/7 support team providing customized freight assistance for every shipment</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/feature_section_6.efad97f5.webp&w=640&q=73',
)}
</image:loc>
</image:image>
<image:image>
<image:title>Eco-Friendly Shipping Options</image:title>
<image:caption>Sustainable shipping choices with carbon footprint tracking for responsible logistics</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/feature_section_7.f80a55fc.webp&w=640&q=73',
)}
</image:loc>
</image:image>
<image:image>
<image:title>Expedited Shipping Services</image:title>
<image:caption>Urgent shipping solutions with guaranteed timely delivery for time-sensitive freight</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/feature_section_8.057c1b14.webp&w=640&q=73',
)}
</image:loc>
</image:image>
<image:image>
<image:title>Comprehensive Reporting and Analytics</image:title>
<image:caption>Detailed shipment reports and analytics dashboard for informed logistics decisions</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/feature_section_9.7ebeca3a.webp&w=640&q=73',
)}
</image:loc>
</image:image>
<image:image>
<image:title>Enhanced Security and Reliability</image:title>
<image:caption>Robust security measures and reliability guarantee for every freight transaction</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/feature_section_10.bf19ff4a.webp&w=640&q=73',
)}
</image:loc>
</image:image>
</url>
<url>
<loc>https://freightrate.com/ltl-freight/</loc>
<lastmod>2025-01-27T16:25:31+01:00</lastmod>
<priority>0.2</priority>
<image:image>
<image:title>Optimized LTL Freight Solutions</image:title>
<image:caption>Superior Quotes, Unmatched Service — Unrivaled LTL Freight Quote Platform</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/ltl-hero-bg.44dcdec6.webp&w=16&q=79',
)}
</image:loc>
</image:image>
<image:image>
<image:title>Fast and Accurate LTL Quotes</image:title>
<image:caption>Advanced technology for the best LTL rates across our comprehensive carrier network</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/ltl_section_1.96e253c3.webp&w=640&q=73',
)}
</image:loc>
</image:image>
<image:image>
<image:title>How LTL Freight Works</image:title>
<image:caption>Multiple shippers share truck space — consolidation of palletized and crated shipments</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/ltl_section_2.f36b3912.webp&w=1920&q=75',
)}
</image:loc>
</image:image>
<image:image>
<image:title>Tailored LTL Freight Services</image:title>
<image:caption>Customizable LTL shipping with expedited, specialized, and liftgate options for timely delivery</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/ltl_section_3.7cba1479.webp&w=640&q=73',
)}
</image:loc>
</image:image>
<image:image>
<image:title>LTL Carrier Selection and Network</image:title>
<image:caption>Expansive network of national, regional, and local carriers — selected by rate, transit time, and reliability</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/ltl_section_4.70c9722c.webp&w=640&q=73',
)}
</image:loc>
</image:image>
<image:image>
<image:title>Advanced Tracking and Management for LTL Shipments</image:title>
<image:caption>Real-time LTL tracking technology with seamless shipment planning and execution tools</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/ltl_section_5.493b3e17.webp&w=640&q=73',
)}
</image:loc>
</image:image>
<image:image>
<image:title>Efficient LTL Freight Rate Calculation</image:title>
<image:caption>Transparent and competitive pricing with dynamic rate comparison tools for accurate LTL quoting</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/ltl_section_6.1a9a7e23.webp&w=640&q=73',
)}
</image:loc>
</image:image>
<image:image>
<image:title>Why Choose Us for Your LTL Freight Needs</image:title>
<image:caption>Customer-first approach with competitive rates, proven reliability, and expert LTL support</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/ltl_section_7.7e5de4ad.webp&w=640&q=73',
)}
</image:loc>
</image:image>
</url>
<url>
<loc>https://freightrate.com/truckload-ftl/</loc>
<lastmod>2025-01-27T16:25:31+01:00</lastmod>
<priority>0.2</priority>
<image:image>
<image:title>Truckload FTL Freight Quote</image:title>
<image:caption>Efficiency, Reliability, and Flexibility — Expert Truckload Freight Services</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/ftl-hero.ed6fc58a.webp&w=16&q=79',
)}
</image:loc>
</image:image>
<image:image>
<image:title>Revolutionize Your Logistics</image:title>
<image:caption>Industry-leading FTL quotes backed by an expansive carrier network</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/revol-logostic.c31df51f.webp&w=1920&q=75',
)}
</image:loc>
</image:image>
<image:image>
<image:title>Comprehensive Truckload Freight Options</image:title>
<image:caption>Adaptable equipment including dry van, flatbed, and temperature-controlled for specialized freight</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/ftl-service-1.26c07010.webp&w=640&q=73',
)}
</image:loc>
</image:image>
<image:image>
<image:title>Strategic Truckload Freight Management</image:title>
<image:caption>Optimized carrier selection with seamless FTL booking and operational management</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/ftl-service-2.474cf428.webp&w=640&q=73',
)}
</image:loc>
</image:image>
<image:image>
<image:title>Precision in Truckload Freight Rate Calculation</image:title>
<image:caption>Transparent FTL pricing with advanced rate comparison tools and no hidden fees</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/ftl-service-3.371c9dab.webp&w=640&q=73',
)}
</image:loc>
</image:image>
<image:image>
<image:title>Robust Tracking and Reporting for Truckload Shipments</image:title>
<image:caption>Real-time FTL visibility with comprehensive analytics and shipment reporting</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/ftl-service-4.6263cf16.webp&w=640&q=73',
)}
</image:loc>
</image:image>
<image:image>
<image:title>Why Our Truckload Freight Service Stands Out</image:title>
<image:caption>Customer-centric approach with proven reliability and scalability for every FTL shipment</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/ftl-service-5.34feb0cf.webp&w=640&q=73',
)}
</image:loc>
</image:image>
</url>
<url>
<loc>https://freightrate.com/carriers/</loc>
<lastmod>2025-01-27T16:25:31+01:00</lastmod>
<priority>0.2</priority>
<image:image>
<image:title>Freight Rate Carrier Partners</image:title>
<image:caption>Partnered with reputable carriers for comprehensive freight shipping solutions</image:caption>
<image:loc>
${escapeXml(
  'https://dev.freightrate.com/_next/image/?url=%2F_next%2Fstatic%2Fmedia%2Ffeatures-hero-bg.e3268da3.webp&w=2048&q=79',
)}
</image:loc>
</image:image>
<image:image>
<image:title>How It Works — Get Your Carrier Freight Quote</image:title>
<image:caption>Enter shipping details, compare carrier quotes, and book your shipment on FreightRate</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/adv-platform.2c1dc8b3.webp&w=640&q=73',
)}
</image:loc>
</image:image>
</url>
<url>
<loc>https://freightrate.com/freight-calculator/</loc>
<lastmod>2025-01-27T16:25:31+01:00</lastmod>
<priority>0.2</priority>
<image:image>
<image:title>Freight Rate Calculator</image:title>
<image:caption>Get Accurate Freight Shipping Cost Estimates for LTL, FTL, and More</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/calculator-hero.866d341d.webp&w=16&q=79',
)}
</image:loc>
</image:image>
<image:image>
<image:title>Instantly Calculate Your Freight Shipping Costs</image:title>
<image:caption>Accurate cost estimates for LTL, FTL, and other freight — both local and international</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/calc-cost.b14d20d1.webp&w=640&q=73',
)}
</image:loc>
</image:image>
<image:image>
<image:title>How to Use the Freight Calculator</image:title>
<image:caption>Three easy steps: enter shipment details, select freight type, and book your shipment</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/how-to-use.d048cf39.webp&w=640&q=73',
)}
</image:loc>
</image:image>
<image:image>
<image:title>Freight Calculator Key Features</image:title>
<image:caption>Accurate rates, multiple carrier options, LTL and FTL support, and no hidden fees</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/key-features.e16819d3.webp&w=640&q=73',
)}
</image:loc>
</image:image>
<image:image>
<image:title>Why Choose Our Freight Calculator</image:title>
<image:caption>Free to use, user-friendly, with comprehensive coverage and real-time freight rate data</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/why-choose.8c3fb56d.webp&w=3840&q=75',
)}
</image:loc>
</image:image>
<image:image>
<image:title>LTL Freight Calculation</image:title>
<image:caption>Less-than-truckload freight — the ideal solution for smaller shipments sharing truck space</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/ltl-slider.d707ad0a.webp&w=640&q=75',
)}
</image:loc>
</image:image>
</url>
<url>
<loc>https://freightrate.com/freight-class-calculator/</loc>
<lastmod>2025-01-27T16:25:31+01:00</lastmod>
<priority>0.2</priority>
<image:image>
<image:title>Freight Class Calculator</image:title>
<image:caption>Get Accurate Freight Classifications with Our Freight Class Calculator</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/freight-class-hero.c22967e8.webp&w=16&q=79',
)}
</image:loc>
</image:image>
<image:image>
<image:title>Freight Classification is Crucial</image:title>
<image:caption>Identify the correct NMFC freight class for LTL shipments across all major carriers</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/freight-classifications.abf5a908.webp&w=640&q=73',
)}
</image:loc>
</image:image>
<image:image>
<image:title>Why Freight Classification Matters</image:title>
<image:caption>Accurate NMFC classification avoids reclassification penalties, fees, and delivery delays</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/why-fc-matters.70490bd7.webp&w=640&q=73',
)}
</image:loc>
</image:image>
</url>
<url>
<loc>https://freightrate.com/about-us/</loc>
<lastmod>2025-01-27T16:25:31+01:00</lastmod>
<priority>0.2</priority>
<image:image>
<image:title>About Freight Rate — Your Strategic Logistics Partner</image:title>
<image:caption>Your Strategic Logistics Partner for Efficient, Swift, and Secure Freight Solutions</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/about-hero-bg.af4d1f76.webp&w=16&q=79',
)}
</image:loc>
</image:image>
<image:image>
<image:title>Our Mission: Efficient, Swift, Secure</image:title>
<image:caption>Individualized logistics solutions for efficient, swift, and secure cargo movement nationwide</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/about_section_1.906b5695.webp&w=640&q=73',
)}
</image:loc>
</image:image>
<image:image>
<image:title>Proud TIA Member — Commitment to Quality and Ethics</image:title>
<image:caption>FreightRate is a proud member of the Transportation Intermediaries Association (TIA)</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/tia-banner.b91fccb4.webp&w=640&q=73',
)}
</image:loc>
</image:image>
<image:image>
<image:title>Join Us in Redefining Logistics</image:title>
<image:caption>FreightRate — your logistics ally for seamless and cost-effective freight shipping</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/about_section_2.5188ed20.webp&w=640&q=73',
)}
</image:loc>
</image:image>
<image:image>
<image:title>Review FreightRate on Trustpilot</image:title>
<image:caption>See what our customers are saying and share your experience on Trustpilot</image:caption>
<image:loc>
https://freightrate.com/_next/static/media/Trustpilot_black.9ccdd1d5.svg
</image:loc>
</image:image>
</url>
<url>
<loc>https://freightrate.com/blog/</loc>
<lastmod>2025-01-27T16:25:31+01:00</lastmod>
<priority>0.2</priority>
<image:image>
<image:title>Resources and Insights — FreightRate Blog</image:title>
<image:caption>Explore industry trends, cutting-edge logistics technologies, and strategies to optimize your supply chain</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/blog-hero.9a985ac1.webp&w=16&q=79',
)}
</image:loc>
</image:image>
</url>
<url>
<loc>https://freightrate.com/sign-up/</loc>
<lastmod>2025-01-27T16:25:31+01:00</lastmod>
<priority>0.2</priority>
<image:image>
<image:title>Sign Up for Free — Get Unlimited Freight Quotes 24/7</image:title>
<image:caption>Create your free FreightRate account and get unlimited freight quotes around the clock</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/sign-up-bg.9ea2920e.jpg&w=1920&q=75',
)}
</image:loc>
</image:image>
</url>
<url>
<loc>https://freightrate.com/case-studies/</loc>
<lastmod>2025-01-27T16:25:31+01:00</lastmod>
<priority>0.2</priority>
<image:image>
<image:title>Case Studies: Transforming Logistics with Freight Rate</image:title>
<image:caption>Explore how our platform empowers businesses with customized, efficient, and cost-effective shipping solutions</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/cs-hero-bg.cbb8fa3a.webp&w=16&q=79',
)}
</image:loc>
</image:image>
<image:image>
<image:title>Small Business Expansion</image:title>
<image:caption>E-commerce business reduced shipping costs by 30% using competitive LTL freight quotes on FreightRate</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/cs_section_1.6be355c7.webp&w=640&q=73',
)}
</image:loc>
</image:image>
<image:image>
<image:title>Efficient Global Shipping</image:title>
<image:caption>Manufacturer streamlined international freight shipping, saving time and reducing paperwork</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/cs_section_2.97a14b18.webp&w=640&q=73',
)}
</image:loc>
</image:image>
<image:image>
<image:title>Urgent Delivery Needs</image:title>
<image:caption>Healthcare provider secured reliable, timely delivery of medical supplies via expedited freight</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/cs_section_3.c14b0134.webp&w=640&q=73',
)}
</image:loc>
</image:image>
<image:image>
<image:title>Eco-Friendly Shipping Options</image:title>
<image:caption>Environmentally-conscious retailer adopted sustainable shipping practices through FreightRate</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/cs_section_4.d78e1a39.webp&w=640&q=73',
)}
</image:loc>
</image:image>
<image:image>
<image:title>Heavy Machinery Transportation</image:title>
<image:caption>Industrial company transported heavy machinery safely and cost-effectively via FTL freight</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/cs_section_5.41c4b312.webp&w=640&q=73',
)}
</image:loc>
</image:image>
<image:image>
<image:title>Seasonal Shipping Fluctuations</image:title>
<image:caption>Retail business managed peak-season freight demand without overpaying during off-peak periods</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/cs_section_6.1f426f74.webp&w=640&q=73',
)}
</image:loc>
</image:image>
<image:image>
<image:title>Customized Freight Solutions</image:title>
<image:caption>Specialized goods manufacturer delivered damage-free with custom handling and temperature requirements</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/cs_section_7.9917781e.webp&w=640&q=73',
)}
</image:loc>
</image:image>
<image:image>
<image:title>Streamlining Logistics for Startups</image:title>
<image:caption>Startup reduced logistical hassles and shipping costs using instant freight quotes on FreightRate</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/cs_section_8.6593f2d6.webp&w=640&q=73',
)}
</image:loc>
</image:image>
<image:image>
<image:title>Enhanced Tracking for High-Value Cargo</image:title>
<image:caption>Luxury goods company gained security and peace of mind for high-value shipment tracking</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/cs_section_9.5bb82032.webp&w=640&q=73',
)}
</image:loc>
</image:image>
<image:image>
<image:title>Reliable Transportation for Seasonal Agricultural Products</image:title>
<image:caption>Agricultural business delivered fresh produce on time via temperature-controlled freight transport</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/cs_section_10.91b045d8.webp&w=640&q=73',
)}
</image:loc>
</image:image>
</url>
<url>
<loc>https://freightrate.com/contact/</loc>
<lastmod>2025-01-27T16:25:31+01:00</lastmod>
<priority>0.2</priority>
<image:image>
<image:title>Contact Freight Rate — Get in Touch with Our Expert Team</image:title>
<image:caption>Reach out to our logistics experts for freight quotes, support, and shipping assistance</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/contact-hero-bg.fce38838.webp&w=16&q=79',
)}
</image:loc>
</image:image>
<image:image>
<image:title>Online Freight Inquiry Form</image:title>
<image:caption>Submit your freight quote request or service inquiry through our online contact form</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/contact_form_banner.4a4896da.webp&w=1920&q=75',
)}
</image:loc>
</image:image>
<image:image>
<image:title>Talk to Our Logistics Experts</image:title>
<image:caption>Our team of freight and logistics professionals is ready to help with your shipping needs</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/experts-avatar-group.de66dcea.webp&w=384&q=75',
)}
</image:loc>
</image:image>
</url>
<url>
<loc>https://freightrate.com/faq/</loc>
<lastmod>2025-01-27T16:25:31+01:00</lastmod>
<priority>0.2</priority>
<image:image>
<image:title>Freight Rate FAQs: Answers to Your Common Questions</image:title>
<image:caption>Frequently asked questions to help you navigate freight quoting, shipping, and our platform</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/faq-hero-bg.d8ebda90.webp&w=16&q=79',
)}
</image:loc>
</image:image>
<image:image>
<image:title>Got More Questions? Contact FreightRate</image:title>
<image:caption>Our team is ready to answer any additional freight shipping questions you may have</image:caption>
<image:loc>
${escapeXml(
  'https://freightrate.com/_next/image/?url=/_next/static/media/cta-truck.f9defd94.webp&w=1920&q=75',
)}
</image:loc>
</image:image>
</url>
<url>
<loc>https://freightrate.com/terms/</loc>
<lastmod>2025-01-27T16:25:31+01:00</lastmod>
<priority>0.2</priority>
</url>
<url>
<loc>https://freightrate.com/privacy-policy/</loc>
<lastmod>2025-01-27T16:25:31+01:00</lastmod>
<priority>0.2</priority>
</url>
<url>
<loc>https://freightrate.com/cookies/</loc>
<lastmod>2025-01-27T16:25:31+01:00</lastmod>
<priority>0.2</priority>
</url>
 ${posts
   .map((post) => {
     const ogImageUrl = post?.mainImage && urlFor(post?.mainImage).width(1200).url();
     return ` <url>
       <loc>https://freightrate.com/blog/${post.slug.current}</loc>
       <lastmod>${post._updatedAt.replace('Z', '+00:00')}</lastmod>
       <priority>${post.sitemapPriority ? post.sitemapPriority : '0.6'}</priority>
   ${
     ogImageUrl
       ? ` <image:image>
      <image:title>${escapeXml(post.title)}</image:title>
      <image:caption>${escapeXml(post.shortDescription || post.title)}</image:caption>
      <image:loc>
        ${escapeXml(ogImageUrl)}
      </image:loc>
      </image:image>`
       : ''
   }
      
      </url>`;
   })
   .join('')}
     ${carriers
       .map((carrier) => {
         const ogImageUrl = carrier?.mainImage && urlFor(carrier?.mainImage).width(1200).url();
         return ` <url>
       <loc>https://freightrate.com/carriers/${carrier.slug.current}</loc>
       <lastmod>${carrier._updatedAt.replace('Z', '+00:00')}</lastmod>
       <priority>0.80</priority>
    ${
      ogImageUrl
        ? ` <image:image>
      <image:title>${escapeXml(carrier.title)} | Freight Rate Carrier</image:title>
      <image:caption>${escapeXml(
        carrier.seoDesc || `${carrier.title} freight carrier — shipping solutions on FreightRate`,
      )}</image:caption>
      <image:loc>
        ${escapeXml(ogImageUrl)}
      </image:loc>
      </image:image>`
        : ''
    }
      </url>`;
       })
       .join('')}
      </urlset>
 `;
}

function SiteMap() {}

export async function getServerSideProps({ res }) {
  // @ts-ignore
  const posts = await sanityClient.fetch(groq`
  *[_type == "post"] | order(sitemapPriority desc) { 
    slug, _updatedAt, sitemapPriority, mainImage, title, shortDescription
  }`);
  // @ts-ignore
  const carriers = await sanityClient.fetch(groq`
  *[_type == "carriers"] {
    slug, _updatedAt, mainImage, title, seoDesc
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
