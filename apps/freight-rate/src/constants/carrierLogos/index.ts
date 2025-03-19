import { StaticImageData } from 'next/image';
import FORWARD from '../../../public/assets/images/carriers-logo/FORWARD_logo_rgb.png';
import CrossCountryFreightSolutions from '../../../public/assets/images/carriers-logo/crosscountry-freight-solutions-hd-png-download.png';
import MagnumLogo from '../../../public/assets/images/carriers-logo/MagnumLogo.png';
import Dugan from '../../../public/assets/images/carriers-logo/dugan.png';
import Estes from '../../../public/assets/images/carriers-logo/estes.svg';
import StandardForwarding from '../../../public/assets/images/carriers-logo/standard-forwarding.png';
import ABF from '../../../public/assets/images/carriers-logo/ABF_Freight_System_logo.png';
import AciTracking from '../../../public/assets/images/carriers-logo/AciTracking.png';
import ATC from '../../../public/assets/images/carriers-logo/ACTLogo15.png';
import AduiepyleLogo from '../../../public/assets/images/carriers-logo/aduiepyle-logo-registered-transparent.png';
import Tforce from '../../../public/assets/images/carriers-logo/app-tforce-freight.png';
import Averitt from '../../../public/assets/images/carriers-logo/averitt-express-vector-logo.png';
import FedexFreight from '../../../public/assets/images/carriers-logo/fedex-freight.jpg';
import TheCustomCompanies from '../../../public/assets/images/carriers-logo/The_Custom_Companies.png';
import DaylightTransport from '../../../public/assets/images/carriers-logo/daylight-transport-seeklogo.svg';
import DD from '../../../public/assets/images/carriers-logo/DD.png';
import DF from '../../../public/assets/images/carriers-logo/DF-Logo-Color.png';
import DHE from '../../../public/assets/images/carriers-logo/DHE.png';
import DLT from '../../../public/assets/images/carriers-logo/dot-line-transportation.png';
import GLS from '../../../public/assets/images/carriers-logo/general-logistics-systems-gls-vector-logo-2022.svg.webp';
import AberdenEx from '../../../public/assets/images/carriers-logo/aberdeen-ex.png';
import SuttonTransportation from '../../../public/assets/images/carriers-logo/Sutton-Transportation.png';
import PaceMotor from '../../../public/assets/images/carriers-logo/pace-motor.png';
import OAK from '../../../public/assets/images/carriers-logo/OakHarbor_eSX_Logo_Color_Final.png';
import OldDominionFreightLine from '../../../public/assets/images/carriers-logo/Old_Dominion_Freight_Line,_Inc._Logo.png';
import PittOhio from '../../../public/assets/images/carriers-logo/Pitt_Ohio_logo.png';
import RLCarriers from '../../../public/assets/images/carriers-logo/R+L_Carriers_logo.png';
import Roadrunner from '../../../public/assets/images/carriers-logo/roadrunner.png';
import Saia from '../../../public/assets/images/carriers-logo/Saia-Logo.png';
import SSS from '../../../public/assets/images/carriers-logo/sss.png';
import Taxair from '../../../public/assets/images/carriers-logo/taxair-logo.svg';
import Total from '../../../public/assets/images/carriers-logo/total-logo.png';
import USRoad from '../../../public/assets/images/carriers-logo/us-road-freight.jpg';
import XPO from '../../../public/assets/images/carriers-logo/xpo-logistics-vector-logo.png';
import Sunset from '../../../public/assets/images/carriers-logo/sunset.png';
import ClearLane from '../../../public/assets/images/carriers-logo/clear-line.png';
import Frontline from '../../../public/assets/images/carriers-logo/frontline.jpg';
import BestOE from '../../../public/assets/images/carriers-logo/btvp.png';
import EDI from '../../../public/assets/images/carriers-logo/EDI.png';
import Glovallink from '../../../public/assets/images/carriers-logo/Glovallink-Logo.png';
import Ward from '../../../public/assets/images/carriers-logo/Ward-TLC.png';
import Dohrn from '../../../public/assets/images/carriers-logo/dohrn.svg';
import CTII from '../../../public/assets/images/carriers-logo/ctii.png';
import WARW from '../../../public/assets/images/carriers-logo/warw.png';
import RETL from '../../../public/assets/images/carriers-logo/retl.png';
import BBFG from '../../../public/assets/images/carriers-logo/bbf.png';
import SMTL from '../../../public/assets/images/carriers-logo/smtl.png';
import NUMK from '../../../public/assets/images/carriers-logo/numk.png';
import JLEI from '../../../public/assets/images/carriers-logo/jlei.png';
import VSXP from '../../../public/assets/images/carriers-logo/vsxp.png';

type CarrierLogosType = {
  img: StaticImageData;
  carrierSCAC: string;
};
export const carrierLogos: CarrierLogosType[] = [
  {
    img: FORWARD,
    carrierSCAC: 'FWDN',
  },
  {
    img: CrossCountryFreightSolutions,
    carrierSCAC: 'CCYQ',
  },
  {
    img: MagnumLogo,
    carrierSCAC: 'MGUL',
  },
  {
    img: Dugan,
    carrierSCAC: 'DUBL',
  },
  {
    img: Estes,
    carrierSCAC: 'EXLA',
  },
  {
    img: StandardForwarding,
    carrierSCAC: 'STDF',
  },
  {
    img: ABF,
    carrierSCAC: 'ABFS',
  },
  {
    img: AciTracking,
    carrierSCAC: 'AGCE',
  },
  {
    img: ATC,
    carrierSCAC: 'AACT',
  },
  {
    img: AduiepyleLogo,
    carrierSCAC: 'PYLE',
  },
  {
    img: Tforce,
    carrierSCAC: 'UPGF',
  },
  {
    img: Tforce,
    carrierSCAC: 'TFIN',
  },
  {
    img: Averitt,
    carrierSCAC: 'AVRT',
  },
  {
    img: FedexFreight,
    carrierSCAC: 'FXFR',
  },
  {
    img: TheCustomCompanies,
    carrierSCAC: 'CTBV',
  },
  {
    img: DaylightTransport,
    carrierSCAC: 'DYLT',
  },
  {
    img: DD,
    carrierSCAC: 'DBDE',
  },
  {
    img: DF,
    carrierSCAC: 'DAFG',
  },
  {
    img: DHE,
    carrierSCAC: 'DPHE',
  },
  {
    img: DLT,
    carrierSCAC: 'DOLR',
  },
  {
    img: GLS,
    carrierSCAC: 'MTVL',
  },
  {
    img: AberdenEx,
    carrierSCAC: 'ABNE',
  },
  {
    img: SuttonTransportation,
    carrierSCAC: 'SUON',
  },
  {
    img: PaceMotor,
    carrierSCAC: 'PMLI',
  },
  {
    img: OAK,
    carrierSCAC: 'OAKH',
  },
  {
    img: OldDominionFreightLine,
    carrierSCAC: 'ODFL',
  },
  {
    img: PittOhio,
    carrierSCAC: 'PITD',
  },

  {
    img: RLCarriers,
    carrierSCAC: 'RLCA',
  },
  {
    img: Roadrunner,
    carrierSCAC: 'RDFS',
  },
  {
    img: Saia,
    carrierSCAC: 'SAIA',
  },
  {
    img: SSS,
    carrierSCAC: 'SEFL',
  },
  {
    img: Taxair,
    carrierSCAC: 'TAXA',
  },

  {
    img: Total,
    carrierSCAC: 'TOTL',
  },
  {
    img: USRoad,
    carrierSCAC: 'USRD',
  },
  {
    img: XPO,
    carrierSCAC: 'CNWY',
  },
  {
    img: Sunset,
    carrierSCAC: 'SFPA',
  },
  {
    img: ClearLane,
    carrierSCAC: 'CLNI',
  },
  {
    img: Frontline,
    carrierSCAC: 'FCSY',
  },
  {
    img: BestOE,
    carrierSCAC: 'BTVP',
  },
  {
    img: EDI,
    carrierSCAC: 'EDXI',
  },
  {
    img: Glovallink,
    carrierSCAC: 'GVKC',
  },
  {
    img: Ward,
    carrierSCAC: 'WARD',
  },
  {
    img: Dohrn,
    carrierSCAC: 'DHRN',
  },
  {
    img: CTII,
    carrierSCAC: 'CTII',
  },
  {
    img: WARW,
    carrierSCAC: 'WARW',
  },
  {
    img: RETL,
    carrierSCAC: 'RETL',
  },
  {
    img: BBFG,
    carrierSCAC: 'BBFG',
  },
  {
    img: SMTL,
    carrierSCAC: 'SMTL',
  },
  {
    img: NUMK,
    carrierSCAC: 'NUMK',
  },
  {
    img: JLEI,
    carrierSCAC: 'JLEI',
  },
  {
    img: VSXP,
    carrierSCAC: 'VSXP',
  },
];
