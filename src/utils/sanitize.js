/**
 * Sanitiza una cadena de texto.
 * - Devuelve una cadena vacía si el valor no es string.
 * - Elimina espacios al inicio y al final.
 * - Limita la longitud máxima a 255 caracteres.
 *
 * @param {unknown} str
 * @returns {string}
 */
export function sanitizeString(str) {
  if (typeof str !== 'string') {
    return '';
  }

  return str.trim().slice(0, 255);
}

/**
 * Sanitiza un correo electrónico.
 * - Devuelve una cadena vacía si el valor no es string.
 * - Convierte a minúsculas.
 * - Elimina espacios al inicio y al final.
 * - Limita la longitud máxima a 254 caracteres.
 *
 * @param {unknown} email
 * @returns {string}
 */
export function sanitizeEmail(email) {
  if (typeof email !== 'string') {
    return '';
  }

  return email.trim().toLowerCase().slice(0, 254);
}

/**
 * Verifica si una cadena contiene caracteres de control ASCII.
 * Rango evaluado:
 * - 0 a 31
 * - 127 (DEL)
 *
 * @param {unknown} str
 * @returns {boolean}
 */
export function hasControlChars(str) {
  if (typeof str !== 'string') {
    return false;
  }

  return /[\x00-\x1F\x7F]/.test(str);
}

/**
 * Verifica si una cadena contiene algo con apariencia
 * de etiqueta HTML.
 *
 * Ejemplos detectados:
 * <script>
 * </div>
 * <img src="x">
 *
 * @param {unknown} str
 * @returns {boolean}
 */
export function hasHtmlTags(str) {
  if (typeof str !== 'string') {
    return false;
  }

  return /<\s*\/?\s*[a-zA-Z][^>]*>/.test(str);
}