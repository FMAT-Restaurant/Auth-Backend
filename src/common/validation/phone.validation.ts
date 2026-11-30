import { Matches } from 'class-validator';

/**
 * Teléfono opcional: vacío, o dígitos con un "+" inicial opcional y separadores
 * comunes (espacios, guiones, puntos y paréntesis), entre 7 y 15 dígitos.
 * Evita que el campo guarde texto arbitrario como HTML o rutas.
 */
export const PHONE_PATTERN = /^$|^\+?(?=(?:\D*\d){7,15}\D*$)[\d\s().-]+$/;

export const IsPhone = () =>
  Matches(PHONE_PATTERN, {
    message:
      'El teléfono solo puede contener dígitos, espacios, +, -, . y paréntesis (7 a 15 dígitos)',
  });
