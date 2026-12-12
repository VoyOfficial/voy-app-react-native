const path = require('path');
const { getDefaultConfig } = require('metro-config');

const compiledPackageEntry = (packageName) =>
  path.join(__dirname, 'node_modules', packageName, 'build/legacy/index.cjs');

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
      resolveRequest: (context, moduleName, platform) => {
        if (
          moduleName === '@tanstack/react-query' ||
          moduleName === '@tanstack/query-core'
        ) {
          return {
            filePath: compiledPackageEntry(moduleName),
            type: 'sourceFile',
          };
        }

        return context.resolveRequest(context, moduleName, platform);
      },
    },
  };
})();
