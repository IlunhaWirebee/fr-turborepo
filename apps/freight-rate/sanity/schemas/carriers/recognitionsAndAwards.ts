export const recognitionsAndAwards = {
  name: 'recognitionsAndAwards',
  title: 'Recognitions and Awards',
  type: 'document',
  fields: [
    {
      name: 'title',
      title: 'Title',
      type: 'string',
      description: 'required',
      validation: (Rule: any) => Rule.required(),
    },

    {
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: {
        source: 'title',
        maxLength: 96,
      },
      validation: (Rule: any) => Rule.required(),
    },
    {
      name: 'year',
      title: 'Year',
      type: 'string',
      description: 'required',
      validation: (Rule: any) => Rule.required(),
      
    },
    {
      name: 'image',
      title: 'Image',
      type: 'image',
      options: {
        hotspot: true,
      },
      description: 'optional',
     
    },
    {
      name: 'alt',
      title: 'Image alt',
      type: 'string',
      description: 'optional',
    },

  ],
};
