import { AvatarFallback, AvatarImage, Avatar as AvatarWrapper } from '@/components/Shared/Avatar';
import { userState } from '@/states/user';
import { useRecoilValue } from 'recoil';

interface AvatarProps {
  imageUploadedUrl?: string;
  className?: string;
  isLoading?: boolean;
  companyName?: string;
}

export const Avatar = ({ className }: AvatarProps) => {
  const { user } = useRecoilValue(userState);

  return (
    <>
      <AvatarWrapper className={className}>
        <AvatarImage src={user?.picture || ''} />
        <AvatarFallback>{'FQ'}</AvatarFallback>
      </AvatarWrapper>
    </>
  );
};

export const CompanyAvatar = ({
  imageUploadedUrl,
  className,
  companyName,
  isLoading,
}: AvatarProps) => {
  const getInitials = (name) => {
    const names = name.split(' ');
    let initials = '';
    names.forEach((n) => {
      initials += n[0];
    });
    return initials.toUpperCase();
  };
  const companyInitials = getInitials(companyName);

  return (
    <>
      {isLoading && <CircleSkeleton />}
      {!isLoading && (
        <AvatarWrapper className={className}>
          <AvatarImage src={imageUploadedUrl} />
          <AvatarFallback>{companyInitials}</AvatarFallback>
        </AvatarWrapper>
      )}
    </>
  );
};

const CircleSkeleton = () => {
  return <div className="bg-gray-200 rounded-full animate-pulse w-16 h-16"></div>;
};
