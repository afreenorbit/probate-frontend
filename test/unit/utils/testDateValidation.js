const DateValidation = require('app/utils/DateValidation');
const proxyquire = require('proxyquire');
const expect = require('chai').expect;

describe('FormatDate.js', () => {
    beforeEach(() => {
        delete require.cache[require.resolve('config')];
    });

    describe('checkDateParts', () => {
        const dod = (day, month, year) => ({'dod-day': day, 'dod-month': month, 'dod-year': year});

        it('should return no problems for a valid date', () => {
            expect(DateValidation.checkDateParts(dod('15', '6', '2020'), 'dod')).to.deep.equal({
                missingFields: [],
                isOutOfRange: false,
                isNonNumeric: false
            });
        });

        it('should return one missing part', () => {
            expect(DateValidation.checkDateParts(dod(undefined, '6', '2020'), 'dod').missingFields).to.deep.equal(['day']);
            expect(DateValidation.checkDateParts(dod('15', null, '2020'), 'dod').missingFields).to.deep.equal(['month']);
            expect(DateValidation.checkDateParts(dod('15', '6', ''), 'dod').missingFields).to.deep.equal(['year']);
        });

        it('should return two missing parts', () => {
            expect(DateValidation.checkDateParts(dod(undefined, null, '2020'), 'dod').missingFields).to.deep.equal(['day', 'month']);
            expect(DateValidation.checkDateParts(dod('', '6', undefined), 'dod').missingFields).to.deep.equal(['day', 'year']);
            expect(DateValidation.checkDateParts(dod('15', null, ''), 'dod').missingFields).to.deep.equal(['month', 'year']);
        });

        it('should return three missing parts', () => {
            expect(DateValidation.checkDateParts(dod(undefined, null, ''), 'dod').missingFields).to.deep.equal(['day', 'month', 'year']);
            expect(DateValidation.checkDateParts({}, 'dod').missingFields).to.deep.equal(['day', 'month', 'year']);
        });

        it('should flag a day out of range at both ends', () => {
            expect(DateValidation.checkDateParts(dod('0', '6', '2020'), 'dod').isOutOfRange).to.equal(true);
            expect(DateValidation.checkDateParts(dod('32', '6', '2020'), 'dod').isOutOfRange).to.equal(true);
            expect(DateValidation.checkDateParts(dod('1', '6', '2020'), 'dod').isOutOfRange).to.equal(false);
            expect(DateValidation.checkDateParts(dod('31', '6', '2020'), 'dod').isOutOfRange).to.equal(false);
        });

        it('should flag a month out of range at both ends', () => {
            expect(DateValidation.checkDateParts(dod('15', '0', '2020'), 'dod').isOutOfRange).to.equal(true);
            expect(DateValidation.checkDateParts(dod('15', '13', '2020'), 'dod').isOutOfRange).to.equal(true);
            expect(DateValidation.checkDateParts(dod('15', '1', '2020'), 'dod').isOutOfRange).to.equal(false);
            expect(DateValidation.checkDateParts(dod('15', '12', '2020'), 'dod').isOutOfRange).to.equal(false);
        });

        it('should flag a year out of range at both ends', () => {
            expect(DateValidation.checkDateParts(dod('15', '6', '999'), 'dod').isOutOfRange).to.equal(true);
            expect(DateValidation.checkDateParts(dod('15', '6', '10000'), 'dod').isOutOfRange).to.equal(true);
            expect(DateValidation.checkDateParts(dod('15', '6', '1000'), 'dod').isOutOfRange).to.equal(false);
            expect(DateValidation.checkDateParts(dod('15', '6', '9999'), 'dod').isOutOfRange).to.equal(false);
        });

        it('should flag a part that is not a number', () => {
            expect(DateValidation.checkDateParts(dod('ab', '6', '2020'), 'dod').isNonNumeric).to.equal(true);
            expect(DateValidation.checkDateParts(dod('15', 'June', '2020'), 'dod').isNonNumeric).to.equal(true);
            expect(DateValidation.checkDateParts(dod('15', '6', '20x0'), 'dod').isNonNumeric).to.equal(true);
        });
    });

    describe('isInactivePeriod', () => {
        it('should return false if no date is provided', () => {
            expect(DateValidation.isInactivePeriod()).to.equal(false);
        });

        it('should return false if an invalid date is provided', () => {
            expect(DateValidation.isInactivePeriod('invalid-date')).to.equal(false);
        });

        it('should return true for a date older than the inactivity threshold', () => {
            const oldDate = new Date();
            oldDate.setDate(oldDate.getDate() - 91);
            expect(DateValidation.isInactivePeriod(oldDate.toISOString())).to.equal(true);
        });

        it('should return true for a date exactly on the inactivity threshold', () => {
            const thresholdDate = new Date();
            thresholdDate.setDate(thresholdDate.getDate() - 90);
            expect(DateValidation.isInactivePeriod(thresholdDate.toISOString())).to.equal(true);
        });

        it('should return false for a date within the inactivity threshold', () => {
            const recentDate = new Date();
            recentDate.setDate(recentDate.getDate() - 89);
            expect(DateValidation.isInactivePeriod(recentDate.toISOString())).to.equal(false);
        });
    });

    describe('daysToDelete', () => {
        it('should return 0 if no date is provided', () => {
            expect(DateValidation.daysToDelete()).to.equal(0);
        });

        it('should return 0 for an invalid date format', () => {
            expect(DateValidation.daysToDelete('invalid-date')).to.equal(0);
        });

        it('should return 0 if the deletion date is in the past', () => {
            const mockConfig = {
                disposal: {
                    switchDate: '2024-01-01',
                    inactivityDaysThreshold: 90,
                    deletionDaysThreshold: 90,
                },
            };

            const DateValidation = proxyquire('app/utils/DateValidation', {
                'config': mockConfig,
            });

            const pastDate = '2023-01-01';
            expect(DateValidation.daysToDelete(pastDate)).to.equal(0);
        });

        it('should return correct days when last modified date is exactly 90 days before switchDate', () => {
            const mockConfig = {
                disposal: {
                    switchDate: '2024-01-01',
                    inactivityDaysThreshold: 90,
                    deletionDaysThreshold: 90,
                },
            };

            const DateValidation = proxyquire('app/utils/DateValidation', {
                'config': mockConfig,
            });
            const inputDate = '2023-10-02';
            const expectedDeletionDate = new Date('2024-04-01');
            const today = new Date();
            const expectedDaysLeft = Math.max(0, Math.ceil((expectedDeletionDate - today) / (1000 * 60 * 60 * 24)));
            expect(DateValidation.daysToDelete(inputDate)).to.equal(expectedDaysLeft);
            delete process.env.SWITCH_DATE;
        });

        it('should return correct days when last modified date is after the 90-day threshold', () => {
            const mockConfig = {
                disposal: {
                    switchDate: '2024-01-01',
                    inactivityDaysThreshold: 90,
                    deletionDaysThreshold: 90,
                },
            };

            const DateValidation = proxyquire('app/utils/DateValidation', {
                'config': mockConfig,
            });
            const inputDate = '2023-12-15';
            const expectedDeletionDate = new Date('2024-04-01');
            const today = new Date();
            const expectedDaysLeft = Math.max(0, Math.ceil((expectedDeletionDate - today) / (1000 * 60 * 60 * 24)));

            expect(DateValidation.daysToDelete(inputDate)).to.equal(expectedDaysLeft);
            delete process.env.SWITCH_DATE;
        });

        it('should return correct days when last modified date is recent', () => {
            const mockConfig = {
                disposal: {
                    switchDate: '2024-01-01',
                    inactivityDaysThreshold: 90,
                    deletionDaysThreshold: 90,
                },
            };

            const DateValidation = proxyquire('app/utils/DateValidation', {
                'config': mockConfig,
            });
            const inputDate = '2024-01-10'; // Recent modification date
            const expectedDeletionDate = new Date('2024-07-08'); // 180 days after inputDate
            const today = new Date();
            const expectedDaysLeft = Math.max(0, Math.ceil((expectedDeletionDate - today) / (1000 * 60 * 60 * 24)));

            expect(DateValidation.daysToDelete(inputDate)).to.equal(expectedDaysLeft);
        });

        it('should return correct days for an old case far before switchDate', () => {
            const mockConfig = {
                disposal: {
                    switchDate: '2024-01-01',
                    inactivityDaysThreshold: 90,
                    deletionDaysThreshold: 90,
                },
            };

            const DateValidation = proxyquire('app/utils/DateValidation', {
                'config': mockConfig,
            });
            const inputDate = '2023-06-01'; // Old case
            const expectedDeletionDate = new Date('2024-05-01'); // 90 days after switchDate
            const today = new Date();
            const expectedDaysLeft = Math.max(0, Math.ceil((expectedDeletionDate - today) / (1000 * 60 * 60 * 24)));

            expect(DateValidation.daysToDelete(inputDate)).to.equal(expectedDaysLeft);
        });
    });
});
