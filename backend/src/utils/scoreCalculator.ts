// src/utils/scoreCalculator.ts
import { UomType } from '@prisma/client';
import { differenceInCalendarDays } from 'date-fns';

/**
 * Computes a normalized progress score (0.0 – 1.0+)
 * based on the UoM type defined in the problem statement.
 *
 * Returns null when insufficient data is provided.
 */
export function computeScore(params: {
  uomType: UomType;
  targetValue: number;
  actualValue?: number | null;
  targetDate?: Date | null;
  completionDate?: Date | null;
}): number | null {
  const { uomType, targetValue, actualValue, targetDate, completionDate } = params;

  switch (uomType) {
    // Higher is better (e.g., Sales Revenue, Units Sold)
    case UomType.MIN: {
      if (actualValue == null || targetValue === 0) return null;
      return actualValue / targetValue;
    }

    // Lower is better (e.g., TAT, Defect count, Cost)
    case UomType.MAX: {
      if (actualValue == null || actualValue === 0) return null;
      return targetValue / actualValue;
    }

    // Date-based completion
    case UomType.TIMELINE: {
      if (!targetDate) return null;
      if (!completionDate) return 0; // Not yet completed

      const totalDays = differenceInCalendarDays(targetDate, new Date());
      const daysEarly = differenceInCalendarDays(targetDate, completionDate);

      if (daysEarly >= 0) return 1.0; // Completed on or before deadline
      // Late: penalise proportionally
      const latePenalty = Math.abs(daysEarly) / (Math.max(totalDays, 1));
      return Math.max(0, 1 - latePenalty);
    }

    // Zero = success (e.g., Safety incidents, Escalations)
    case UomType.ZERO: {
      if (actualValue == null) return null;
      return actualValue === 0 ? 1.0 : 0.0;
    }

    default:
      return null;
  }
}

/**
 * Computes a weighted overall score for a set of goals.
 * Returns a percentage (0–100).
 */
export function computeOverallScore(
  goals: Array<{
    weightage: number;
    score: number | null;
  }>,
): number {
  const eligibleGoals = goals.filter((g) => g.score !== null);
  if (!eligibleGoals.length) return 0;

  const totalWeight = eligibleGoals.reduce((sum, g) => sum + g.weightage, 0);
  if (totalWeight === 0) return 0;

  const weightedSum = eligibleGoals.reduce(
    (sum, g) => sum + (g.score! * g.weightage),
    0,
  );

  return Math.min(100, (weightedSum / totalWeight) * 100);
}