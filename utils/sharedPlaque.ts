import type { MeasurementMethod, Plaque, ToothData } from '../types';

export const methods: MeasurementMethod[] = ['1-point', '4-point', '6-point'];
export const quadrants = ['UL', 'UR', 'LL', 'LR'] as const;
export type Mouth = Record<typeof quadrants[number], ToothData[]>;
export type MethodData = Record<MeasurementMethod, Mouth>;
export type SharedPlaque = Record<typeof quadrants[number], Record<number, Plaque>>;
export const emptyPlaque = (): Plaque => ({ distal: false, buccal: false, mesial: false, lingual: false, occlusal: false });
export const createSharedPlaque = (): SharedPlaque => Object.fromEntries(quadrants.map(q => [q, Object.fromEntries(Array.from({ length: 8 }, (_, i) => [i + 1, emptyPlaque()]))])) as SharedPlaque;
export function extractPlaque(mouth: Mouth): SharedPlaque {
    const result = createSharedPlaque();
    for (const q of quadrants) for (const tooth of mouth[q] ?? []) result[q][tooth.id] = { ...emptyPlaque(), ...tooth.plaque };
    return result;
}
export function withSharedPlaque(data: MethodData, plaque: SharedPlaque): MethodData {
    return Object.fromEntries(methods.map(method => [method, Object.fromEntries(quadrants.map(q => [q, data[method][q].map(tooth => ({ ...tooth, plaque: plaque[q][tooth.id] ?? emptyPlaque() }))]))])) as MethodData;
}
// Shared plaque is stored once; per-method values are projected for the UI.
export function serializeSharedRecord<T extends { data: MethodData; sharedPlaque?: SharedPlaque }>(record: T): T {
    if (!record.sharedPlaque) return record;
    const data = Object.fromEntries(methods.map(method => [method, Object.fromEntries(quadrants.map(q => [q, record.data[method][q].map(({ plaque: _plaque, ...tooth }) => tooth)]))]));
    return { ...record, data } as T;
}
export function hydrateSharedRecord<T extends { data: MethodData; sharedPlaque?: SharedPlaque }>(record: T): T {
    return record.sharedPlaque ? { ...record, data: withSharedPlaque(record.data, record.sharedPlaque) } : record;
}
