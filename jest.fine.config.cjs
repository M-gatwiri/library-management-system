module.exports = {
  testEnvironment: 'node',
  testMatch: ['<rootDir>/src/borrow-requests/fine-calculator.spec.ts'],
  transform: {
    '^.+\\.tsx?$': '<rootDir>/jest.typescript-transformer.cjs',
  },
  moduleNameMapper: {
    '^(\\.{1,2}/.*)\\.js$': '$1',
  },
};
