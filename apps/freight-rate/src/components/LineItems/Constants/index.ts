import { SelectItem } from '@/@types/QuoteForm';

export const packagingListForInLb: SelectItem[] = [
  {
    label: 'Pallet (40"x48")',
    value: '120-1',
  },
  {
    label: 'Pallet (48"x48")',
    value: '120-2',
  },
  {
    label: 'Pallet (60"x48")',
    value: '120-3',
  },
  {
    label: 'Pallet (Custom Dimensions)',
    value: '120',
  },
  { label: 'Crate', value: '80' },
  { label: 'Box', value: '40' },
  { label: 'Bundle', value: '45' },
  { label: 'Drum', value: '100' },
  { label: 'Roll', value: '260' },
  { label: 'Bales', value: '303' },
  { label: 'Bags', value: '290' },
  { label: 'Barrel', value: '20' },
];
export const packagingListForCmKg: SelectItem[] = [
  {
    label: 'Pallet (102x122) cm',
    value: '120-1',
  },
  {
    label: 'Pallet (122x122) cm',
    value: '120-2',
  },
  {
    label: 'Pallet (153x122) cm',
    value: '120-3',
  },
  {
    label: 'Pallet (Custom Dimensions)',
    value: '120',
  },
  { label: 'Crate', value: '80' },
  { label: 'Box', value: '40' },
  { label: 'Bundle', value: '45' },
  { label: 'Drum', value: '100' },
  { label: 'Roll', value: '260' },
  { label: 'Bales', value: '303' },
  { label: 'Bags', value: '290' },
  { label: 'Barrel', value: '20' },
];

export const freightClassesList: SelectItem[] = [
  { value: '0', label: 'No Class' },
  { value: '50', label: '50' },
  { value: '55', label: '55' },
  { value: '60', label: '60' },
  { value: '65', label: '65' },
  { value: '70', label: '70' },
  { value: '77.5', label: '77.5' },
  { value: '85', label: '85' },
  { value: '92.5', label: '92.5' },
  { value: '100', label: '100' },
  { value: '110', label: '110' },
  { value: '125', label: '125' },
  { value: '150', label: '150' },
  { value: '175', label: '175' },
  { value: '200', label: '200' },
  { value: '250', label: '250' },
  { value: '300', label: '300' },
  { value: '400', label: '400' },
  { value: '500', label: '500' },
];
export const packingGroups: SelectItem[] = [
  { value: '0', label: 'No Packing Group Assigned' },
  { value: '1', label: 'I' },
  { value: '2', label: 'II' },
  { value: '3', label: 'III' },
];
export const allPackageTypes = [
  { label: 'A-Frame', value: '298' },
  { label: 'Bags', value: '290' },
  { label: 'Bales', value: '303' },
  { label: 'Barrel', value: '20' },
  { label: 'Basket', value: '30' },
  { label: 'Batteries', value: '310' },
  { label: 'Bins', value: '309' },
  { label: 'Box', value: '40' },
  { label: 'Break Bulk', value: '170' },
  { label: 'Bundle', value: '45' },
  { label: 'Cans', value: '304' },
  { label: 'Cart', value: '297' },
  { label: 'Carton', value: '50' },
  { label: 'Case', value: '60' },
  { label: 'Chest', value: '70' },
  { label: 'Container', value: '190' },
  { label: 'Crate', value: '80' },
  { label: 'Cylinder', value: '90' },
  { label: 'Drum', value: '100' },
  { label: 'Gallons', value: '302' },
  { label: 'Gaylords', value: '294' },
  { label: 'HalfPallets', value: '296' },
  { label: 'Hopper', value: '299' },
  { label: 'Jerricans', value: '305' },
  { label: 'Lift Van', value: '281' },
  { label: 'Loose', value: '307' },
  { label: 'Package', value: '110' },
  { label: 'Pails', value: '291' },
  { label: 'Pallet', value: '120' },
  { label: 'Piece', value: '130' },
  { label: 'Racks', value: '306' },
  { label: 'Reel', value: '140' },
  { label: 'Roll', value: '260' },
  { label: 'Skid', value: '150' },
  { label: 'Stacks', value: '308' },
  { label: 'Totes', value: '292' },
  { label: 'Truckload', value: '285' },
  { label: 'Tube', value: '160' },
  { label: 'Tubs', value: '301' },
  { label: 'U-Box', value: '295' },
  { label: 'Unit', value: '280' },
  { label: 'Vehicle', value: '300' },
  { label: 'Wheels', value: '293' },
];

export const inLbFormWeightUnitsValue = 'in/lb';
export const cmKgFormWeightUnitsValue = 'cm/kg';
export const unitsList = [
  { value: inLbFormWeightUnitsValue, label: inLbFormWeightUnitsValue },
  { value: cmKgFormWeightUnitsValue, label: cmKgFormWeightUnitsValue },
];
