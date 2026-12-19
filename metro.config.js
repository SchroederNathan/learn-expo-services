const { getDefaultConfig } = require('expo/metro-config');
const { expo } = require('./app.json');

const config = getDefaultConfig(__dirname);

// Expo inlines the web manifest into expo-constants. Scope shared transforms to this app configuration.
config.cacheVersion = `${config.cacheVersion}:${JSON.stringify(expo)}`;

module.exports = config;
