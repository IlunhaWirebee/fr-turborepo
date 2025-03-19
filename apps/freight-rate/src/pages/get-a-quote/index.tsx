import GetAQuoteFeature from '@/features/GetAQuoteFeature';

export default function GetAQuote({ quoteAction, quoteId, query }) {
  return (
    <>
      <GetAQuoteFeature query={{ quoteAction, quoteId, ...query }} />
    </>
  );
}

export async function getServerSideProps({ query }) {
  const quoteAction = query?.quoteAction;
  const quoteId = query?.quoteId;
  if (!quoteAction || !quoteId) {
    return {
      props: {
        query,
        quoteAction: null,
        quoteId: null,
      },
    };
  }

  return {
    props: { query, quoteAction, quoteId },
  };
}
