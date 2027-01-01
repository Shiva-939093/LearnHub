export const wrap = fn => (req, res, next) => fn(req, res, next).catch(next);
export const fail = (status, message) => { throw Object.assign(new Error(message), { status }); };
