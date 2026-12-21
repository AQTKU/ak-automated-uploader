import { uploads } from '#lib/server/uploads.js';
import { accepted } from '#lib/server/util/empty-responses.js';
import why from '#lib/server/util/why.js';
import type { RequestHandler } from './$types';

export const DELETE: RequestHandler = async ({ params }) => {

    const { id } = params;

    try {
        uploads.delete(parseInt(id));
    } catch (error) {
        return why(404, "Couldn't delete upload", error);
    }

    return accepted();

};
