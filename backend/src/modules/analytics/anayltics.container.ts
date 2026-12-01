import { UrlRespository } from '../url/url.repository.js';
import { AnalyticsRepository } from './analytics.repository.js';
import { AnalyticsService } from './anayltics.service.js';

const analyticsRepository = new AnalyticsRepository();
const urlRepository = new UrlRespository();
const analyticsService = new AnalyticsService(analyticsRepository, urlRepository);

export { analyticsService };
