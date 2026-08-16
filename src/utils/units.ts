<<<<<<< HEAD
// Unit conversion utilities for JumpForge (Inches ↔ Centimeters)

export type JumpUnit = 'in' | 'cm';

export const INCHES_TO_CM = 2.54;

/**
 * Converts a jump measurement stored in inches to the target display unit
 */
export function convertJumpValue(valueInInches: number, targetUnit: JumpUnit): number {
  if (targetUnit === 'cm') {
    return Number((valueInInches * INCHES_TO_CM).toFixed(1));
  }
  return Number(valueInInches.toFixed(1));
}

/**
 * Converts an input value from the selected unit back to inches for standard storage
 */
export function convertToInches(inputValue: number, inputUnit: JumpUnit): number {
  if (inputUnit === 'cm') {
    return Number((inputValue / INCHES_TO_CM).toFixed(2));
  }
  return Number(inputValue.toFixed(2));
}

/**
 * Formats a jump measurement with appropriate unit label
 */
export function formatJumpMetric(valueInInches: number, unit: JumpUnit, isHorizontal = false): string {
  if (unit === 'cm') {
    const cmValue = (valueInInches * INCHES_TO_CM).toFixed(1);
    return `${cmValue} cm`;
  }

  if (isHorizontal) {
    const feet = Math.floor(valueInInches / 12);
    const remainingInches = (valueInInches % 12).toFixed(1);
    if (feet > 0) {
      return `${feet}' ${remainingInches}" (${valueInInches.toFixed(1)} in)`;
    }
  }

  return `${valueInInches.toFixed(1)} in`;
}
=======
// Unit conversion utilities for JumpForge (Inches ↔ Centimeters)

export type JumpUnit = 'in' | 'cm';

export const INCHES_TO_CM = 2.54;

/**
 * Converts a jump measurement stored in inches to the target display unit
 */
export function convertJumpValue(valueInInches: number, targetUnit: JumpUnit): number {
  if (targetUnit === 'cm') {
    return Number((valueInInches * INCHES_TO_CM).toFixed(1));
  }
  return Number(valueInInches.toFixed(1));
}

/**
 * Converts an input value from the selected unit back to inches for standard storage
 */
export function convertToInches(inputValue: number, inputUnit: JumpUnit): number {
  if (inputUnit === 'cm') {
    return Number((inputValue / INCHES_TO_CM).toFixed(2));
  }
  return Number(inputValue.toFixed(2));
}

/**
 * Formats a jump measurement with appropriate unit label
 */
export function formatJumpMetric(valueInInches: number, unit: JumpUnit, isHorizontal = false): string {
  if (unit === 'cm') {
    const cmValue = (valueInInches * INCHES_TO_CM).toFixed(1);
    return `${cmValue} cm`;
  }

  if (isHorizontal) {
    const feet = Math.floor(valueInInches / 12);
    const remainingInches = (valueInInches % 12).toFixed(1);
    if (feet > 0) {
      return `${feet}' ${remainingInches}" (${valueInInches.toFixed(1)} in)`;
    }
  }

  return `${valueInInches.toFixed(1)} in`;
}
>>>>>>> 969b0ff3e91c0a348b4fc328fd460f8a640615e1
