const { withGradleProperties } = require('@expo/config-plugins');

module.exports = function withJetifier(config) {
  return withGradleProperties(config, (config) => {
    config.modResults = config.modResults || [];

    const key = 'android.enableJetifier';
    // Normalize existing entries to objects with explicit type
    config.modResults = config.modResults.map((entry) => {
      if (typeof entry === 'string') {
        return { type: 'comment', value: entry };
      }
      // ensure default type is 'property' when key/value present
      if (entry && entry.key && (entry.value !== undefined)) {
        return { type: entry.type || 'property', key: entry.key, value: String(entry.value) };
      }
      return entry;
    });

    const existingIndex = config.modResults.findIndex((p) => p && p.key === key);
    if (existingIndex >= 0) {
      config.modResults[existingIndex].value = 'true';
      config.modResults[existingIndex].type = config.modResults[existingIndex].type || 'property';
    } else {
      config.modResults.push({ type: 'property', key, value: 'true' });
    }

    return config;
  });
};
