import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { remark } from 'remark';
import html from 'remark-html';

const contentDirectory = path.join(process.cwd(), '../content/biases');
let cachedBiasesData;

export function getSortedBiasesData() {
    if (cachedBiasesData) {
        return cachedBiasesData;
    }

    // Get file names under /content/biases
    if (!fs.existsSync(contentDirectory)) {
        return [];
    }

    const fileNames = fs.readdirSync(contentDirectory).filter((fileName) => fileName.endsWith('.md'));
    const allBiasesData = fileNames.map((fileName) => {
        // Remove ".md" from file name to get id
        const id = fileName.replace(/\.md$/, '');

        // Read markdown file as string
        const fullPath = path.join(contentDirectory, fileName);
        const fileContents = fs.readFileSync(fullPath, 'utf8');

        // Use gray-matter to parse the post metadata section
        const matterResult = matter(fileContents);

        // Combine the data with the id
        return {
            id,
            ...matterResult.data,
        };
    });

    // Sort biases by title and cache the immutable build-time index.
    cachedBiasesData = allBiasesData.sort((a, b) => a.title.localeCompare(b.title));
    return cachedBiasesData;
}

export function getAllBiasIds() {
    if (!fs.existsSync(contentDirectory)) {
        return [];
    }
    const fileNames = fs.readdirSync(contentDirectory).filter((fileName) => fileName.endsWith('.md'));
    return fileNames.map((fileName) => {
        return {
            params: {
                slug: fileName.replace(/\.md$/, ''),
            },
        };
    });
}

export async function getBiasData(id) {
    const fullPath = path.join(contentDirectory, `${id}.md`);

    if (!fs.existsSync(fullPath)) {
        return null;
    }

    const fileContents = fs.readFileSync(fullPath, 'utf8');

    // Use gray-matter to parse the post metadata section
    const matterResult = matter(fileContents);

    // Use remark to convert markdown into HTML string
    const processedContent = await remark()
        .use(html)
        .process(matterResult.content);
    const contentHtml = processedContent.toString();

    // Combine the data with the id and contentHtml
    return {
        id,
        contentHtml,
        ...matterResult.data,
    };
}
