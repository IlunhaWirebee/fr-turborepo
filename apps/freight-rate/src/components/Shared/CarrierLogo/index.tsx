import { carrierLogos } from '@/constants/carrierLogos';
import { cn } from '@/lib/utils';
import Image from 'next/image';

export const CarrierLogo = ({
  quoteRateData,
  className,
}: {
  quoteRateData: any;
  className?: string;
}) => {
  const logoUrl = carrierLogos.find((item) => item.carrierSCAC === quoteRateData.carrierSCAC)?.img;
  return (
    <>
      {logoUrl ? (
        <Image
          src={logoUrl}
          alt={quoteRateData.carrierName}
          className={cn(
            'w-full lg:w-[190px] lg:h-[70px] max-h-[160px] max-w-[50vw] object-contain object-left mb-6',
            className,
          )}
        ></Image>
      ) : !!quoteRateData?.carrierSCAC ? (
        <img
          src={`https://cdntms.taicloud.net/tms/cl/${quoteRateData.carrierSCAC.toLocaleLowerCase()}.png`}
          alt=""
          className={cn(
            'lg:w-[190px] lg:h-[70px] max-h-[160px] object-left object-contain mb-6',
            className,
          )}
        />
      ) : (
        <div
          className={cn(
            'lg:w-[190px] lg:h-[70px]  max-h-[160px] mb-6 bg-white rounded text-xs flex items-center justify-center px-3',
            className,
          )}
        >
          {quoteRateData.carrierName}
        </div>
      )}
    </>
  );
};
