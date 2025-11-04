import { SignUpFeatureWrapper } from '@/components/Auth/SignUpFeature';

export default function SignUp({ query }) {
  return <SignUpFeatureWrapper query={query} />;
}

export const getServerSideProps = async ({ query }) => {
  return { props: { query } };
};
