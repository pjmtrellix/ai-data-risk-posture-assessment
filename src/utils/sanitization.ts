/**
 * Security utilities for input sanitization and XSS prevention
 * Addresses critical vulnerability: XSS in user input rendering
 */

// HTML entities to escape
const HTML_ENTITIES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#x27;',
  '/': '&#x2F;',
  '`': '&#x60;',
  '=': '&#x3D;'
};

/**
 * Escape HTML entities to prevent XSS attacks
 * @param input - Raw user input string
 * @returns Sanitized string safe for HTML rendering
 */
export function escapeHtml(input: string): string {
  if (!input || typeof input !== 'string') {
    return '';
  }
  
  return input.replace(/[&<>"'`=/]/g, (match) => HTML_ENTITIES[match] || match);
}

/**
 * Sanitize user input for display in React components
 * @param input - Raw user input
 * @returns Sanitized string or empty string if invalid
 */
export function sanitizeUserInput(input: unknown): string {
  if (!input) {
    return '';
  }
  
  if (typeof input !== 'string') {
    return '';
  }
  
  // Remove potential script tags and javascript: protocols
  const sanitized = input
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+=/gi, ''); // Remove event handlers like onclick=
  
  // Escape remaining HTML entities
  return escapeHtml(sanitized.trim());
}

/**
 * Sanitize email addresses for display
 * @param email - Email address input
 * @returns Sanitized email or empty string if invalid
 */
export function sanitizeEmail(email: unknown): string {
  if (!email || typeof email !== 'string') {
    return '';
  }
  
  // Basic email validation and sanitization
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const cleanEmail = email.trim().toLowerCase();
  
  if (!emailRegex.test(cleanEmail)) {
    return '';
  }
  
  return escapeHtml(cleanEmail);
}

/**
 * Sanitize user name for display
 * @param name - User name input
 * @returns Sanitized name
 */
export function sanitizeName(name: unknown): string {
  if (!name || typeof name !== 'string') {
    return '';
  }
  
  // Allow letters, spaces, hyphens, apostrophes but escape HTML
  const cleanName = name.replace(/[^a-zA-Z\s\-']/g, '').trim();
  return escapeHtml(cleanName);
}

/**
 * Sanitize job title for display
 * @param title - Job title input
 * @returns Sanitized title
 */
export function sanitizeTitle(title: unknown): string {
  if (!title || typeof title !== 'string') {
    return '';
  }
  
  // Allow alphanumeric, spaces, common punctuation
  const cleanTitle = title.replace(/[^a-zA-Z0-9\s\-.,&()/]/g, '').trim();
  return escapeHtml(cleanTitle);
}

/**
 * Sanitize industry/region/company size selections
 * @param value - Selection value
 * @returns Sanitized value
 */
export function sanitizeSelection(value: unknown): string {
  if (!value || typeof value !== 'string') {
    return '';
  }
  
  // Allow alphanumeric, spaces, hyphens for dropdown values
  const cleanValue = value.replace(/[^a-zA-Z0-9\s-]/g, '').trim();
  return escapeHtml(cleanValue);
}

/**
 * Comprehensive user info sanitization
 * @param userInfo - Raw user information object
 * @returns Sanitized user info safe for display
 */
export function sanitizeUserInfo(userInfo: unknown): {
  name: string;
  email: string;
  industry: string;
  region: string;
  companySize: string;
  title: string;
} {
  const user = userInfo as Record<string, unknown>;
  return {
    name: sanitizeName(user?.name),
    email: sanitizeEmail(user?.email),
    industry: sanitizeSelection(user?.industry),
    region: sanitizeSelection(user?.region),
    companySize: sanitizeSelection(user?.companySize),
    title: sanitizeTitle(user?.title)
  };
}

/**
 * Content Security Policy helper
 * @returns CSP meta tag content
 */
export function getCSPContent(): string {
  return [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline'", // Note: Consider removing unsafe-inline in production
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' data: blob:",
    "connect-src 'self' https://*.amazonaws.com",
    "frame-src 'none'",
    "object-src 'none'",
    "base-uri 'self'"
  ].join('; ');
}

/**
 * Validation helper for form inputs
 * @param value - Input value to validate
 * @param maxLength - Maximum allowed length
 * @returns Validation result
 */
export function validateInput(value: string, maxLength: number = 255): { 
  isValid: boolean; 
  sanitized: string; 
  error?: string; 
} {
  if (!value || typeof value !== 'string') {
    return { isValid: false, sanitized: '', error: 'Invalid input' };
  }
  
  if (value.length > maxLength) {
    return { 
      isValid: false, 
      sanitized: '', 
      error: `Input too long (max ${maxLength} characters)` 
    };
  }
  
  const sanitized = sanitizeUserInput(value);
  
  if (sanitized !== value) {
    return {
      isValid: false,
      sanitized,
      error: 'Input contains potentially unsafe content'
    };
  }
  
  return { isValid: true, sanitized };
}