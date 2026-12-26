export const onRequest = ({ request }) => Response.redirect(new URL('/#projects', request.url), 301);
