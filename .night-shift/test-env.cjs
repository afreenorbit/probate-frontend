// Loaded by mocha (--require) so the unit tests run with one plain command, with no variables to set in a shell.
// The same values as "test-unit" in package.json, on UTC like GitHub Actions: some date tests fail in other time zones.
process.env.TZ = 'UTC';
process.env.NODE_ENV = 'testing-unit';
process.env.LOG_LEVEL = 'error';
process.env.NODE_PATH = process.cwd();
require('node:module').Module._initPaths();
