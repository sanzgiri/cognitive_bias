export function splitTags(value) {
  return String(value || '').split(';').map((tag) => tag.trim()).filter(Boolean);
}

export function filterBiases(biases, { query = '', category = 'all', domain = 'all' } = {}) {
  const normalizedQuery = query.trim().toLowerCase();

  return biases.filter((bias) => {
    const tags = splitTags(bias.domain_tags);
    const searchable = [
      bias.title,
      bias.short_definition,
      bias.category,
      bias.subcategory,
      ...tags,
    ].join(' ').toLowerCase();

    return (
      (!normalizedQuery || searchable.includes(normalizedQuery)) &&
      (category === 'all' || bias.category === category) &&
      (domain === 'all' || tags.includes(domain))
    );
  });
}
