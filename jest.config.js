module.exports = {
  preset: 'react-native',
  roots: [
    '<rootDir>/src',
    '<rootDir>/__tests__'
  ],
  testPathIgnorePatterns: [
    '/node_modules/',
    '/e2e-tests/'
  ],
  // If you are using axios or other modules that need transforming
  transformIgnorePatterns: [
    'node_modules/(?!(react-native|@react-native|@react-native-community)/)',
  ],
};