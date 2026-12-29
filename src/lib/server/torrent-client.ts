import type { TorrentClientSettings } from '#lib/types.js';

export default abstract class TorrentClient {
    abstract configure(settings: TorrentClientSettings): Promise<void>;
    abstract send(path: string, relativeToRoot: string | undefined, infoHash: string, signal?: AbortSignal): Promise<void>;
}
