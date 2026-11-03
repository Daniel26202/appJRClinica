const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

config.resolver.assetExts.push('key');

// Evita que Metro vigile los directorios de compilación nativa (miles de archivos).
config.resolver.blockList = [
  /[\\/]android[\\/]build[\\/].*/,
  /[\\/]android[\\/]app[\\/]\.cxx[\\/].*/,
  /[\\/]ios[\\/]Pods[\\/].*/,
];

module.exports = config;
