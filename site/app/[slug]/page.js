import { getBiasData, getAllBiasIds, getSortedBiasesData } from '../../lib/biases';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { absoluteUrl, CREATOR_NAME, CREATOR_URL, SITE_NAME } from '../../lib/site';

export async function generateStaticParams() {
    const paths = getAllBiasIds();
    return paths.map((path) => ({
        slug: path.params.slug,
    }));
}

export async function generateMetadata({ params }) {
    const { slug } = await params;
    const biasData = await getBiasData(slug);

    if (!biasData) {
        return {
            title: 'Bias not found',
            robots: { index: false, follow: false },
        };
    }

    const description = biasData.short_definition || `Learn about ${biasData.title}.`;
    const canonical = `/${slug}`;

    return {
        title: biasData.title,
        description,
        keywords: [
            biasData.title,
            'cognitive bias',
            biasData.category,
            biasData.subcategory,
            ...String(biasData.domain_tags || '').split(';').map((tag) => tag.trim()).filter(Boolean),
        ],
        alternates: { canonical },
        openGraph: {
            type: 'article',
            title: biasData.title,
            description,
            url: canonical,
            siteName: SITE_NAME,
        },
        twitter: {
            card: 'summary',
            title: biasData.title,
            description,
        },
    };
}

export default async function BiasPage({ params }) {
    const { slug } = await params;
    const biasData = await getBiasData(slug);

    if (!biasData) {
        notFound();
    }

    const allBiases = getSortedBiasesData();
    const currentIndex = allBiases.findIndex((bias) => bias.id === slug);
    const previousBias = currentIndex > 0 ? allBiases[currentIndex - 1] : null;
    const nextBias = currentIndex >= 0 && currentIndex < allBiases.length - 1 ? allBiases[currentIndex + 1] : null;
    const relatedBiases = allBiases
        .filter((bias) => bias.id !== slug && bias.category === biasData.category)
        .sort((a, b) => {
            const aSameSubcategory = a.subcategory === biasData.subcategory ? 1 : 0;
            const bSameSubcategory = b.subcategory === biasData.subcategory ? 1 : 0;
            return bSameSubcategory - aSameSubcategory || a.title.localeCompare(b.title);
        })
        .slice(0, 4);
    const domainTags = String(biasData.domain_tags || '').split(';').map((tag) => tag.trim()).filter(Boolean);
    const canonicalUrl = absoluteUrl(`/${slug}`);
    const jsonLd = {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: biasData.title,
        description: biasData.short_definition,
        mainEntityOfPage: canonicalUrl,
        url: canonicalUrl,
        articleSection: biasData.category,
        about: {
            '@type': 'DefinedTerm',
            name: biasData.title,
            description: biasData.short_definition,
            inDefinedTermSet: absoluteUrl('/'),
            sameAs: biasData.source_url || biasData.wiki_url,
        },
        author: { '@type': 'Person', name: CREATOR_NAME, url: CREATOR_URL },
        publisher: { '@type': 'Organization', name: SITE_NAME },
    };

    return (
        <div className="container">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
            />
            <header className="bias-header">
                <nav className="breadcrumbs" aria-label="Breadcrumb">
                    <Link href="/">Encyclopedia</Link>
                    <span aria-hidden="true">/</span>
                    <Link href={{ pathname: '/', query: { category: biasData.category } }}>
                        {biasData.category}
                    </Link>
                    <span aria-hidden="true">/</span>
                    <span>{biasData.title}</span>
                </nav>
                <h1>{biasData.title}</h1>
                <div className="metadata">
                    <Link className="tag category" href={{ pathname: '/', query: { category: biasData.category } }}>
                        {biasData.category}
                    </Link>
                    <span className="tag subcategory">{biasData.subcategory}</span>
                    {domainTags.map((tag) => (
                        <Link className="tag domain" href={{ pathname: '/', query: { domain: tag } }} key={tag}>
                            {tag}
                        </Link>
                    ))}
                </div>
            </header>

            <article className="content" dangerouslySetInnerHTML={{ __html: biasData.contentHtml }} />

            <aside className="related-section" aria-labelledby="related-heading">
                <h2 id="related-heading">Related biases</h2>
                <div className="related-grid">
                    {relatedBiases.map((bias) => (
                        <Link href={`/${bias.id}`} key={bias.id}>
                            <strong>{bias.title}</strong>
                            <span>{bias.subcategory}</span>
                        </Link>
                    ))}
                </div>
            </aside>

            <nav className="article-pagination" aria-label="Adjacent biases">
                {previousBias ? (
                    <Link href={`/${previousBias.id}`} rel="prev">
                        <span>Previous</span>
                        <strong>← {previousBias.title}</strong>
                    </Link>
                ) : <span />}
                {nextBias && (
                    <Link href={`/${nextBias.id}`} rel="next">
                        <span>Next</span>
                        <strong>{nextBias.title} →</strong>
                    </Link>
                )}
            </nav>

            <footer className="bias-footer">
                <p>
                    <a href={biasData.source_url || biasData.wiki_url} target="_blank" rel="noopener noreferrer">
                        View source
                    </a>
                </p>
                <p>Review status: {biasData.review_status || 'AI-generated; not yet independently reviewed'}</p>
            </footer>
        </div>
    );
}
