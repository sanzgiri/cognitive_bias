import Link from 'next/link';
import { getSortedBiasesData } from '../lib/biases';

export default function Home() {
  const allBiasesData = getSortedBiasesData();

  // Group by Category and Subcategory
  const biasesByCategory = allBiasesData.reduce((acc, bias) => {
    const category = bias.category || 'Uncategorized';
    if (!acc[category]) {
      acc[category] = {};
    }
    const subcategory = bias.subcategory || 'General';
    if (!acc[category][subcategory]) {
      acc[category][subcategory] = [];
    }
    acc[category][subcategory].push(bias);
    return acc;
  }, {});

  const categories = Object.keys(biasesByCategory).sort();

  // Group by First Letter for Alphabetical Index
  const biasesByLetter = allBiasesData.reduce((acc, bias) => {
    const letter = bias.title[0].toUpperCase();
    if (!acc[letter]) {
      acc[letter] = [];
    }
    acc[letter].push(bias);
    return acc;
  }, {});

  const letters = Object.keys(biasesByLetter).sort();

  return (
    <div className="container">
      <header className="site-header">
        <h1>Cognitive Biases</h1>
        <p>A comprehensive library of thinking errors and heuristics.</p>
      </header>

      <nav className="indexes-section">
        <div className="index-block">
          <h2>Browse by Category</h2>
          <ul className="category-index">
            {categories.map(category => (
              <li key={category}>
                <a href={`#cat-${category}`}>{category}</a>
              </li>
            ))}
          </ul>
        </div>

        <div className="index-block">
          <h2>Browse Alphabetically</h2>
          <div className="alpha-index">
            {letters.map(letter => (
              <a key={letter} href={`#alpha-${letter}`}>{letter}</a>
            ))}
          </div>
        </div>
      </nav>

      <hr className="divider" />

      <main>
        {categories.map((category) => (
          <section key={category} id={`cat-${category}`} className="category-section">
            <h2>{category}</h2>
            {Object.keys(biasesByCategory[category]).sort().map(subcategory => (
              <div key={subcategory} className="subcategory-group">
                <h3 className="subcategory-title">{subcategory}</h3>
                <div className="grid">
                  {biasesByCategory[category][subcategory].map((bias) => (
                    <Link href={`/${bias.id}`} key={bias.id} className="card">
                      <h4>{bias.title}</h4>
                      <p className="description">{bias.short_definition}</p>
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </section>
        ))}

        <hr className="divider" />

        <section className="alphabetical-section">
          <h2>All Biases (Alphabetical)</h2>
          {letters.map(letter => (
            <div key={letter} id={`alpha-${letter}`} className="alpha-group">
              <h3>{letter}</h3>
              <ul className="alpha-list">
                {biasesByLetter[letter].map(bias => (
                  <li key={bias.id}>
                    <Link href={`/${bias.id}`}>{bias.title}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      </main>

      <footer className="site-footer">
        <p>Generated with AI. Verify with primary sources.</p>
      </footer>
    </div>
  );
}
