'use strict';

const ExecutorsWrapper = require('app/wrappers/Executors');

class CoApplicantIndex {
    static setIndex(req, ctx, pageUrl) {
        if (req.params && !Number.isNaN(Number(req.params[0]))) {
            ctx.index = Number.parseInt(req.params[0]);
        } else {
            const executorsWrapper = new ExecutorsWrapper(req.session.form.executors);
            ctx.index = executorsWrapper.getNextIndex();
            ctx.redirect = `${pageUrl}/${ctx.index}`;
        }
    }
}

module.exports = CoApplicantIndex;
