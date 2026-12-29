import { describe, expect, it } from 'vitest';
import { tornProfile } from '../paperTear';

describe('tornProfile', () => {
  it('gives the same torn edge for the same envelope, so both halves always match', () => {
    expect(tornProfile(640, 'HS-01', 5)).toEqual(tornProfile(640, 'HS-01', 5));
    expect(tornProfile(640, 'HS-01', 5)).not.toEqual(tornProfile(640, 'HS-02', 5));
  });

  it('covers the whole width and never eats into the printed text', () => {
    const profile = tornProfile(640, 'HS-01', 5);
    expect(profile).toHaveLength(641);
    expect(Math.max(...profile.map(Math.abs))).toBeLessThan(10);
  });
});
