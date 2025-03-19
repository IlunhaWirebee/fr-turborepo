import { convertHeadingToSlug } from '@/lib/helpers';
import { Link } from 'react-scroll';
export const TableOfContent = ({ headings }) => {
  return (
    <>
      <ol>
        {headings.map((heading) => {
          if (!heading) {
            return;
          }
          return (
            <li key={convertHeadingToSlug(heading)} className="mb-3 last:mb-0 text-gray-600">
              <Link
                to={convertHeadingToSlug(heading)}
                spy={true}
                smooth={true}
                offset={-10}
                delay={0}
                duration={400}
                activeClass="text-golden-600"
                className="text-base font-semibold hover:text-golden-600 transition-colors cursor-pointer"
              >
                {heading}
              </Link>
            </li>
          );
        })}
      </ol>
    </>
  );
};
