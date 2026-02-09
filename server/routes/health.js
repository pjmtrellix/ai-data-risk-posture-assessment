/**
 * Health Check Route
 */

const express = require('express');
const router = express.Router();
const AWS = require('aws-sdk');
const dynamodb = new AWS.DynamoDB.DocumentClient();

router.get('/', async (req, res) => {
  const health = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: process.env.VERSION || '1.0.0',
    environment: process.env.NODE_ENV || 'unknown',
    service: 'cti-assessment-api'
  };

  // Check DynamoDB connectivity
  try {
    const dynamodbClient = new AWS.DynamoDB();
    await dynamodbClient.describeTable({
      TableName: process.env.TABLE_NAME
    }).promise();
    health.dynamodb = 'connected';
  } catch (error) {
    health.status = 'degraded';
    health.dynamodb = 'disconnected';
    health.error = error.message;
  }

  const statusCode = health.status === 'healthy' ? 200 : 503;
  res.status(statusCode).json(health);
});

module.exports = router;
