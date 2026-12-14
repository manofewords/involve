import { fileExtension, formatDuration, formatFileSize } from './format';

describe('formatDuration', () => {
  it.each([
    [0, '0:00'],
    [6.3, '0:06'],
    [59.6, '1:00'],
    [75, '1:15'],
    [3600, '60:00'],
    [-5, '0:00'],
  ])('formats %s seconds as %s', (seconds, expected) => {
    expect(formatDuration(seconds)).toBe(expected);
  });
});

describe('formatFileSize', () => {
  it.each([
    [0, '0 B'],
    [149, '149 B'],
    [1024, '1 KB'],
    [1536, '1.5 KB'],
    [15_660, '15 KB'],
    [1_572_864, '1.5 MB'],
    [5 * 1024 ** 3, '5 GB'],
  ])('formats %s bytes as %s', (bytes, expected) => {
    expect(formatFileSize(bytes)).toBe(expected);
  });
});

describe('fileExtension', () => {
  it.each([
    ['report.pdf', 'PDF'],
    ['archive.tar.gz', 'GZ'],
    ['README', ''],
    ['.gitignore', ''],
  ])('returns the extension of %s as "%s"', (fileName, expected) => {
    expect(fileExtension(fileName)).toBe(expected);
  });
});
