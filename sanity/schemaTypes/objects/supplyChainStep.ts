import { defineField, defineType } from "sanity";

export const supplyChainStep = defineType({
  name: "supplyChainStep",
  title: "Supply Chain Steps",
  type: "document",

  fields: [
    defineField({
      name: "number",
      title: "Step Number",
      type: "string",
      description: "Display number, for example 01, 02, 03.",
      validation: (Rule) => Rule.required().max(10),
    }),

    defineField({
      name: "title",
      title: "Step Title",
      type: "string",
      validation: (Rule) => Rule.required().max(100),
    }),

    defineField({
      name: "description",
      title: "Step Description",
      type: "text",
      rows: 4,
      validation: (Rule) => Rule.required().max(500),
    }),

    defineField({
      name: "active",
      title: "Active",
      type: "boolean",
      initialValue: true,
      description: "Only active steps are returned by the public website and MCP.",
    }),

    defineField({
      name: "order",
      title: "Display Order",
      type: "number",
      initialValue: 0,
      validation: (Rule) => Rule.required().integer().min(0),
    }),
  ],

  preview: {
    select: {
      title: "title",
      subtitle: "number",
    },
    prepare({ title, subtitle }) {
      return {
        title: title || "Untitled supply-chain step",
        subtitle: subtitle ? `Step ${subtitle}` : "No step number",
      };
    },
  },

  orderings: [
    {
      title: "Display Order",
      name: "orderAsc",
      by: [{ field: "order", direction: "asc" }],
    },
    {
      title: "Step Number",
      name: "numberAsc",
      by: [{ field: "number", direction: "asc" }],
    },
  ],
});
