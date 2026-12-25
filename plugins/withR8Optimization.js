const { withAppBuildGradle } = require('expo/config-plugins');

const DEFAULT_RULES = 'getDefaultProguardFile("proguard-android.txt")';
const OPTIMIZED_RULES = 'getDefaultProguardFile("proguard-android-optimize.txt")';

/**
 * O modelo do Expo usa regras com "-dontoptimize", que deixam a otimização do R8
 * a 0%. A Google Play exige 25% a partir de fevereiro de 2027.
 */
module.exports = (config) =>
    withAppBuildGradle(config, (mod) => {
        const { contents } = mod.modResults;
        if (!contents.includes(OPTIMIZED_RULES)) {
            if (!contents.includes(DEFAULT_RULES)) {
                throw new Error('withR8Optimization: o build.gradle do Expo mudou; reveja este plugin.');
            }
            mod.modResults.contents = contents.replace(DEFAULT_RULES, OPTIMIZED_RULES);
        }
        return mod;
    });
