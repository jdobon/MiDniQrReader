import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { QRDataParserService } from './qr-data-parser.service';

describe('QRDataParserService', () => {
  let service: QRDataParserService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(QRDataParserService);
  });

  it('rejects data that does not start with the DNI document marker', async () => {
    await expect(service.parse(new Uint8Array([0x00, 0x03]), new Map()))
      .rejects.toThrow('Documento no reconocido');
  });

  it('rejects document versions that are not supported', async () => {
    await expect(service.parse(new Uint8Array([0xdc, 0x02]), new Map()))
      .rejects.toThrow('Versión de documento no soportada');
  });
});
