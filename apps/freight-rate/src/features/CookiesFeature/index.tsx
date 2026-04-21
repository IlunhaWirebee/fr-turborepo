import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { Container } from '@/components/Shared/Container';
import { Section } from '@/components/Shared/Section';
import { HeadingH1 } from '@/components/Typography/HeadingH1';
import { UlList } from '@/components/Typography/List/UlList';
import { Paragraph } from '@/components/Typography/Paragraph';
import Head from 'next/head';
import { BreadcrumbJsonLd } from '@/components/Shared/BreadcrumbJsonLd';

export function CookiesFeature() {
  return (
    <>
      <Head>
        <title>Cookie Policy | Freight Rate</title>
        <meta
          name="description"
          content="Platform cookie policies and procedures on the collection, use and disclosure of Your information when You use the Service and tells You about Your privacy rights."
        />
        <BreadcrumbJsonLd
          items={[
            { name: 'Home', item: 'https://freightrate.com/' },
            { name: 'Cookie Policy', item: 'https://freightrate.com/cookies/' },
          ]}
        />
      </Head>
      <Header whiteBg />
      <Section className="pt-14">
        <Container>
          <HeadingH1 className="text-left">Cookie Policy for freightrate.com</HeadingH1>
          <Paragraph className="mt-5">
            This is the Cookie Policy for freightrate.com, accessible from https://freightrate.com
          </Paragraph>
          <Paragraph className="mt-5">
            <strong>What Are Cookies</strong>
          </Paragraph>
          <Paragraph className="mt-5">
            As is common practice with almost all professional websites this site uses cookies,
            which are tiny files that are downloaded to your computer, to improve your experience.
            This page describes what information they gather, how we use it and why we sometimes
            need to store these cookies. We will also share how you can prevent these cookies from
            being stored however this may downgrade or 'break' certain elements of the sites
            functionality.
          </Paragraph>

          <Paragraph className="mt-5">
            <strong>How We Use Cookies</strong>
          </Paragraph>
          <Paragraph className="mt-5">
            We use cookies for a variety of reasons detailed below. Unfortunately in most cases
            there are no industry standard options for disabling cookies without completely
            disabling the functionality and features they add to this site. It is recommended that
            you leave on all cookies if you are not sure whether you need them or not in case they
            are used to provide a service that you use.
          </Paragraph>
          <Paragraph className="mt-5">
            <strong>Disabling Cookies</strong>
          </Paragraph>
          <Paragraph className="mt-5">
            You can prevent the setting of cookies by adjusting the settings on your browser (see
            your browser Help for how to do this). Be aware that disabling cookies will affect the
            functionality of this and many other websites that you visit. Disabling cookies will
            usually result in also disabling certain functionality and features of the this site.
            Therefore it is recommended that you do not disable cookies. This Cookies Policy was
            created with the help of the{' '}
            <a
              href="https://www.cookiepolicygenerator.com/cookie-policy-generator/"
              target="_blank"
              rel="nofollow"
              className="underline"
            >
              Cookies Policy Generator
            </a>
            .
          </Paragraph>
          <Paragraph className="mt-5">
            <strong>The Cookies We Set</strong>
          </Paragraph>
          <UlList
            listItems={[
              <>
                {' '}
                <Paragraph>Account related cookies</Paragraph>
                <Paragraph className="mt-3">
                  If you create an account with us then we will use cookies for the management of
                  the signup process and general administration. These cookies will usually be
                  deleted when you log out however in some cases they may remain afterwards to
                  remember your site preferences when logged out.
                </Paragraph>
              </>,
              <>
                <Paragraph>Login related cookies</Paragraph>
                <Paragraph className="mt-3">
                  We use cookies when you are logged in so that we can remember this fact. This
                  prevents you from having to log in every single time you visit a new page. These
                  cookies are typically removed or cleared when you log out to ensure that you can
                  only access restricted features and areas when logged in.
                </Paragraph>
              </>,
              <>
                <Paragraph>Email newsletters related cookies</Paragraph>
                <Paragraph className="mt-3">
                  This site offers newsletter or email subscription services and cookies may be used
                  to remember if you are already registered and whether to show certain
                  notifications which might only be valid to subscribed/unsubscribed users.
                </Paragraph>
              </>,
              <>
                <Paragraph>Orders processing related cookies</Paragraph>
                <Paragraph className="mt-3">
                  This site offers e-commerce or payment facilities and some cookies are essential
                  to ensure that your order is remembered between pages so that we can process it
                  properly.
                </Paragraph>
              </>,
              <>
                <Paragraph>Surveys related cookies</Paragraph>
                <Paragraph className="mt-3">
                  From time to time we offer user surveys and questionnaires to provide you with
                  interesting insights, helpful tools, or to understand our user base more
                  accurately. These surveys may use cookies to remember who has already taken part
                  in a survey or to provide you with accurate results after you change pages.
                </Paragraph>
              </>,
              <>
                <Paragraph>Forms related cookies</Paragraph>
                <Paragraph className="mt-3">
                  When you submit data to through a form such as those found on contact pages or
                  comment forms cookies may be set to remember your user details for future
                  correspondence.
                </Paragraph>
              </>,
              <>
                <Paragraph>Site preferences cookies</Paragraph>
                <Paragraph className="mt-3">
                  In order to provide you with a great experience on this site we provide the
                  functionality to set your preferences for how this site runs when you use it. In
                  order to remember your preferences we need to set cookies so that this information
                  can be called whenever you interact with a page is affected by your preferences.
                </Paragraph>
              </>,
            ]}
          />

          <Paragraph className="mt-5">
            <strong>Third Party Cookies</strong>
          </Paragraph>
          <Paragraph className="mt-5">
            In some special cases we also use cookies provided by trusted third parties. The
            following section details which third party cookies you might encounter through this
            site.
          </Paragraph>
          <UlList
            listItems={[
              <>
                <Paragraph>
                  This site uses Google Analytics which is one of the most widespread and trusted
                  analytics solution on the web for helping us to understand how you use the site
                  and ways that we can improve your experience. These cookies may track things such
                  as how long you spend on the site and the pages that you visit so we can continue
                  to produce engaging content.
                </Paragraph>
                <Paragraph className="mt-3 ">
                  For more general information on cookies, please read{' '}
                  <a
                    href="https://www.cookiepolicygenerator.com/sample-cookies-policy/"
                    target="_blank"
                    rel="nofollow"
                    className="underline"
                  >
                    the Cookies Policy article
                  </a>
                  .
                </Paragraph>
              </>,
              <Paragraph>
                From time to time we test new features and make subtle changes to the way that the
                site is delivered. When we are still testing new features these cookies may be used
                to ensure that you receive a consistent experience whilst on the site whilst
                ensuring we understand which optimizations our users appreciate the most.
              </Paragraph>,
              <Paragraph>
                As we sell products it's important for us to understand statistics about how many of
                the visitors to our site actually make a purchase and as such this is the kind of
                data that these cookies will track. This is important to you as it means that we can
                accurately make business predictions that allow us to monitor our advertising and
                product costs to ensure the best possible price.
              </Paragraph>,
              <Paragraph>
                We also use social media buttons and/or plugins on this site that allow you to
                connect with your social network in various ways. For these to work the social media
                sites; will set cookies through our site which may be used to enhance your profile
                on their site or contribute to the data they hold for various purposes outlined in
                their respective privacy policies.
              </Paragraph>,
            ]}
          />

          <Paragraph className="mt-5">
            <strong>More Information</strong>
          </Paragraph>
          <Paragraph className="mt-5">
            Hopefully that has clarified things for you and as was previously mentioned if there is
            something that you aren't sure whether you need or not it's usually safer to leave
            cookies enabled in case it does interact with one of the features you use on our site.
          </Paragraph>
          <Paragraph className="mt-5">
            For more general information on cookies, please read{' '}
            <a
              href="https://www.cookiepolicygenerator.com/sample-cookies-policy/"
              target="_blank"
              rel="nofollow"
              className="underline"
            >
              the Cookies Policy article
            </a>
            .
          </Paragraph>
          <Paragraph className="mt-5">
            However if you are still looking for more information then you can contact us through
            one of our preferred contact methods:
          </Paragraph>
          <UlList
            listItems={[
              <>
                Email:
                <a className="underline" href="mailto:info@freightrate.com">
                  info@freightrate.com
                </a>
              </>,
            ]}
          />
        </Container>
      </Section>

      <Footer />
    </>
  );
}
