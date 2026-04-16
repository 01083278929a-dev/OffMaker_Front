const path = require('path');
const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');
const { withNativeWind } = require('nativewind/metro');

/**
 * Metro configuration
 * https://reactnative.dev/docs/metro
 *
 * NativeWind `input`은 반드시 `__dirname` 기준 절대 경로로 둔다.
 * `./global.css`만 쓰면 nativewind 내부에서 `path.resolve('./global.css')`가
 * process.cwd() 기준이 되어, 루트에서 Metro를 띄울 때 global.css를 못 찾고
 * App.tsx의 `import './global.css'`가 Unable to resolve 로 터질 수 있다.
 *
 * @type {import('@react-native/metro-config').MetroConfig}
 */
const config = {};

module.exports = withNativeWind(mergeConfig(getDefaultConfig(__dirname), config), {
  input: path.resolve(__dirname, 'global.css'),
});
