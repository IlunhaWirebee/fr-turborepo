import Link from 'next/link';
import GoogleReviewLogo from '../../../../../public/assets/images/review-google-profile.svg';
import Image from 'next/image';

export const ReviewLinks = () => {
  return (
    <div className="flex justify-end w-full pt-24">
      <Link
        href="https://g.page/r/CaJ1KMSyuNBpEBM/review"
        className="hover:shadow-xl transition-shadow duration-200 rounded-full"
        target="_blank"
      >
        <Image src={GoogleReviewLogo} alt="Google review logo" width={80} height={80} />
      </Link>
    </div>
  );
};
