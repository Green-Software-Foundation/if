/* eslint-disable @typescript-eslint/ban-ts-comment */
const mockWarn = jest.fn();
const mockError = jest.fn();

jest.mock('process');

import {ERRORS} from '@grnsft/if-core/utils';

import {andHandle, mergeObjects} from '../../../if-run/util/helpers';

const {WriteFileError} = ERRORS;

class CustomError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'CustomError';
  }
}

jest.mock('../../../common/util/logger', () => ({
  logger: {
    warn: mockWarn,
    error: mockError,
  },
}));

jest.mock('../../../if-run/lib/aggregate', () => ({
  storeAggregationMetrics: jest.fn(),
}));

describe('if-run/util/helpers: ', () => {
  describe('andHandle(): ', () => {
    afterEach(() => {
      mockWarn.mockReset();
      mockError.mockReset();
      process.exitCode = undefined;
    });

    it('logs error in case of the error is known.', () => {
      const message = 'mock-message';

      andHandle(new WriteFileError(message));
      expect(mockWarn).toHaveBeenCalledTimes(0);
      expect(mockError).toHaveBeenCalledTimes(1);
      expect(process.exitCode).toBe(1);
    });

    it('logs error in case of the error is unknown.', () => {
      const exitSpy = jest
        .spyOn(process, 'exit')
        .mockImplementation((code?: number | undefined): never => {
          throw new Error(`Mocked process.exit with code: ${code}`);
        });

      const message = 'mock-message';

      try {
        andHandle(new CustomError(message));
      } catch (error) {
        expect(exitSpy).toHaveBeenCalledWith(2);
        expect(mockError).toHaveBeenCalledTimes(2);
      }
    });
  });

  describe('mergeObjects(): ', () => {
    it('does not override input.', () => {
      expect.assertions(1);

      const input = {
        a: 1,
        b: false,
        c: 'testInput',
      };

      const defaults = {
        c: 'testDefault',
      };
      const result = mergeObjects(defaults, input);

      expect(result).toEqual(input);
    });

    it('overrides null/undefined inputs.', () => {
      expect.assertions(1);

      const input = {
        a: 1,
        b: false,
        c: 'testInput',
        d: null,
        e: undefined,
      };

      const defaults = {
        c: 'testDefault',
        d: 'testDefault',
        e: 'testDefault',
      };
      const result = mergeObjects(defaults, input);
      const expectedResult = {
        a: 1,
        b: false,
        c: 'testInput',
        d: 'testDefault',
        e: 'testDefault',
      };

      expect(result).toEqual(expectedResult);
    });

    it('adds only properties missing in input.', () => {
      expect.assertions(1);

      const input = {
        a: 1,
        b: false,
        c: 'testInput',
      };

      const defaults = {
        b: true,
        c: 'testDefault',
        d: 25,
      };

      const result = mergeObjects(defaults, input);
      const expectedResult = {
        a: 1,
        b: false,
        c: 'testInput',
        d: 25,
      };

      expect(result).toEqual(expectedResult);
    });

    it('keeps values from input in case of nested objects.', () => {
      expect.assertions(1);

      const input = {
        a: 1,
        b: false,
        c: 'testInput',
        d: {
          e: 1,
        },
      };

      const defaults = {
        b: true,
        c: 'testDefault1',
        d: {
          e: 25,
          f: 'testDefault2',
        },
      };

      const result = mergeObjects(defaults, input);
      const expectedResult = {
        a: 1,
        b: false,
        c: 'testInput',
        d: {
          e: 1,
        },
      };

      expect(result).toEqual(expectedResult);
    });

    it('keeps value from input in case of arrays.', () => {
      expect.assertions(1);

      const input = {
        a: 1,
        b: false,
        c: 'testInput1',
        d: [1, 2, 3, 4],
        e: 'testInput2',
      };

      const defaults = {
        b: true,
        c: 'testDefault1',
        d: [5, 6, 7, 8, 9],
        e: [1, 2, 3],
      };

      const result = mergeObjects(defaults, input);
      const expectedResult = {
        a: 1,
        b: false,
        c: 'testInput1',
        d: [1, 2, 3, 4],
        e: 'testInput2',
      };

      expect(result).toEqual(expectedResult);
    });
  });
});
