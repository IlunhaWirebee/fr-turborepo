'use client';
import Head from 'next/head';
import config from '../../../../sanity.config';
import { NextStudio } from 'next-sanity/studio';
export default function AdminCmsPage() {
  return (
    <>
      <Head>
        <meta name="robots" content="noindex" />
      </Head>
      <div>
        <NextStudio config={config}></NextStudio>
      </div>
    </>
  );
}
