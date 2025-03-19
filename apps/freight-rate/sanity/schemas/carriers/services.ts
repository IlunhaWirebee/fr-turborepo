export const carrierServices = {
  name: 'carrierService',
  title: 'Carrier Service',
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
      name: 'shortName',
      title: 'Short Name',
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
      name: 'description',
      title: 'Description',
      type: 'string',
      description: 'required',
      validation: (Rule: any) => Rule.required(),
    },
    {
      name: 'icon',
      title: 'SVG icon',
      type: 'image',
      options: {
        hotspot: true,
      },
      description: 'required',
      validation: (Rule: any) => Rule.required(),
    },
  ],
};
