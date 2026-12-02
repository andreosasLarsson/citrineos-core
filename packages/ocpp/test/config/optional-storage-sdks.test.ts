// SPDX-FileCopyrightText: 2026 Contributors to the CitrineOS Project
//
// SPDX-License-Identifier: Apache-2.0
import { describe, expect, it, vi } from 'vitest';

// Stands in for the SDKs not being installed: loading either one fails.
vi.mock('@aws-sdk/client-s3', () => {
  throw new Error('@aws-sdk/client-s3 was loaded');
});
vi.mock('@google-cloud/storage', () => {
  throw new Error('@google-cloud/storage was loaded');
});

// vitest wraps anything a mock factory throws, so the original is the cause.
const causeOfLoadFailure = (load: Promise<unknown>): Promise<unknown> =>
  load.then(
    () => undefined,
    (error: Error) => error.cause,
  );

describe('optional storage SDKs', () => {
  it('are not loaded by importing @citrineos/ocpp', async () => {
    const ocpp = await import('@citrineos/ocpp');

    expect(ocpp.LocalStorage).toBeDefined();
  });

  it('are loaded by the provider modules that use them', async () => {
    await expect(causeOfLoadFailure(import('@/config/files/s3-storage.js'))).resolves.toMatchObject(
      { message: '@aws-sdk/client-s3 was loaded' },
    );
    await expect(
      causeOfLoadFailure(import('@/config/files/gcp-cloud-storage.js')),
    ).resolves.toMatchObject({ message: '@google-cloud/storage was loaded' });
  });
});
