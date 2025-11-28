import { getBiasData, getAllBiasIds } from '../../lib/biases';
import Link from 'next/link';

export async function generateStaticParams() {
    const paths = getAllBiasIds();
    return paths.map((path) => ({
        slug: path.params.slug,
    }));
}

export default async function BiasPage({ params }) {
    const { slug } = await params;
    const biasData = await getBiasData(slug);

    return (
        <div className="container">
            <header className="bias-header">
                <Link href="/" className="back-link">← Back to Index</Link>
                <h1>{biasData.title}</h1>
                <div className="metadata">
                    <span className="tag category">{biasData.category}</span>
                    <span className="tag subcategory">{biasData.subcategory}</span>
                    {biasData.domain_tags && (
                        <span className="tag domain">{biasData.domain_tags}</span>
                    )}
                </div>
            </header>

            <article className="content" dangerouslySetInnerHTML={{ __html: biasData.contentHtml }} />

            <footer className="bias-footer">
                <p>
                    <a href={biasData.wiki_url} target="_blank" rel="noopener noreferrer">
                        View on Wikipedia
                    </a>
                </p>
            </footer>
        </div>
    );
}
