import { useState } from 'react';
import { useTAI } from './useTAI';
import { FormikValues, useFormikContext } from 'formik';
import { TerminalInfoRequest } from '@/@types/TAI';

export const useTerminalInfo = () => {
  const [terminalInfo, setTerminalInfo] = useState('');
  const [terminalInfoVisibility, setTerminalInfoVisibility] = useState(false);
  const [terminalInfoErrorState, setTerminalInfoErrorState] = useState(false);
  const { values } = useFormikContext();

  async function loadTerminalInfo(scac: string, serviceLevel: string) {
    const { getTerminalInfo } = useTAI();
    const serviceLevels = {
      Normal: 0,
      Economy: 5040,
      Priority: 5050,
      'Guaranteed End of Day': 1340,
      'Guaranteed by 5PM': 1390,
      'Guaranteed By Morning': 1345,
      'Guaranteed By Noon': 1350,
      'Guaranteed Hourly Window': 1500,
      'Guaranteed Exclusive Use': 1450,
    };

    const { originCountry, originZip, destinationZip, destinationCountry } = values as FormikValues;

    const body: TerminalInfoRequest = {
      scac,
      serviceLevel: serviceLevels[serviceLevel],
      originZip: originZip,
      originCountry: originCountry === 1 ? 'USA' : 'Canada',
      destinationZip: destinationZip,
      destinationCountry: destinationCountry === 1 ? 'USA' : 'Canada',
    };
    setTerminalInfoErrorState(false);
    setTerminalInfo('');
    setTerminalInfoVisibility(true);

    try {
      const result = await getTerminalInfo(body);
      setTerminalInfo(result.terminalInfoResponse);
    } catch (error) {
      setTerminalInfoErrorState(true);
    }
  }
  return {
    terminalInfo,
    terminalInfoVisibility,
    terminalInfoErrorState,
    setTerminalInfoVisibility,
    loadTerminalInfo,
  };
};
