'use strict';

const CoApplicantIndex = require('app/utils/CoApplicantIndex');
const expect = require('chai').expect;

describe('CoApplicantIndex.js', () => {
    const pageUrl = '/coapplicant-test-page';
    const executors = {list: [{isApplicant: true}]};

    describe('setIndex()', () => {
        it('should use the numeric param as the index and set no redirect', (done) => {
            const req = {params: ['2'], session: {form: {executors}}};
            const ctx = {};
            CoApplicantIndex.setIndex(req, ctx, pageUrl);
            expect(ctx.index).to.equal(2);
            expect(ctx).to.not.have.property('redirect');
            done();
        });

        it('should take the next index and set the redirect when the param is *', (done) => {
            const req = {params: ['*'], session: {form: {executors}}};
            const ctx = {};
            CoApplicantIndex.setIndex(req, ctx, pageUrl);
            expect(ctx.index).to.equal(1);
            expect(ctx.redirect).to.equal(`${pageUrl}/1`);
            done();
        });

        it('should take the next index and set the redirect when there are no params', (done) => {
            const req = {session: {form: {executors}}};
            const ctx = {};
            CoApplicantIndex.setIndex(req, ctx, pageUrl);
            expect(ctx.index).to.equal(1);
            expect(ctx.redirect).to.equal(`${pageUrl}/1`);
            done();
        });
    });
});
