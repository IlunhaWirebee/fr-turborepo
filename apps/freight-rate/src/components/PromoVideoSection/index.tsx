import { Section } from '@/components/Shared/Section';
import { Container } from '@/components/Shared/Container';

import dynamic from 'next/dynamic';
import { PlayButton } from '@/components/Shared/Icons';
import { useState } from 'react';
import Image from 'next/image';
import Thumbnail from '../../../public/assets/images/calculator-page/calc-video-img.webp';
import { Button } from '@/components/Shared/Button';
import { Volume2, VolumeX } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useWindowSize } from '@/hooks/useWindowEvents';
const ReactPlayer = dynamic(() => import('react-player'), { ssr: false });

const VIDEO_URL = `https://static.freightrate.com/media/drive-download-20241002T190010Z-001/Video%201%20(30sec)/Youtube_Ad_30sec_Animation_04(Final).mp4`;

export const PromoVideoSection = ({
  videoUrl = VIDEO_URL,
  featureAltDescription,
}: {
  videoUrl?: string;
  featureAltDescription: string;
}) => {
  const [muted, setMuted] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [showVideoThumbnail, setShowVideoThumbnail] = useState(true);
  const { windowSize } = useWindowSize();

  return (
    <Section className="sm:py-20">
      <Container className="px-4 lg:px-2">
        <div
          className={cn(
            'rounded-[32px] overflow-hidden border-4 border-black relative aspect-video transition-all duration-300',
            playing && 'border-yellow-400',
            showVideoThumbnail && 'bg-black',
          )}
        >
          <div className="relative w-full h-full">
            <ReactPlayer
              url={videoUrl}
              muted={muted}
              width={'101%'}
              height={'101%'}
              style={{ border: 'none', position: 'relative', left: '-0.5%' }}
              playsinline
              onStart={() =>
                setTimeout(() => {
                  setShowVideoThumbnail(false);
                }, 500)
              }
              playing={playing}
              loop
              volume={0.4}
              progressInterval={2000}
            />
          </div>
          <div
            className={cn(
              'absolute w-full h-full flex items-center justify-center z-10 top-0',
              !playing && 'bg-black bg-opacity-40 lg:bg-transparent',
            )}
            onMouseEnter={() => {
              if (windowSize?.innerWidth && windowSize?.innerWidth < 1024) {
                return;
              }
              setPlaying(true);
            }}
            onMouseLeave={() => {
              if (windowSize?.innerWidth && windowSize?.innerWidth < 1024) {
                return;
              }
              setPlaying(false);
            }}
            onClick={() => {
              if (windowSize?.innerWidth && windowSize?.innerWidth > 1024) {
                return;
              }

              if (showVideoThumbnail) {
                setShowVideoThumbnail(false);
              }
              setPlaying(!playing);
            }}
          >
            {showVideoThumbnail && (
              <>
                <PlayButton
                  onClick={() => setPlaying(true)}
                  className="relative z-[2] active:scale-90 transition-transform duration-200"
                />
                <Image
                  src={Thumbnail}
                  alt={
                    featureAltDescription ||
                    'Real-time freight tracking dashboard showing shipment status'
                  }
                  className="absolute w-full h-full z-[1]"
                />
              </>
            )}
            {!playing && !showVideoThumbnail && (
              <PlayButton onClick={() => setPlaying(true)} className="relative z-[2] lg:hidden" />
            )}

            <Button
              value={'ghost'}
              onClick={(e) => {
                e.stopPropagation();
                setMuted(!muted);
              }}
              className="absolute left-4 bottom-4 sm:left-8 sm:bottom-8 px-2.5 h-auto"
            >
              {muted && <VolumeX className="w-6 h-6" />}
              {!muted && <Volume2 className="w-6 h-6" />}
            </Button>
          </div>
        </div>
      </Container>
    </Section>
  );
};
