/**
 * Assessment Routes - Consolidated from Lambda functions
 * With built-in security fixes
 */

const express = require('express');
const router = express.Router();
const AWS = require('aws-sdk');
const dynamodb = new AWS.DynamoDB.DocumentClient();

// Import validation utilities
const {
  validateUserInfo,
  validateAssessmentResponses,
  validateDomainScores,
  validateSectionsCompleted,
  sanitizeString
} = require('../utils/validation');

// ==========================================
// POST /api/assessments - Submit Assessment
// ==========================================

router.post('/', async (req, res, next) => {
  try {
    const {
      assessmentId,
      userInfo,
      responses,
      domainScores,
      overallScore,
      overallPercentage,
      assessmentType = 'quick',
      sectionsCompleted,
      benchmarkData,
      recommendations,
      completionTime
    } = req.body;

    // Validate assessment ID
    if (!assessmentId || typeof assessmentId !== 'string') {
      return res.status(400).json({
        error: 'Assessment ID is required and must be a string',
        timestamp: new Date().toISOString()
      });
    }

    const assessmentIdRegex = /^assessment_[0-9]+_[a-zA-Z0-9]+$/;
    if (!assessmentIdRegex.test(assessmentId) || assessmentId.length > 100) {
      return res.status(400).json({
        error: 'Invalid assessment ID format',
        timestamp: new Date().toISOString()
      });
    }

    // Validate user information
    const userInfoValidation = validateUserInfo(userInfo);
    if (!userInfoValidation.isValid) {
      return res.status(400).json({
        error: `User info validation failed: ${userInfoValidation.error}`,
        timestamp: new Date().toISOString()
      });
    }
    const validatedUserInfo = userInfoValidation.value;

    // Validate assessment responses
    const responsesValidation = validateAssessmentResponses(responses, assessmentType);
    if (!responsesValidation.isValid) {
      return res.status(400).json({
        error: `Responses validation failed: ${responsesValidation.error}`,
        timestamp: new Date().toISOString()
      });
    }
    const validatedResponses = responsesValidation.value;

    // Validate domain scores
    const domainScoresValidation = validateDomainScores(domainScores, assessmentType);
    if (!domainScoresValidation.isValid) {
      return res.status(400).json({
        error: `Domain scores validation failed: ${domainScoresValidation.error}`,
        timestamp: new Date().toISOString()
      });
    }
    const validatedDomainScores = domainScoresValidation.value;

    // Validate sections completed (for full assessments)
    const sectionsValidation = validateSectionsCompleted(sectionsCompleted);
    if (!sectionsValidation.isValid) {
      return res.status(400).json({
        error: `Sections validation failed: ${sectionsValidation.error}`,
        timestamp: new Date().toISOString()
      });
    }
    const validatedSectionsCompleted = sectionsValidation.value;

    // Validate overall scores
    const maxScore = assessmentType === 'full' ? 1000 : 44;
    if (typeof overallScore !== 'number' || overallScore < 0 || overallScore > maxScore) {
      return res.status(400).json({
        error: `Invalid overall score (must be between 0 and ${maxScore})`,
        timestamp: new Date().toISOString()
      });
    }

    if (typeof overallPercentage !== 'number' || overallPercentage < 0 || overallPercentage > 100) {
      return res.status(400).json({
        error: 'Invalid overall percentage (must be between 0 and 100)',
        timestamp: new Date().toISOString()
      });
    }

    // Validate assessment type
    if (!['quick', 'full'].includes(assessmentType)) {
      return res.status(400).json({
        error: 'Invalid assessment type (must be quick or full)',
        timestamp: new Date().toISOString()
      });
    }

    // Validate completion time (optional)
    let validatedCompletionTime = null;
    if (completionTime !== undefined && completionTime !== null) {
      if (typeof completionTime !== 'number' || completionTime < 0 || completionTime > 1440) {
        return res.status(400).json({
          error: 'Invalid completion time (must be between 0 and 1440 minutes)',
          timestamp: new Date().toISOString()
        });
      }
      validatedCompletionTime = Math.round(completionTime);
    }

    const timestamp = new Date().toISOString();

    // Prepare sanitized item for DynamoDB storage
    const item = {
      assessmentId: assessmentId,
      userEmail: validatedUserInfo.email,
      timestamp,
      assessmentType,
      userInfo: validatedUserInfo,
      responses: validatedResponses,
      domainScores: validatedDomainScores,
      overallScore: Math.round(overallScore),
      overallPercentage: Math.round(overallPercentage),
      completionTime: validatedCompletionTime,
      sectionsCompleted: validatedSectionsCompleted,
      // SECURITY FIX: Minimal metadata, no IP logging
      metadata: {
        userAgent: req.get('user-agent')?.substring(0, 500),
        responseCount: validatedResponses.length
      },
      createdAt: timestamp,
      updatedAt: timestamp,
      ttl: Math.floor(Date.now() / 1000) + (365 * 24 * 60 * 60) // 1 year TTL
    };

    // Add optional analytics data if provided
    if (benchmarkData && typeof benchmarkData === 'object') {
      item.benchmarkPercentiles = {
        industry: Math.round(benchmarkData.industry?.percentile || 0),
        companySize: Math.round(benchmarkData.companySize?.percentile || 0),
        region: Math.round(benchmarkData.region?.percentile || 0)
      };
    }

    if (recommendations && Array.isArray(recommendations)) {
      item.recommendationCount = Math.min(recommendations.length, 50);
    }

    console.log('Storing assessment:', {
      assessmentId,
      userEmail: item.userEmail,
      assessmentType
    });

    // Store in DynamoDB
    await dynamodb.put({
      TableName: process.env.TABLE_NAME,
      Item: item,
      ConditionExpression: 'attribute_not_exists(assessmentId)',
    }).promise();

    console.log('Assessment stored successfully');

    res.status(201).json({
      message: 'Assessment submitted successfully',
      assessmentId,
      timestamp
    });

  } catch (error) {
    console.error('Error submitting assessment:', {
      error: error.message,
      code: error.code
    });

    // Handle specific errors
    if (error.code === 'ConditionalCheckFailedException') {
      return res.status(409).json({
        error: 'Assessment with this ID already exists',
        timestamp: new Date().toISOString()
      });
    }

    if (error.code === 'ValidationException') {
      return res.status(400).json({
        error: 'Data validation failed',
        timestamp: new Date().toISOString()
      });
    }

    if (error.code === 'ResourceNotFoundException') {
      return res.status(500).json({
        error: 'Database table not found',
        timestamp: new Date().toISOString()
      });
    }

    // Generic error
    next(error);
  }
});

// ==========================================
// GET /api/assessments/:id - Get Assessment
// ==========================================

router.get('/:assessmentId', async (req, res, next) => {
  try {
    const rawAssessmentId = req.params.assessmentId;

    // Validate and sanitize assessment ID
    if (!rawAssessmentId || typeof rawAssessmentId !== 'string') {
      return res.status(400).json({
        error: 'Assessment ID is required and must be a string',
        timestamp: new Date().toISOString()
      });
    }

    const assessmentId = sanitizeString(rawAssessmentId, 100);
    const assessmentIdRegex = /^assessment_[0-9]+_[a-zA-Z0-9]+$/;

    if (!assessmentIdRegex.test(assessmentId)) {
      return res.status(400).json({
        error: 'Invalid assessment ID format',
        timestamp: new Date().toISOString()
      });
    }

    console.log('Retrieving assessment:', assessmentId);

    // Get assessment from DynamoDB
    const result = await dynamodb.get({
      TableName: process.env.TABLE_NAME,
      Key: { assessmentId }
    }).promise();

    if (!result.Item) {
      console.log('Assessment not found:', assessmentId);
      return res.status(404).json({
        error: 'Assessment not found',
        timestamp: new Date().toISOString()
      });
    }

    console.log('Assessment retrieved successfully');

    // Remove sensitive metadata
    const assessment = { ...result.Item };
    delete assessment.metadata;
    delete assessment.ttl;

    // Return sanitized assessment
    const sanitizedAssessment = {
      assessmentId: assessment.assessmentId,
      timestamp: assessment.timestamp,
      assessmentType: assessment.assessmentType,
      userInfo: assessment.userInfo,
      responses: assessment.responses,
      domainScores: assessment.domainScores,
      overallScore: assessment.overallScore,
      overallPercentage: assessment.overallPercentage,
      createdAt: assessment.createdAt,
      ...(assessment.completionTime && { completionTime: assessment.completionTime }),
      ...(assessment.sectionsCompleted && { sectionsCompleted: assessment.sectionsCompleted }),
      ...(assessment.benchmarkPercentiles && { benchmarkPercentiles: assessment.benchmarkPercentiles }),
      ...(assessment.recommendationCount && { recommendationCount: assessment.recommendationCount })
    };

    res.json(sanitizedAssessment);

  } catch (error) {
    console.error('Error retrieving assessment:', {
      error: error.message,
      code: error.code
    });

    if (error.code === 'ResourceNotFoundException') {
      return res.status(500).json({
        error: 'Database table not found',
        timestamp: new Date().toISOString()
      });
    }

    if (error.code === 'ValidationException') {
      return res.status(400).json({
        error: 'Invalid request parameters',
        timestamp: new Date().toISOString()
      });
    }

    next(error);
  }
});

// ==========================================
// GET /api/assessments - List Assessments
// SECURITY FIX: Requires email parameter
// ==========================================

router.get('/', async (req, res, next) => {
  try {
    const userEmail = req.query.email;
    const limit = parseInt(req.query.limit) || 20;
    const lastKey = req.query.lastKey ? JSON.parse(decodeURIComponent(req.query.lastKey)) : null;

    // SECURITY FIX: Require email parameter - no unauthorized scanning
    if (!userEmail) {
      return res.status(400).json({
        error: 'Email parameter is required',
        message: 'For security, you must specify the user email to list their assessments',
        timestamp: new Date().toISOString()
      });
    }

    // Cap limit at 100
    const effectiveLimit = Math.min(limit, 100);

    console.log('Querying assessments for user:', userEmail);

    // Query by user email using GSI
    const params = {
      TableName: process.env.TABLE_NAME,
      IndexName: 'UserEmailIndex',
      KeyConditionExpression: 'userEmail = :email',
      ExpressionAttributeValues: {
        ':email': userEmail.toLowerCase()
      },
      Limit: effectiveLimit,
      ScanIndexForward: false, // Sort by timestamp descending
      ExclusiveStartKey: lastKey
    };

    const result = await dynamodb.query(params).promise();

    // Remove sensitive data from response
    const sanitizedItems = result.Items.map(item => {
      const sanitized = { ...item };
      delete sanitized.metadata;
      return sanitized;
    });

    const response = {
      assessments: sanitizedItems,
      count: result.Count,
      scannedCount: result.ScannedCount
    };

    // Add pagination info
    if (result.LastEvaluatedKey) {
      response.lastKey = encodeURIComponent(JSON.stringify(result.LastEvaluatedKey));
      response.hasMore = true;
    } else {
      response.hasMore = false;
    }

    console.log(`Retrieved ${result.Count} assessments for user`);

    res.json(response);

  } catch (error) {
    console.error('Error listing assessments:', {
      error: error.message,
      code: error.code
    });

    next(error);
  }
});

module.exports = router;
