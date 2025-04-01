type TaiAccessorialType = {
  accessorialCode: string;
  accessorialId: number;
  accessorialName: string;
  accessorialTypeDisplayName: string;
};

type AccessorialType = {
  value: string;
  label: string;
  code: string;
  taiAccessorialIds: number[];
  disableAccessorialIds: number[];
  activeAccessorialIds: number[];
};
// value is the same as accessorialId in TAI (if it exists)
export const originAccessorialsTypes: AccessorialType[] = [
  {
    value: '0',
    code: '',
    label: 'Business with Dock or Forklift',
    taiAccessorialIds: [41, 40, 48, 50, 51],
    disableAccessorialIds: [50],
    activeAccessorialIds: [],
  },
  {
    value: '1',
    code: '',
    label: 'Business without Dock and Forklift',
    taiAccessorialIds: [41, 40, 48, 50, 51],
    disableAccessorialIds: [50],
    activeAccessorialIds: [50],
  },
  {
    value: '55',
    code: 'REP',
    label: 'Residential',
    taiAccessorialIds: [41, 40, 48, 50, 51],
    disableAccessorialIds: [],
    activeAccessorialIds: [50],
  },
  {
    value: '68',
    code: '100P',
    label: 'Airport PU',
    taiAccessorialIds: [41, 40, 48, 50, 51],
    disableAccessorialIds: [],
    activeAccessorialIds: [],
  },
  {
    value: '386',
    code: '',
    label: 'Church Pickup',
    taiAccessorialIds: [41, 40, 48, 50, 51],
    disableAccessorialIds: [],
    activeAccessorialIds: [],
  },
  {
    value: '43',
    code: 'CONTRUCP',
    label: 'Construction Site',
    taiAccessorialIds: [41, 40, 48, 50, 51],
    disableAccessorialIds: [],
    activeAccessorialIds: [],
  },
  {
    value: 'FAP',
    code: 'CONTRUCP',
    label: 'Farm/Ranch Pickup',
    taiAccessorialIds: [41, 40, 48, 50, 51],
    disableAccessorialIds: [],
    activeAccessorialIds: [],
  },
  {
    value: '437',
    code: 'HOSPPICK',
    label: 'Hospital Pickup',
    taiAccessorialIds: [41, 40, 48, 50, 51],
    disableAccessorialIds: [],
    activeAccessorialIds: [],
  },
  {
    value: '86',
    code: 'HOTELPU',
    label: 'Hotel',
    taiAccessorialIds: [41, 40, 48, 50, 51],
    disableAccessorialIds: [],
    activeAccessorialIds: [],
  },
  {
    value: '88',
    code: 'MILPU',
    label: 'Military Base',
    taiAccessorialIds: [41, 40, 48, 50, 51],
    disableAccessorialIds: [],
    activeAccessorialIds: [],
  },
  {
    value: '99',
    code: 'SCHPU',
    label: 'School Pick Up',
    taiAccessorialIds: [41, 40, 48, 50, 51],
    disableAccessorialIds: [],
    activeAccessorialIds: [],
  },
  {
    value: '119',
    code: 'PDSP',
    label: 'Storage Facility Pickup',
    taiAccessorialIds: [41, 40, 48, 50, 51],
    disableAccessorialIds: [],
    activeAccessorialIds: [],
  },
  {
    value: '57',
    code: 'EBP',
    label: 'Trade Show',
    taiAccessorialIds: [41, 40, 48, 50, 51],
    disableAccessorialIds: [],
    activeAccessorialIds: [],
  },
];

export const destinationAccessorialsTypes: AccessorialType[] = [
  {
    value: '0',
    code: '0',
    label: 'Business with Dock and Forklift',
    taiAccessorialIds: [18, 40, 26, 28, 29],
    disableAccessorialIds: [28],
    activeAccessorialIds: [],
  },
  {
    value: '1',
    code: '0',
    label: 'Business without Dock and Forklift',
    taiAccessorialIds: [18, 40, 26, 28, 29],
    disableAccessorialIds: [28],
    activeAccessorialIds: [28],
  },
  {
    value: '31',
    code: 'RESD',
    label: 'Residential',
    taiAccessorialIds: [18, 40, 26, 28, 29],
    disableAccessorialIds: [],
    activeAccessorialIds: [28],
  },
  {
    value: '189',
    code: '100D',
    label: 'Airport DEL',
    taiAccessorialIds: [18, 40, 26, 28, 29],
    disableAccessorialIds: [],
    activeAccessorialIds: [],
  },
  {
    value: '332',
    code: 'CHUD',
    label: 'Church Delivery',
    taiAccessorialIds: [18, 40, 26, 28, 29],
    disableAccessorialIds: [],
    activeAccessorialIds: [],
  },
  {
    value: '20',
    code: 'CONTRUCD',
    label: 'Construction Site',
    taiAccessorialIds: [18, 40, 26, 28, 29],
    disableAccessorialIds: [],
    activeAccessorialIds: [],
  },
  {
    value: '116',
    code: 'FAD',
    label: 'Farm/Ranch Delivery',
    taiAccessorialIds: [18, 40, 26, 28, 29],
    disableAccessorialIds: [],
    activeAccessorialIds: [],
  },
  {
    value: '436',
    code: 'HOSPDELIV',
    label: 'Hospital Delivery',
    taiAccessorialIds: [18, 40, 26, 28, 29],
    disableAccessorialIds: [],
    activeAccessorialIds: [],
  },
  {
    value: '87',
    code: 'HOTELDEL',
    label: 'Hotel',
    taiAccessorialIds: [18, 40, 26, 28, 29],
    disableAccessorialIds: [],
    activeAccessorialIds: [],
  },
  {
    value: '89',
    code: 'MILDEL',
    label: 'Military Base',
    taiAccessorialIds: [18, 40, 26, 28, 29],
    disableAccessorialIds: [],
    activeAccessorialIds: [],
  },
  {
    value: '100',
    code: 'SCHDE',
    label: 'School Delivery',
    taiAccessorialIds: [18, 40, 26, 28, 29],
    disableAccessorialIds: [],
    activeAccessorialIds: [],
  },
  {
    value: '118',
    code: 'PDSD',
    label: 'Storage Facility Delivery',
    taiAccessorialIds: [18, 40, 26, 28, 29],
    disableAccessorialIds: [],
    activeAccessorialIds: [],
  },
  {
    value: '33',
    code: 'EBD',
    label: 'Trade Show',
    taiAccessorialIds: [18, 40, 26, 28, 29],
    disableAccessorialIds: [],
    activeAccessorialIds: [],
  },
];

export const taiAccessorials: TaiAccessorialType[] = [
  {
    accessorialId: 28,
    accessorialName: 'Liftgate',
    accessorialCode: 'LFTD',
    accessorialTypeDisplayName: 'Delivery',
  },
  {
    accessorialId: 50,
    accessorialName: 'Liftgate',
    accessorialCode: 'LFTP',
    accessorialTypeDisplayName: 'Pickup',
  },
  {
    accessorialId: 51,
    accessorialName: 'Limited Access Pickup',
    accessorialCode: 'ACHP',
    accessorialTypeDisplayName: 'Pickup',
  },
  {
    accessorialId: 29,
    accessorialName: 'Limited Access Delivery',
    accessorialCode: 'ACHD',
    accessorialTypeDisplayName: 'Delivery',
  },
  {
    accessorialId: 18,
    accessorialName: 'Appointment',
    accessorialCode: 'APTD',
    accessorialTypeDisplayName: 'Delivery',
  },
  {
    accessorialId: 41,
    accessorialName: 'Appointment',
    accessorialCode: 'APTP',
    accessorialTypeDisplayName: 'Pickup',
  },
  {
    accessorialId: 26,
    accessorialName: 'Inside Delivery',
    accessorialCode: 'IDL',
    accessorialTypeDisplayName: 'Delivery',
  },
  {
    accessorialId: 48,
    accessorialName: 'Inside Pickup',
    accessorialCode: 'IPU',
    accessorialTypeDisplayName: 'Pickup',
  },
  {
    accessorialCode: 'PLTJACKP',
    accessorialId: 40,
    accessorialName: 'Pallet Jack',
    accessorialTypeDisplayName: 'Shipment',
  },
  {
    accessorialCode: '670',
    accessorialId: 148,
    accessorialName: 'Saturday Pickup',
    accessorialTypeDisplayName: 'Pickup',
  },
];
