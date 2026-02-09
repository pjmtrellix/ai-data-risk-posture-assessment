/**
 * Comprehensive input validation and sanitization utilities
 * Copied from Lambda functions with same security controls
 */

function sanitizeString(input, maxLength = 255) {
  if (!input || typeof input !== 'string') {
    return '';
  }

  let sanitized = input
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+=/gi, '')
    .replace(/[<>]/g, '')
    .trim();

  return sanitized.slice(0, maxLength);
}

function validateEmail(email) {
  if (!email || typeof email !== 'string') {
    return { isValid: false, error: 'Email is required and must be a string' };
  }

  const sanitized = sanitizeString(email, 254);
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailRegex.test(sanitized)) {
    return { isValid: false, error: 'Invalid email format' };
  }

  return { isValid: true, value: sanitized.toLowerCase() };
}

function validateName(name) {
  if (!name || typeof name !== 'string') {
    return { isValid: false, error: 'Name is required and must be a string' };
  }

  const sanitized = sanitizeString(name, 100);

  if (sanitized.length < 2) {
    return { isValid: false, error: 'Name must be at least 2 characters long' };
  }

  if (!/^[a-zA-Z\s\-']+$/.test(sanitized)) {
    return { isValid: false, error: 'Name contains invalid characters' };
  }

  return { isValid: true, value: sanitized };
}

function validateTitle(title) {
  if (!title || typeof title !== 'string') {
    return { isValid: false, error: 'Title is required and must be a string' };
  }

  const sanitized = sanitizeString(title, 150);

  if (sanitized.length < 2) {
    return { isValid: false, error: 'Title must be at least 2 characters long' };
  }

  if (!/^[a-zA-Z0-9\s\-.,&()\/]+$/.test(sanitized)) {
    return { isValid: false, error: 'Title contains invalid characters' };
  }

  return { isValid: true, value: sanitized };
}

function validateSelection(value, allowedValues, fieldName) {
  if (!value || typeof value !== 'string') {
    return { isValid: false, error: `${fieldName} is required and must be a string` };
  }

  const sanitized = sanitizeString(value, 100).toLowerCase();

  if (!allowedValues.includes(sanitized)) {
    return { isValid: false, error: `Invalid ${fieldName} selection` };
  }

  return { isValid: true, value: sanitized };
}

function validateUserInfo(userInfo) {
  if (!userInfo || typeof userInfo !== 'object') {
    return { isValid: false, error: 'User information is required and must be an object' };
  }

  const allowedIndustries = [
    'technology', 'financial-services', 'healthcare', 'government', 'defense',
    'energy', 'manufacturing', 'telecommunications', 'education', 'consulting',
    'retail', 'transportation', 'other'
  ];

  const allowedRegions = [
    'north-america', 'europe', 'asia-pacific', 'middle-east-africa',
    'south-america', 'australia'
  ];

  const allowedCompanySizes = [
    'less-than-50', '50-200', '200-1000', '1000-5000', 'more-than-5000'
  ];

  const nameValidation = validateName(userInfo.name);
  if (!nameValidation.isValid) {
    return { isValid: false, error: nameValidation.error };
  }

  const emailValidation = validateEmail(userInfo.email);
  if (!emailValidation.isValid) {
    return { isValid: false, error: emailValidation.error };
  }

  const titleValidation = validateTitle(userInfo.title);
  if (!titleValidation.isValid) {
    return { isValid: false, error: titleValidation.error };
  }

  const industryValidation = validateSelection(userInfo.industry, allowedIndustries, 'industry');
  if (!industryValidation.isValid) {
    return { isValid: false, error: industryValidation.error };
  }

  const regionValidation = validateSelection(userInfo.region, allowedRegions, 'region');
  if (!regionValidation.isValid) {
    return { isValid: false, error: regionValidation.error };
  }

  const companySizeValidation = validateSelection(userInfo.companySize, allowedCompanySizes, 'company size');
  if (!companySizeValidation.isValid) {
    return { isValid: false, error: companySizeValidation.error };
  }

  return {
    isValid: true,
    value: {
      name: nameValidation.value,
      email: emailValidation.value,
      title: titleValidation.value,
      industry: industryValidation.value,
      region: regionValidation.value,
      companySize: companySizeValidation.value
    }
  };
}

function validateAssessmentResponse(response) {
  if (!response || typeof response !== 'object') {
    return { isValid: false, error: 'Response must be an object' };
  }

  if (!response.questionId || typeof response.questionId !== 'string') {
    return { isValid: false, error: 'Question ID is required and must be a string' };
  }

  const questionId = sanitizeString(response.questionId, 50);
  if (!/^q(\d+|[a-zA-Z]+\d+)$/.test(questionId) || questionId.length > 20) {
    return { isValid: false, error: 'Invalid question ID format' };
  }

  if (!response.answer || typeof response.answer !== 'string') {
    return { isValid: false, error: 'Answer is required and must be a string' };
  }

  if (!['A', 'B', 'C', 'D'].includes(response.answer)) {
    return { isValid: false, error: 'Answer must be A, B, C, or D' };
  }

  if (typeof response.score !== 'number' || ![1, 2, 3, 4].includes(response.score)) {
    return { isValid: false, error: 'Score must be 1, 2, 3, or 4' };
  }

  const allowedDomains = ['threat', 'situation', 'response', 'risk', 'program'];
  if (!response.domain || !allowedDomains.includes(response.domain)) {
    return { isValid: false, error: 'Invalid domain' };
  }

  return {
    isValid: true,
    value: {
      questionId,
      answer: response.answer,
      score: response.score,
      domain: response.domain
    }
  };
}

function validateAssessmentResponses(responses, assessmentType = 'quick') {
  if (!Array.isArray(responses)) {
    return { isValid: false, error: 'Responses must be an array' };
  }

  if (responses.length === 0) {
    return { isValid: false, error: 'At least one response is required' };
  }

  const maxResponses = assessmentType === 'full' ? 250 : 11;
  if (responses.length > maxResponses) {
    return { isValid: false, error: `Maximum ${maxResponses} responses allowed for ${assessmentType} assessment` };
  }

  const validatedResponses = [];
  const seenQuestionIds = new Set();

  for (let i = 0; i < responses.length; i++) {
    const validation = validateAssessmentResponse(responses[i]);
    if (!validation.isValid) {
      return { isValid: false, error: `Response ${i + 1}: ${validation.error}` };
    }

    if (seenQuestionIds.has(validation.value.questionId)) {
      return { isValid: false, error: `Duplicate response for question ${validation.value.questionId}` };
    }

    seenQuestionIds.add(validation.value.questionId);
    validatedResponses.push(validation.value);
  }

  return { isValid: true, value: validatedResponses };
}

function validateSectionsCompleted(sectionsCompleted) {
  if (!sectionsCompleted) {
    return { isValid: true, value: [] };
  }

  if (!Array.isArray(sectionsCompleted)) {
    return { isValid: false, error: 'Sections completed must be an array' };
  }

  const validatedSections = [];
  for (const sectionId of sectionsCompleted) {
    if (typeof sectionId !== 'string' || sectionId.length > 50) {
      return { isValid: false, error: 'Invalid section ID' };
    }
    validatedSections.push(sanitizeString(sectionId, 50));
  }

  return { isValid: true, value: validatedSections };
}

function validateDomainScores(domainScores, assessmentType = 'quick') {
  if (!Array.isArray(domainScores)) {
    return { isValid: false, error: 'Domain scores must be an array' };
  }

  const allowedDomains = ['threat', 'situation', 'response', 'risk', 'program'];
  const validatedScores = [];

  for (const score of domainScores) {
    if (!score || typeof score !== 'object') {
      return { isValid: false, error: 'Domain score must be an object' };
    }

    if (!allowedDomains.includes(score.domain)) {
      return { isValid: false, error: 'Invalid domain in score' };
    }

    if (typeof score.score !== 'number' || score.score < 0) {
      return { isValid: false, error: 'Invalid score value' };
    }

    const maxPossibleScore = assessmentType === 'full' ? 200 : 50;
    if (typeof score.maxScore !== 'number' || score.maxScore < 0 || score.maxScore > maxPossibleScore) {
      return { isValid: false, error: 'Invalid max score value' };
    }

    if (typeof score.percentage !== 'number' || score.percentage < 0 || score.percentage > 100) {
      return { isValid: false, error: 'Invalid percentage value' };
    }

    validatedScores.push({
      domain: score.domain,
      score: Math.round(score.score),
      maxScore: Math.round(score.maxScore),
      percentage: Math.round(score.percentage)
    });
  }

  return { isValid: true, value: validatedScores };
}

module.exports = {
  sanitizeString,
  validateEmail,
  validateName,
  validateTitle,
  validateSelection,
  validateUserInfo,
  validateAssessmentResponse,
  validateAssessmentResponses,
  validateDomainScores,
  validateSectionsCompleted
};
