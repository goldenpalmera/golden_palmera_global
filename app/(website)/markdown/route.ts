const homepageMarkdown = `# Golden Palmera Global

> From African farms to global markets.

Golden Palmera Global (GPG) is an African agribusiness and agricultural commodities company connecting quality agricultural products with local and international markets.

We focus on sourcing, aggregation, quality control, processing, packaging, documentation, logistics coordination, and export facilitation.

## About Golden Palmera Global

Golden Palmera Global works to connect agricultural producers, suppliers, processors, and international buyers through dependable commodity sourcing and trade services.

Our approach is built around four principles:

- Origin First
- Quality Driven
- Relationship Led
- Global Perspective

## Products

Our agricultural product portfolio includes:

- Palm oil
- Charcoal
- Hibiscus
- Sesame seeds
- Dried ginger
- Cashew nuts
- Shea butter
- Bitter kola

We work across agricultural commodities and value-added agricultural products.

## Services

Our services cover:

- Agricultural commodity sourcing
- Farmer and supplier aggregation
- Quality control and grading
- Agricultural processing
- Packaging and product preparation
- Export documentation
- Logistics coordination
- Export facilitation

## Quality and Compliance

We emphasize product quality, responsible sourcing, transparent communication, and appropriate trade documentation.

## Our Approach

Our operational process:

1. Sourcing
2. Aggregation
3. Quality Control
4. Processing
5. Packaging
6. Documentation
7. Logistics
8. Export

## Contact

Website: https://goldenpalmeraglobal.com

Email: info@goldenpalmeraglobal.com

WhatsApp: +2349039303660

## Important Pages

- [About Us](https://goldenpalmeraglobal.com/about)
- [Products](https://goldenpalmeraglobal.com/products)
- [Services](https://goldenpalmeraglobal.com/services)
- [Compliance](https://goldenpalmeraglobal.com/compliance)
- [Insights](https://goldenpalmeraglobal.com/insights)
- [Partnership](https://goldenpalmeraglobal.com/partnership)
- [Contact](https://goldenpalmeraglobal.com/contact)
`;

export async function GET() {
  return new Response(homepageMarkdown, {
    status: 200,
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
      "Vary": "Accept",
    },
  });
}
