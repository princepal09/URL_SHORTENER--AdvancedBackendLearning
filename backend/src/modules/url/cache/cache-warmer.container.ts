import { UrlRespository } from "../url.repository.js";
import { CacheWarmerService } from "./cache-warmer.service.js";

const urlRepository = new UrlRespository();
const cacheWarmerService = new CacheWarmerService(urlRepository);

export { cacheWarmerService };