# Copilot instructions

## Project overview

- This is a browser-only Angular 20 application named `midni-qr-reader`.
- It scans Spanish DNI QR payloads, decodes the proprietary binary format, converts the embedded JPEG 2000 photo to PNG, and verifies the ECDSA signature using trusted X.509 certificates.
- Keep user-facing text in Spanish unless a task explicitly requires otherwise.
- Preserve existing public names and DNI field identifiers where they are part of the data model or QR format.

## Architecture

- Application entry point: `src/app/app.component.ts`.
- Main component: `src/app/components/midni-qr-reader/midni-qr-reader.component.ts`.
- QR decoding: `src/app/services/qr-reader.service.ts` using `zxing-wasm`.
- DNI parsing and cryptographic verification: `src/app/services/qr-data-parser.service.ts` using `asn1js`, `pkijs`, `buffer`, and `jpeg2000`.
- Shared result types: `src/app/models/datos-dni.ts` and `src/app/models/header-info.ts`.
- Components are standalone. Follow the existing Angular 20 style using `standalone: true`, `inject()`, and template URLs; do not introduce NgModules.

## TypeScript and Angular conventions

- Treat `strict` TypeScript settings and Angular strict template checking as required.
- Do not use `any`, implicit casts, or broad exception handling to silence type or runtime errors.
- Use explicit types and null checks when handling optional browser APIs and QR fields.
- Keep imports and formatting consistent with the current files. Prettier settings use a print width of 100 and single quotes.
- Prefer focused services and pure helpers over expanding component responsibilities.
- Preserve RxJS usage only where it fits the existing async/browser flow; current service APIs are mostly promise-based.

## QR parsing rules

- QR payload validation is format-sensitive. `0xDC` identifies the document and `0x03` identifies the supported version.
- Field IDs and certificate reference offsets are encoded in the DNI payload. Do not rename or reorder them casually.
- Validate payload length and required fields before indexing or decoding them.
- Unknown or unsupported certificate references must remain verification failures, not inferred trusted results.
- Keep C40 decoding, date parsing, field mapping, JPEG 2000 conversion, and signature verification as separate concerns.
- When changing parser behavior, add or extend Jasmine tests around edge cases and binary offsets. There are currently no source test files.

## Security and sensitive behavior

- Never log personal DNI data, QR payload bytes, signatures, or extracted photos.
- Do not weaken signature validation or substitute a success-shaped fallback for a missing/invalid certificate.
- Preserve certificate trust behavior and validate ECDSA with SHA-256.
- Do not add, replace, or remove certificates unless the task explicitly requests it.
- Avoid sending DNI data or images to external services.
- Use browser object URLs for photos and revoke them when components are destroyed or replaced.
- Stop camera media tracks and detach camera streams when scanning succeeds or the component is destroyed.

## Browser and WASM dependencies

- `zxing-wasm` must load `/wasm/zxing_full.wasm`; preserve its `locateFile` configuration.
- QR code detection is limited to `formats: ['QRCode']`.
- Camera access requires browser media support. Keep graceful Spanish error messages for denied or unavailable cameras.
- File and canvas operations depend on browser APIs such as `Image`, `FileReader`, `URL`, `Blob`, `Canvas`, and `Web Crypto`.
- Do not add Node-only APIs to browser code.

## Build and validation

- Install dependencies with `npm install` or `npm ci` when needed.
- Run `npm start` for development on the Angular dev server.
- Run `npm run build` for the production build.
- Run `npm test -- --watch=false --browsers=ChromeHeadless` for one-shot Jasmine/Karma tests.
- Run the smallest relevant build or test command after changes. The Visual Studio JavaScript project uses `npm start` as the startup command.
- Do not edit files under `node_modules`, `dist`, `.angular/cache`, `.vs`, or `obj`.

## Change discipline

- Make surgical changes and preserve existing behavior outside the requested scope.
- Update directly related tests and README documentation when behavior or commands change.
- Before editing parser or verification code, verify offsets, field IDs, and certificate references against the existing implementation and repository sample assets.
- If a browser API or WASM asset is unavailable, report the exact failure rather than adding a fake or silent fallback.
