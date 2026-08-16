import Firecrawl from 'firecrawl';
import { parseJson } from '@tooljet-marketplace/common';
import { QueryOptions } from './types';

// Codehinter fields arrive as strings, but a `{{ }}` expression can already
// resolve to an array or object, so both shapes are accepted.
function parseValue(value: unknown, errorMessage: string): any {
  if (value === undefined || value === null || value === '') return undefined;

  return typeof value === 'string' ? parseJson(value, errorMessage) : value;
}

function parseLimit(limit?: string): number {
  if (!limit) return undefined;

  const parsedLimit = Number(limit);
  if (!Number.isInteger(parsedLimit) || parsedLimit <= 0) {
    throw new Error('Limit must be a positive integer');
  }

  return parsedLimit;
}

export async function scrape(firecrawl: Firecrawl, options: QueryOptions): Promise<any> {
  const { url, formats } = options;

  if (!url) {
    throw new Error('URL is required');
  }

  return await firecrawl.scrape(url, {
    formats: parseValue(formats, 'Formats should be a JSON array') ?? ['markdown'],
    ...parseValue(options.options, 'Scrape options should be a JSON object'),
  });
}

export async function search(firecrawl: Firecrawl, options: QueryOptions): Promise<any> {
  const { query, sources, limit } = options;

  if (!query) {
    throw new Error('Query is required');
  }

  return await firecrawl.search(query, {
    sources: parseValue(sources, 'Sources should be a JSON array'),
    limit: parseLimit(limit),
    ...parseValue(options.options, 'Search options should be a JSON object'),
  });
}

export async function map(firecrawl: Firecrawl, options: QueryOptions): Promise<any> {
  const { url, search: searchTerm, limit } = options;

  if (!url) {
    throw new Error('URL is required');
  }

  return await firecrawl.map(url, {
    search: searchTerm || undefined,
    limit: parseLimit(limit),
    ...parseValue(options.options, 'Map options should be a JSON object'),
  });
}

export async function startCrawl(firecrawl: Firecrawl, options: QueryOptions): Promise<any> {
  const { url, limit } = options;

  if (!url) {
    throw new Error('URL is required');
  }

  return await firecrawl.startCrawl(url, {
    limit: parseLimit(limit),
    ...parseValue(options.options, 'Crawl options should be a JSON object'),
  });
}

export async function getCrawlStatus(firecrawl: Firecrawl, options: QueryOptions): Promise<any> {
  const { jobId } = options;

  if (!jobId) {
    throw new Error('Crawl job ID is required');
  }

  return await firecrawl.getCrawlStatus(jobId);
}
