import { uploads } from '#lib/server/uploads.js';
import { accepted } from '#lib/server/util/empty-responses.js';
import why from '#lib/server/util/why.js';
import * as v from 'valibot';
import type { RequestHandler } from './$types.js';

export const PATCH: RequestHandler = async ({ params, request }) => {

    let path;
    let count;

    try {
        const data = await request.json();
        const validated = v.parse(v.object({
            path: v.string(),
            count: v.number(),
        }), data);
        path = validated.path;
        count = validated.count;
    } catch (error) {
        return why(400, 'Problem with input', error);
    }

    const upload = uploads.get(parseInt(params.id));
    if (!upload) return why(404, `Couldn't find upload ${params.id}`);

    try {
        upload.setScreenshotCount(path, count);
    } catch (error) {
        return why(422, `Couldn't set screenshot count`, error);
    }

    return accepted();

};
