import { HowItWorksItemProps } from '@/@types/main';
import { HeadingH3 } from '@/components/Typography/HeadingH3';
import { HeadingH4 } from '@/components/Typography/HeadingH4';
import { Paragraph } from '@/components/Typography/Paragraph';
import { TextWithCheckIcon } from '@/components/Typography/TextWithCheckIcon';
import Image, { StaticImageData } from 'next/image';
import { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { SanityImage } from '../SanityImage';
import { SanityImageObject } from '@sanity/image-url/lib/types/types';

export const ImageWithContent = ({
  imageUrl,
  content,
  reverse,
  textWithCheckIconClassName,
  textWithCheckClassName,
  imageAlt,
  headingWrapperClassName,
  imageAbsoluteIcon,
}: HowItWorksItemProps) => {
  return (
    <TwoColumnGridWithImage
      imageUrl={imageUrl}
      imageAlt={imageAlt}
      reverse={reverse}
      imageAbsoluteIcon={imageAbsoluteIcon}
    >
      <div className="flex-col justify-center items-start sm:gap-8 gap-4 flex">
        <div className="flex-col justify-start items-start gap-6 flex">
          {content.numberValue && (
            <div className="w-14 h-14 relative bg-yellow-400 rounded-2xl justify-center items-center flex">
              <div className="text-center text-white text-2xl font-bold leading-loose">
                {content.numberValue}
              </div>
            </div>
          )}

          <div
            className={cn('flex-col justify-start items-start gap-4 flex', headingWrapperClassName)}
          >
            <HeadingH3
              className={cn('sm:text-3xl sm:leading-[38px] text-left', content.headingClassName)}
            >
              {content.heading}
            </HeadingH3>
            {content.textContent && (
              <Paragraph className={cn('text-gray-600', content.textContentClassName)}>
                {' '}
                {content.textContent}
              </Paragraph>
            )}
          </div>
        </div>

        <div>
          <div className="sm:text-2xl text-xl mb-4 font-semibold">{content.listItemsHeading}</div>
          <div className="pl-4 flex-col justify-start items-start gap-4 flex">
            {content.listItemsSubheading && <HeadingH4>{content.listItemsSubheading}</HeadingH4>}
            {content?.listItems &&
              content.listItems.length > 0 &&
              content.listItems.map((listItem, index) => {
                return (
                  <TextWithCheckIcon
                    iconClassName={textWithCheckIconClassName}
                    className={textWithCheckClassName}
                    key={index}
                  >
                    {listItem}
                  </TextWithCheckIcon>
                );
              })}
          </div>
        </div>
      </div>
    </TwoColumnGridWithImage>
  );
};
interface TwoColumnGridWithImageProps {
  imageUrl: StaticImageData;
  imageAlt: string;
  children: ReactNode;
  reverse?: boolean;
  imageClassName?: string;
  imageAbsoluteIcon?: ReactNode;
}

export const TwoColumnGridWithImage = ({
  reverse,
  imageUrl,
  imageAlt,
  children,
  imageClassName,
  imageAbsoluteIcon,
}: TwoColumnGridWithImageProps) => {
  return (
    <div
      className={cn(
        'justify-center lg:items-center items-start sm:gap-24 gap-10 flex lg:flex-row flex-col',
        reverse ? 'lg:flex-row-reverse' : '',
      )}
    >
      <div className="relative w-full h-full">
        <Image
          quality={73}
          width={576}
          height={572}
          sizes="(max-width: 992px) 100vw"
          loading="lazy"
          placeholder="blur"
          className={cn(
            'xl:min-w-[576px] lg:max-w-[576px] lg:max-h-[572px] lg:w-[42vw] lg:h-[39.7vw] w-full rounded-3xl object-cover',
            imageClassName,
          )}
          src={imageUrl}
          alt={imageAlt}
        />
        {imageAbsoluteIcon && imageAbsoluteIcon}
      </div>
      <div className="w-full">{children}</div>
    </div>
  );
};
interface TwoColumnGridWithSanityImageProps extends Omit<TwoColumnGridWithImageProps, 'imageUrl'> {
  imageUrl: SanityImageObject;
}
export const TwoColumnGridWithSanityImage = ({
  reverse,
  imageUrl,
  imageAlt,
  children,
}: TwoColumnGridWithSanityImageProps) => {
  return (
    <div
      className={cn(
        'justify-center lg:items-center items-start sm:gap-24 gap-10 flex lg:flex-row flex-col',
        reverse ? 'lg:flex-row-reverse' : '',
      )}
    >
      <SanityImage
        sizes="(max-width: 992px) 100vw"
        className="xl:min-w-[576px] lg:max-w-[576px] lg:max-h-[572px] lg:w-[42vw] lg:h-[39.7vw] w-full rounded-3xl object-cover"
        asset={imageUrl}
        alt={imageAlt}
      />
      <div>{children}</div>
    </div>
  );
};
