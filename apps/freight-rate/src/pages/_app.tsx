import '@/styles/globals.css';
import type { AppProps } from 'next/app';
import Head from 'next/head';
import { GoogleTagManager } from '@next/third-parties/google';
import Script from 'next/script';
import { RecoilRoot } from 'recoil';
import dynamic from 'next/dynamic';
import { AuthWrapper } from '@/auth/AuthWrapper';
import Salesiq from '@/pages/salesiq';

export default function App({ Component, pageProps }: AppProps) {
  return (
    <>
      <Head>
        <link rel="shortcut icon" href="/favicon.png" type="image/png" sizes="32x32" />
        <link rel="apple-touch-icon" href="/favicon.png" type="image/png" sizes="32x32" />
        <meta name="viewport" content="width=device-width, initial-scale=1"></meta>
        {process.env.NEXT_PUBLIC_API_ENDPOINT_URL !== 'https://freightrate.com' && (
          <meta name="robots" content="noindex"></meta>
        )}
        <meta name="twitter:card" content="summary_large_image"></meta>
        <link rel="preconnect" href="https://fonts.gstatic.com/" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap"
        />
      </Head>

      {process.env.NEXT_PUBLIC_API_ENDPOINT_URL === 'https://freightrate.com' ? (
        <GoogleTagManager gtmId="GTM-M6MQGZMZ" />
      ) : (
        <Script
          type="text/javascript"
          id="hs-script-loader"
          async
          defer
          src="//js.hs-scripts.com/44087161.js"
        ></Script>
      )}

      <RecoilRoot>
        <AuthWrapper>
          <main className={`font-sans`}>{<Component {...pageProps} />}</main>
        </AuthWrapper>
        <Refreshers />
      </RecoilRoot>
      <Salesiq
        widgetCode={'siq0af9797bf76e54dee6a5370030c3b0d1baea3d61a2a8f3638806f5af56486f3e'}
        domain={'https://salesiq.zohopublic.com/widget'}
      />
    </>
  );
}

const Refreshers = () => {
  const TokenRefresher = dynamic(() =>
    import('../components/Auth/TokenRefresher').then((comp) => comp.default),
  );
  const HandleAffiliateUrlParams = dynamic(() =>
    import('../components/HandleAffiliateUrlParams').then((comp) => comp.default),
  );
  const HandleVerifyPhoneUrlParams = dynamic(() =>
    import('../components/HandleVerifyPhoneUrlParams').then((comp) => comp.default),
  );
  return (
    <>
      <TokenRefresher />
      <HandleAffiliateUrlParams />
      <HandleVerifyPhoneUrlParams />
    </>
  );
};
