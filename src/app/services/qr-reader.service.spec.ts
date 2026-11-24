import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { QRReaderService, ZXING_READER } from './qr-reader.service';
import type { ReadResult } from 'zxing-wasm';

describe('QRReaderService', () => {
  let service: QRReaderService;
  let prepareZXingModule: ReturnType<typeof vi.fn<typeof import('zxing-wasm').prepareZXingModule>>;
  let readBarcodes: ReturnType<typeof vi.fn<typeof import('zxing-wasm').readBarcodes>>;

  beforeEach(() => {
    prepareZXingModule = vi.fn();
    readBarcodes = vi.fn().mockResolvedValue([]);

    TestBed.configureTestingModule({
      providers: [{
        provide: ZXING_READER,
        useValue: { prepareZXingModule, readBarcodes }
      }]
    });
    service = TestBed.inject(QRReaderService);
  });

  it('prepares the ZXing module to load its WASM file from the app assets', () => {
    expect(prepareZXingModule).toHaveBeenCalledTimes(1);
    const configuration = prepareZXingModule.mock.calls[0]?.[0];
    const locateFile = configuration?.overrides?.locateFile;

    expect(locateFile).toBeDefined();
    expect(locateFile?.('zxing.wasm', '/assets/')).toBe('/wasm/zxing_full.wasm');
    expect(locateFile?.('worker.js', '/assets/')).toBe('/assets/worker.js');
  });

  it('reads only QR codes and returns the decoder results', async () => {
    const imageData = {
      data: new Uint8ClampedArray(16),
      width: 2,
      height: 2,
      colorSpace: 'srgb'
    } satisfies ImageData;
    const results: ReadResult[] = [];
    readBarcodes.mockResolvedValue(results);

    await expect(service.read(imageData)).resolves.toEqual(results);

    expect(readBarcodes).toHaveBeenCalledTimes(1);
    expect(readBarcodes).toHaveBeenCalledWith(imageData, {
      formats: ['QRCode']
    });
  });
});
