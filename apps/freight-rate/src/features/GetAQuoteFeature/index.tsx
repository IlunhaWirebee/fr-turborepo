import { useState } from 'react';
import { Formik } from 'formik';
import * as Yup from 'yup';
import { ShippingQuote } from '@/@types/TAI';
import { FirstTabStep } from './components/FirstTab/FirstTabStep';
import { Tab, Tabs } from '@/components/Tabs';
import { SecondTabStep } from '@/features/GetAQuoteFeature/components/SecondTab/SecondTabStep';
import { Container } from '@/components/Shared/Container';
import { Paragraph } from '@/components/Typography/Paragraph';
import { Modal } from '@/components/Shared/Modal';
import {
  useGetAQuoteFeature,
  useGetLineItemFromUrl,
  useGetSavedQuotes,
} from '@/hooks/useGetAQuoteFeature';
import Head from 'next/head';
import { ThirdTabStep } from './components/ThirdStep';
import { unitsState } from '@/states/company';
import { useRecoilState, useRecoilValue } from 'recoil';
import { useGetDefaultUnitsForQuoteForm } from '@/hooks/useItemCatalog';
import { userState } from '@/states/user';
import { DashboardMainSlot } from '@/components/Dashboard/MainSlot';
import { FourthTabStep } from './components/FourthTabStep';
import { getAQuoteLoginModalState } from '@/states';
import { LoginForm } from '../LoginFeature';
import { HeadingH1 } from '@/components/Typography/HeadingH1';
import { axiosTimeoutError } from './components/Constants';
import { Button } from '@/components/Shared/Button';
import { useGetDwollaUnNotifiedCustomer } from '@/hooks/usePayments';

interface QuotesResponseError {
  state: boolean;
  type: 'ECONNABORTED' | 'SERVER_ERROR' | '';
}

export default function GetAQuoteFeature({ query }) {
  const { user } = useRecoilValue(userState);
  const { defaultUnits } = useRecoilValue(unitsState);
  const initialDataLoading = user && query?.quoteId;
  const [isDataLoading, setIsDataLoading] = useState(initialDataLoading);

  const [currentTabStep, setCurrentTabStep] = useState(1);
  const [quotes, setQuotes] = useState<ShippingQuote[]>();
  const [quotesEmptyState, setQuotesEmptyState] = useState<boolean>(false);
  const [isLoading, setLoading] = useState<boolean>(false);
  const [quotesResponseError, setQuotesResponseError] = useState<QuotesResponseError>({
    state: false,
    type: '',
  });
  const [validationSchema, setValidationSchema] = useState<Yup.ObjectSchema<{}> | undefined>(
    Yup.object({
      shipmentType: Yup.string().required('Required'),
      origin: Yup.string().required('Required'),
      destination: Yup.string().required('Required'),
      originAccessorialsType: Yup.string().required('Required'),
      destinationAccessorialsType: Yup.string().required('Required'),
      units: Yup.string().required('Required'),
      pickUpDate: Yup.string().required('Required'),
      lineItems: Yup.array().of(
        Yup.object().shape({
          itemDescription: Yup.string().required('Required').max(256, 'Description too long'),
          weight: Yup.number()
            .positive('Please enter a valid value')
            .max(1000000, 'Please enter a valid value')
            .required('Required'),
          quantity: Yup.number()
            .positive('Please enter a valid value')
            .max(1000000, 'Please enter a valid value')
            .required('Required'),
          packaging: Yup.string().required('Required'),
          length: Yup.number()
            .positive('Please enter a valid value')
            .max(1000000, 'Please enter a valid value')
            .required('Required'),
          width: Yup.number()
            .positive('Please enter a valid value')
            .max(1000000, 'Please enter a valid value')
            .required('Required'),
          height: Yup.number()
            .positive('Please enter a valid value')
            .max(1000000, 'Please enter a valid value')
            .required('Required'),
          freightClass: Yup.number().required('Required'),
        }),
      ),
    }),
  );

  const { onFormSubmit } = useGetAQuoteFeature();
  useGetDefaultUnitsForQuoteForm();
  useGetDwollaUnNotifiedCustomer();

  return (
    <>
      <DashboardMainSlot>
        <Head>
          <meta name="robots" content="noindex" />
        </Head>

        <div className="bg-gray-50">
          <Container className="md:px-8 sm:px-0 px-0">
            <div className="py-12">
              <div className="md:pl-0 pl-4">
                <h1 className="text-gray-900 text-3xl font-semibold mb-1">Get Instant Quotes</h1>
                <Paragraph>Get started by entering some details of your shipment.</Paragraph>
              </div>
              <Formik
                enableReinitialize={true}
                initialValues={{
                  shipmentType: 'ltl',
                  originZip: '',
                  originState: '',
                  originCity: '',
                  origin: '',
                  originPositions: {
                    lat: '',
                    lng: '',
                  },
                  destination: '',
                  originCountry: '',
                  destinationZip: '',
                  destinationState: '',
                  destinationCity: '',
                  destinationPositions: {
                    lat: '',
                    lng: '',
                  },
                  destinationCountry: '',
                  distance: '',
                  units: defaultUnits,
                  stackable: false,
                  mawbNumber: '',
                  loadReleaseNumber: '',
                  hawbNumber: '',
                  lastFreeDay: '',
                  originAccessorials: [],
                  destinationAccessorials: [],
                  originAccessorialsType: undefined,
                  originAccessorialBusinesDockAndForkliftSelected: true,
                  destinationAccessorialBusinesDockAndForkliftSelected: true,
                  destinationAccessorialsType: undefined,
                  lineItems: [
                    {
                      itemDescription: '',
                      nmfc: '',
                      weight: '',
                      quantity: '',
                      packaging: undefined,
                      length: '',
                      width: '',
                      height: '',
                      freightClass: undefined,
                      hazardousMaterials: false,
                      UNNumber: '',
                      packingGroup: undefined,
                      saveToCatalog: true,
                      itemSavedToCatalog: false,
                    },
                  ],
                  pickUpDate: '',
                  'sort-by': 'best-price',
                  'filter-by-guaranteed': '',
                  shipmentDetails: '',
                }}
                validationSchema={validationSchema}
                onSubmit={async (values, { setFieldValue, setFieldError }) => {
                  await onFormSubmit(
                    values,
                    setFieldValue,
                    setFieldError,
                    setLoading,
                    setQuotesEmptyState,
                    setQuotesResponseError,
                    setQuotes,
                    setCurrentTabStep,
                    user,
                  );
                }}
              >
                {({ values, errors, setFieldValue, setValues, submitForm }) => {
                  useGetSavedQuotes(
                    user,
                    query,
                    setIsDataLoading,
                    setValues,
                    defaultUnits,
                    submitForm,
                  );
                  useGetLineItemFromUrl(query, values, setValues);

                  return (
                    <>
                      <Tabs currentTabStep={currentTabStep}>
                        <Tab label={'01. Get Quotes'} isDisable={false} tabNumber={1}>
                          <FirstTabStep
                            setFieldValue={setFieldValue}
                            values={values}
                            quotesEmptyState={quotesEmptyState}
                            setQuotesEmptyState={setQuotesEmptyState}
                            className={isDataLoading && 'blur-[10px]'}
                            validationSchema={validationSchema}
                            setValidationSchema={setValidationSchema}
                          />
                        </Tab>
                        <Tab
                          label={'02. Select Quotes'}
                          isDisable={currentTabStep === 1}
                          tabNumber={2}
                        >
                          <SecondTabStep
                            quotes={quotes}
                            setCurrentTabStep={setCurrentTabStep}
                            setQuotes={setQuotes}
                            setQuotesLoading={setLoading}
                            user={user}
                          />
                        </Tab>
                        <Tab
                          label={'03. Shipment Details'}
                          isDisable={currentTabStep < 3}
                          tabNumber={3}
                        >
                          <ThirdTabStep
                            setCurrentTabStep={setCurrentTabStep}
                            setQuotes={setQuotes}
                            setQuotesLoading={setLoading}
                          />
                        </Tab>
                        <Tab
                          label={'04. Book Shipment'}
                          isDisable={currentTabStep < 4}
                          tabNumber={4}
                        >
                          <FourthTabStep setCurrentTabStep={setCurrentTabStep} />
                        </Tab>
                      </Tabs>
                    </>
                  );
                }}
              </Formik>
            </div>
          </Container>
        </div>
        <LoginModal />

        <QuotePreloader
          modalState={isLoading}
          quotesResponseError={quotesResponseError}
          setQuotesResponseError={setQuotesResponseError}
          setLoading={setLoading}
        />
        <script
          id="inline-script"
          type="text/javascript"
          dangerouslySetInnerHTML={{
            __html: `!function(e,s){
              (o=s.createElement('script')).src='https://s.opensend.com/os.min.js',o.async=!0,o.setAttribute('ostyp','6311ae17'),o.setAttribute('osid','4400E78B'),(t=s.getElementsByTagName('script')[0]).parentNode.insertBefore(o,t)
            }(window,document);`,
          }}
        ></script>
      </DashboardMainSlot>
    </>
  );
}
const LoginModal = () => {
  const [modalState, setModalState] = useRecoilState(getAQuoteLoginModalState);
  return (
    <div>
      <Modal
        onCloseModal={() => {
          setModalState(false);
        }}
        className="sm:w-[90vw] max-w-[500px] w-[95vw] p-4 sm:p-8 pt-10 relative z-[101]"
        modalState={modalState}
        onCloseByClickOnBackdrop={false}
        overlayClassName="bg-transparent"
      >
        <div className="flex flex-col items-center justify-start w-full ">
          <div className="w-full max-w-[360px]">
            <HeadingH1 className="sm:text-3xl sm:leading-[38px] mb-3 text-center">
              Log in to your account
            </HeadingH1>
            <Paragraph className="text-center mb-8">
              Welcome back! Please enter your details.
            </Paragraph>
            <LoginForm onSuccess={() => setModalState(false)} />
          </div>
        </div>
      </Modal>
    </div>
  );
};

export const QuotePreloader = ({
  quotesResponseError,
  setQuotesResponseError,
  setLoading,
  modalState,
}) => {
  return (
    <Modal
      modalState={modalState}
      className="sm:w-[400px] w-[320px]"
      isLoading={!quotesResponseError.state}
      onCloseByClickOnBackdrop={false}
      showCloseIcon={false}
      onCloseModal={() => {
        setLoading(false);
        setQuotesResponseError({ state: false, type: '' });
      }}
      loadingBody={
        <>
          <div className="text-lg font-semibold mb-1 text-gray-900">Search is in Progress...</div>
          <div className="text-sm text-gray-600 text-center">
            Please wait while we are searching for best carriers for your shipment. Thank you for
            your patience.
          </div>
        </>
      }
      isError={quotesResponseError.state}
      errorBody={
        quotesResponseError.type === axiosTimeoutError && (
          <>
            <div className="text-lg font-semibold mb-1 text-gray-900">Request Timed Out</div>
            <div className="text-sm text-gray-600 text-center mb-4">
              Your request could not be processed within the allotted time of 60 seconds. Please try
              again.
            </div>
            <Button
              variant={'tertiary'}
              className="w-full"
              onClick={() => {
                setLoading(false);
                setQuotesResponseError({ state: false, type: '' });
              }}
            >
              Try again
            </Button>
          </>
        )
      }
    ></Modal>
  );
};
