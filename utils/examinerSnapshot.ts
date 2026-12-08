import type { Examiner } from '../components/ExaminerModal';

export interface ExaminerSnapshot {
    examinerId?: string;
    examinerName?: string;
    examinerRole?: Examiner['role'];
    examinerColor?: string;
}

// Backfill only missing display data before removing a master entry.
// Never replace an existing examination snapshot with the master's latest name.
export function preserveExaminerSnapshot<T extends ExaminerSnapshot>(record: T, examiner: Examiner): T {
    if (record.examinerId !== examiner.id) return record;
    if (record.examinerName?.trim() && record.examinerRole && record.examinerColor) return record;
    return {
        ...record,
        examinerName: record.examinerName?.trim() ? record.examinerName : examiner.name,
        examinerRole: record.examinerRole ?? examiner.role,
        examinerColor: record.examinerColor || examiner.color,
    };
}

// Historical records own their display data, even while a master entry still exists.
export function resolveChartExaminer(record: ExaminerSnapshot, examiners: Examiner[], fallback: Examiner): Examiner {
    const master = record.examinerId
        ? examiners.find(e => e.id === record.examinerId)
        : examiners.find(e => e.name === record.examinerName);
    if (!record.examinerName?.trim() && !master) return fallback;
    return {
        ...(master ?? fallback),
        id: record.examinerId ?? master?.id ?? `legacy-${record.examinerName}`,
        name: record.examinerName?.trim() ? record.examinerName : master?.name ?? fallback.name,
        role: record.examinerRole ?? master?.role ?? fallback.role,
        color: record.examinerColor || master?.color || fallback.color,
    };
}
