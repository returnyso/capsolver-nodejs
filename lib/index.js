const Capsolver = require('./solver');
const ApiClient = require('./api');
const exceptions = require('./exceptions');
const { VERSION } = require('./version');

module.exports = {
    Capsolver,
    ApiClient,
    ...exceptions,
    VERSION
};