import { ConfirmEmailFeature } from '@/features/ConfirmEmailFeature';
import { apiDrizzleHelpers } from '@/lib/apiDrizzleHelpers';
export default function ConfirmEmail({ email, refreshToken, showResendButton }) {
  return (
    <ConfirmEmailFeature
      email={email}
      refreshToken={refreshToken}
      showResendButton={showResendButton}
    />
  );
}

export async function getServerSideProps({ query }) {
  const { getLifetimeTokenByEmail } = apiDrizzleHelpers();
  let showResendButton = false;
  if (query.email) {
    showResendButton = !!(await getLifetimeTokenByEmail(query.email));
  }

  return {
    props: {
      email: query?.email || null,
      refreshToken: query?.refreshToken || null,
      showResendButton,
    },
  };
}
