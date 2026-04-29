import { PortableText } from '@portabletext/react';
import { SanityImage } from '../SanityImage';
import { PortableTextComponents } from '@portabletext/react';
import { HeadingH2 } from '@/components/Typography/HeadingH2';
import { HeadingH1 } from '@/components/Typography/HeadingH1';
import { HeadingH3 } from '@/components/Typography/HeadingH3';
import { Blockquote } from '@/components/Typography/Blockquote';
import { Paragraph } from '@/components/Typography/Paragraph';
import { cn } from '@/lib/utils';
import { HeadingH4 } from '@/components/Typography/HeadingH4';
import dynamic from 'next/dynamic';
const ReactPlayer = dynamic(() => import('react-player'), { ssr: false });

const Divider = ({ children }) => {
  return <span className="border-b border-gray-200 w-full mt-6 mb-10 block" />;
};

type PortableRichTextProps = {
  value: any;
  paragraphClassName?: string;
};

function normalizeNbsp(value: any): any {
  if (Array.isArray(value)) return value.map(normalizeNbsp);
  if (value && typeof value === 'object') {
    if (value._type === 'span' && typeof value.text === 'string') {
      return { ...value, text: value.text.replace(/\u00a0/g, ' ') };
    }
    const result: any = {};
    for (const key of Object.keys(value)) {
      result[key] = normalizeNbsp(value[key]);
    }
    return result;
  }
  return value;
}

export const PortableRichText = ({ value, paragraphClassName }: PortableRichTextProps) => {
  const normalizedValue = normalizeNbsp(value);
  const portableTextComponents: PortableTextComponents = {
    types: {
      image: ({ value }) => {
        return <SanityImage {...value} className="my-12 rounded-3xl" />;
      },
      table: ({ value }) => <TableComponent data={value} />,
      youtube: ({ value }) => {
        const { url } = value;
        return <ReactPlayer width="100%" url={url} className="mb-6" />;
      },
    },
    list: {
      bullet: ({ children }) => (
        <ul className="space-y-1 text-gray-600 list-disc list-inside mb-6">{children}</ul>
      ),
      number: ({ children }) => (
        <ol className="space-y-1 text-gray-600 list-decimal list-inside mb-6">{children}</ol>
      ),
    },

    block: {
      h1: ({ children }) => <HeadingH1 className="text-left">{children}</HeadingH1>,
      h2: (props: any) => (
        <HeadingH2 className="mb-5 sm:text-3xl sm:leading-[38px]">{props.children}</HeadingH2>
      ),
      h3: ({ children }) => (
        <HeadingH3 className="text-left mb-4 sm:text-2xl">{children}</HeadingH3>
      ),
      h4: ({ children }) => <HeadingH4 className="text-left mb-4">{children}</HeadingH4>,
      normal: ({ children }) => (
        <Paragraph className={cn('mb-5', paragraphClassName)}>{children}</Paragraph>
      ),
      'text-sm': ({ children }) => <Paragraph className="mb-5 text-sm">{children}</Paragraph>,
      blockquote: ({ children }) => <Blockquote>{children}</Blockquote>,
    },
    marks: {
      divider: ({ children }) => <Divider>{children}</Divider>,
      internalPostLink: ({ value, children }) => {
        const { slug = {} } = value;
        const href = `/blog/${slug.current}`;
        return (
          <a className="underline hover:opacity-70" href={href}>
            {children}
          </a>
        );
      },

      link: ({ value, children }) => {
        const { blank, href } = value;
        return blank ? (
          <a href={href} className="underline hover:opacity-70" target="_blank" rel="nofollow">
            {children}
          </a>
        ) : (
          <a href={href} className="underline hover:opacity-70">
            {children}
          </a>
        );
      },
    },
  };
  return <PortableText value={normalizedValue} components={portableTextComponents} />;
};
const TableComponent = ({ data }) => {
  if (data.rows.length === 0) {
    return null; // No data to render
  }

  // Extract headers from the keys of the first row
  const tableHeaders = data.rows[0].cells;
  const tableBody = data.rows.slice(1);

  return (
    <div className="w-full overflow-hidden mb-4">
      <div className="block w-full overflow-x-auto border border-gray-100 sm:max-w-[90vw] max-w-[calc(100vw-32px)]">
        <table className="items-center w-full bg-transparent border-collapse">
          <thead>
            <tr>
              {tableHeaders.map((header) => (
                <th
                  key={header}
                  className="px-4 bg-gray-50 text-gray-700 align-middle py-3 text-xs font-semibold text-left uppercase border  lg:whitespace-normal whitespace-nowrap"
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {tableBody.map((row) => (
              <tr key={row._key} className="text-gray-500">
                {row.cells.map((item) => (
                  <td
                    key={`${row._key}-${item}`}
                    className="border px-4 align-middle text-sm font-normal lg:whitespace-normal whitespace-nowrap p-4 text-left"
                  >
                    {item}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
