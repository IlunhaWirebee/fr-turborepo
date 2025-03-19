import { Button } from '@/components/Shared/Button';
import { FacebookIcon, LinkedInIcon, XIcon } from '@/components/Shared/Icons';
import { FacebookShareButton, LinkedinShareButton, TwitterShareButton } from 'react-share';
import { LinkIcon } from 'lucide-react';

export const ShareButtons = ({ slug }: { slug: string }) => {
  const origin =
    typeof window !== 'undefined' && window.location.origin ? window.location.origin : '';

  const url = `${origin}/blog/${slug}`;
  return (
    <div className="flex gap-3">
      <Button
        className="p-2.5 rounded-md border border-[#1018280D] w-10 h-10 bg-transparent hover:bg-transparent group/share focus:bg-transparent"
        onClick={() => {
          navigator.clipboard.writeText(url);
        }}
      >
        <LinkIcon className="w-5 min-w-[20px] h-5 text-gray-500 group-hover/share:text-gray-700 transition-colors" />
      </Button>
      <TwitterShareButton url={url}>
        <div className="p-2.5 rounded-md border border-[#1018280D] w-10 h-10 bg-transparent hover:bg-transparent group/share focus:bg-transparent focus:ring-ring focus:ring-4 focus:bg-gray-600 flex items-center justify-center">
          <XIcon className="w-5 min-w-[20px] h-5 text-gray-500 group-hover/share:text-gray-700 transition-colors" />
        </div>
      </TwitterShareButton>

      <FacebookShareButton url={url}>
        <div className="p-2.5 rounded-md border border-[#1018280D] w-10 h-10 bg-transparent hover:bg-transparent group/share focus:bg-transparent focus:ring-ring focus:ring-4 focus:bg-gray-600 flex items-center justify-center">
          <FacebookIcon className="w-5 min-w-[20px] h-5 text-gray-500 group-hover/share:text-gray-700 transition-colors" />
        </div>
      </FacebookShareButton>
      <LinkedinShareButton url={url}>
        <div className="p-2.5 rounded-md border border-[#1018280D] w-10 h-10 bg-transparent hover:bg-transparent group/share focus:bg-transparent focus:ring-ring focus:ring-4 focus:bg-gray-600 flex items-center justify-center">
          <LinkedInIcon className="w-5 min-w-[20px] h-5 text-gray-500 group-hover/share:text-gray-700 transition-colors" />{' '}
        </div>
      </LinkedinShareButton>
    </div>
  );
};
