const { getDefaultConfig } = require('metro-config');
const exclusionList = require('metro-config/src/defaults/exclusionList');

module.exports = (async () => {
  const defaultConfig = await getDefaultConfig();

  return {
    transformer: {
      getTransformOptions: async () => ({
        transform: {
          experimentalImportSupport: false,
          inlineRequires: true,
        },
      }),
    },
    resolver: {
      sourceExts: [...defaultConfig.resolver.sourceExts, 'cjs'],
      blockList: exclusionList([
        /\/voy-app-react-native\/voy-app-react-native\/.*/,
      ]),
    },
  };
})();
