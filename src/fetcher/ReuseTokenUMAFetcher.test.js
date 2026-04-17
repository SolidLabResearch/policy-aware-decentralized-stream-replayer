jest.mock('cross-fetch', () => ({
  fetch: jest.fn(),
}));

const crossFetch = require('cross-fetch');
const { ReuseTokenUMAFetcher } = require('./ReuseTokenUMAFetcher');

function mockResponse(status, headers = {}) {
  return {
    status,
    ok: status >= 200 && status < 300,
    headers: {
      get: (name) => headers[name] ?? headers[name.toLowerCase()] ?? null,
    },
    json: async () => ({}),
    text: async () => '',
  };
}

describe('ReuseTokenUMAFetcher benchmark guard', () => {
  const mockedFetch = crossFetch.fetch;

  beforeEach(() => {
    mockedFetch.mockReset();
    delete process.env.REPLAYER_UMA_BENCHMARK_MODE;
  });

  test('rejects public endpoints in benchmark mode', async () => {
    process.env.REPLAYER_UMA_BENCHMARK_MODE = 'true';
    mockedFetch.mockResolvedValue(mockResponse(200));
    const subject = new ReuseTokenUMAFetcher({
      token: 'http://localhost:3000/alice/profile/card#me',
      token_format: 'urn:solidlab:uma:claims:formats:webid',
    });

    await expect(subject.fetch('http://localhost:3000/alice/acc-x/')).rejects.toThrow(
      /Benchmark guard: .*without UMA challenge/
    );
  });

  test('keeps non-benchmark behavior unchanged for public endpoints', async () => {
    mockedFetch.mockResolvedValue(mockResponse(200));
    const subject = new ReuseTokenUMAFetcher({
      token: 'http://localhost:3000/alice/profile/card#me',
      token_format: 'urn:solidlab:uma:claims:formats:webid',
    });

    const response = await subject.fetch('http://localhost:3000/alice/acc-x/');
    expect(response.status).toBe(200);
  });
});
