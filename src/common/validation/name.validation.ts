import { Matches } from 'class-validator';

/**
 * Nombres y apellidos: no admiten "<" ni ">". Un nombre real nunca los usa y así
 * no se puede guardar HTML que otro cliente pudiera llegar a renderizar (XSS
 * persistente; hallazgo 40014 de OWASP ZAP).
 */
export const PERSON_NAME_PATTERN = /^[^<>]*$/;

export const IsPersonName = () =>
  Matches(PERSON_NAME_PATTERN, {
    message: 'El nombre y los apellidos no pueden contener los caracteres < o >',
  });
