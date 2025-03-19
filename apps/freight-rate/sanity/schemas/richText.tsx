import { ExternalLinkIcon, Link2Icon } from 'lucide-react';

/**
 * This is the schema definition for the rich text fields used for
 * for this blog studio. When you import it in schemas.js it can be
 * reused in other parts of the studio with:
 *  {
 *    name: 'someName',
 *    title: 'Some title',
 *    type: 'blockContent'
 *  }
 */
const Divider = (props) => (
  <span
    style={{
      display: 'block',
      backgroundColor: 'yellow',
      color: 'black',
    }}
  >
    {props.children}
  </span>
);
const TextSm = (props) => (
  <span
    style={{
      fontSize: '14px',
      lineHeight: '18px',
    }}
  >
    {props.children}
  </span>
);

export const richText = {
  title: 'Rich text',
  name: 'richText',
  type: 'array',
  of: [
    {
      title: 'Block',
      type: 'block',
      // Styles let you set what your user can mark up blocks with. These
      // correspond with HTML tags, but you can set any title or value
      // you want and decide how you want to deal with it where you want to
      // use your content.
      styles: [
        { title: 'Normal', value: 'normal' },
        { title: 'H1', value: 'h1' },
        { title: 'H2', value: 'h2' },
        { title: 'H3', value: 'h3' },
        { title: 'H4', value: 'h4' },
        { title: 'Quote', value: 'blockquote' },
        { title: 'Text sm', value: 'text-sm', component: TextSm },
      ],
      lists: [
        { title: 'Bullet', value: 'bullet' },
        { title: 'Numbered', value: 'number' },
      ],
      // Marks let you mark up inline text in the block editor.
      marks: {
        // Decorators usually describe a single property – e.g. a typographic
        // preference or highlighting by editors.
        decorators: [
          { title: 'Strong', value: 'strong' },
          { title: 'Emphasis', value: 'em' },
          { title: 'Divider', value: 'divider', icon: () => 'D', component: Divider },
        ],

        // Annotations can be any object structure – e.g. a link or a footnote.
        annotations: [
          {
            name: 'link',
            type: 'object',
            title: 'Link',
            icon: () => <ExternalLinkIcon style={{ width: '20px', height: '20px' }} />,

            fields: [
              {
                name: 'href',
                type: 'url',
                title: 'URL',
              },
              {
                title: 'Open in new tab',
                name: 'blank',
                description: 'Read https://css-tricks.com/use-target_blank/',
                type: 'boolean',
              },
            ],
          },
          {
            name: 'internalPostLink',
            type: 'object',
            icon: () => <Link2Icon style={{ width: '20px', height: '20px' }} />,
            title: 'Internal Post link',
            fields: [
              {
                name: 'reference',
                type: 'reference',
                title: 'Reference',
                to: [
                  { type: 'post' },
                  // other types you may want to link to
                ],
              },
            ],
          },
        ],
      },
    },
    // You can add additional types here. Note that you can't use
    // primitive types such as 'string' and 'number' in the same array
    // as a block type.
    {
      type: 'image',
      options: { hotspot: true },
      fields: [
        {
          name: 'alt',
          type: 'string',
          title: 'Alternative text',
        },

        {
          name: 'link',
          type: 'url',
          options: {
            isHighlighted: true,
          },
        },
        {
          title: 'Open link in new tab',
          name: 'blank',
          type: 'boolean',
        },
      ],
    },
    {
      name: 'table',
      title: 'Table',
      type: 'table',
    },
    {
      name: 'youtube',
      type: 'youtube',
      title: 'Youtube',
    },
  ],
};
