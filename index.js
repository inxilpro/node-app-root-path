'use strict';

var lib = require('./lib/app-root-path.js');
module.exports = lib(typeof __dirname === "undefined" ? process.cwd() : __dirname);