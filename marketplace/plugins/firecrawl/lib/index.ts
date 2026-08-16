import { QueryError, QueryResult, QueryService, ConnectionTestResult } from '@tooljet-marketplace/common';
import { SourceOptions, QueryOptions, Operation } from './types';
import Firecrawl from 'firecrawl';
import { scrape, search, map, startCrawl, getCrawlStatus } from './query_operations';

export default class FirecrawlQueryService implements QueryService {
  async run(sourceOptions: SourceOptions, queryOptions: QueryOptions, dataSourceId: string): Promise<QueryResult> {
    const operation = queryOptions.operation;
    const firecrawl = await this.getConnection(sourceOptions);
    let result = {};

    try {
      switch (operation) {
        case Operation.Scrape:
          result = await scrape(firecrawl, queryOptions);
          break;
        case Operation.Search:
          result = await search(firecrawl, queryOptions);
          break;
        case Operation.Map:
          result = await map(firecrawl, queryOptions);
          break;
        case Operation.StartCrawl:
          result = await startCrawl(firecrawl, queryOptions);
          break;
        case Operation.CrawlStatus:
          result = await getCrawlStatus(firecrawl, queryOptions);
          break;
        default:
          throw new QueryError('Unsupported Operation', operation + ' is not supported.', {});
      }
    } catch (error) {
      let errorMessage = 'An unknown error occurred';
      let errorDetails = {};

      if (error instanceof Error) {
        errorMessage = error.message || errorMessage;
        errorDetails = {
          name: error.name,
          statusCode: (error as any).status || null,
          code: (error as any).code || null,
        };
      }

      throw new QueryError('Query could not be completed', errorMessage, errorDetails);
    }

    return {
      status: 'ok',
      data: result,
    };
  }

  async testConnection(sourceOptions: SourceOptions): Promise<ConnectionTestResult> {
    const firecrawl = await this.getConnection(sourceOptions);

    try {
      await firecrawl.getCreditUsage();
      return { status: 'ok' };
    } catch (error) {
      console.error('Connection could not be established:', error.message);
      throw new QueryError('Connection could not be established', error?.message, {});
    }
  }

  async getConnection(sourceOptions: SourceOptions): Promise<Firecrawl> {
    const { apiKey, apiUrl } = sourceOptions;

    if (!apiKey) {
      throw new QueryError('API key missing', 'No Firecrawl API key provided in source options', {});
    }

    return new Firecrawl({
      apiKey,
      apiUrl: apiUrl || undefined,
    });
  }
}
