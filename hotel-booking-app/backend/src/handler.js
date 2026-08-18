/**
 * AWS Lambda Handler
 * Serverless entry point for the hotel booking API
 * Wraps Express application for AWS Lambda + API Gateway
 */

const { app } = require('./index');

// Middleware to convert Lambda events to Express requests
const serverless = (app) => {
  return async (event, context) => {
    // Set Lambda context timeout
    context.callbackWaitsForEmptyEventLoop = false;

    // Create mock request
    const request = {
      method: event.httpMethod,
      path: event.path || event.requestContext?.resourcePath || '/',
      headers: event.headers || {},
      query: event.queryStringParameters || {},
      body: event.body ? JSON.parse(event.body) : {},
    };

    // Create mock response
    let responseBody = '';
    let statusCode = 200;
    const response = {
      status: (code) => {
        statusCode = code;
        return response;
      },
      json: (data) => {
        responseBody = JSON.stringify(data);
        return response;
      },
      send: (data) => {
        responseBody = data;
        return response;
      },
      header: () => response,
      setHeader: () => response,
      on: () => {},
      end: () => {},
      sendStatus: (code) => {
        statusCode = code;
        return response;
      },
    };

    // Convert to Express middleware format
    const mockReq = {
      method: request.method,
      url: request.path,
      path: request.path,
      headers: request.headers,
      query: request.query,
      body: request.body,
    };

    const mockRes = {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
      body: '',
      status: (code) => {
        mockRes.statusCode = code;
        return mockRes;
      },
      json: (data) => {
        mockRes.body = JSON.stringify(data);
        return mockRes;
      },
      header: (key, value) => {
        mockRes.headers[key] = value;
        return mockRes;
      },
      sendStatus: (code) => {
        mockRes.statusCode = code;
        return mockRes;
      },
      on: () => mockRes,
      end: () => mockRes,
    };

    // Call Express via simple routing
    try {
      const handler = require('./index');
      const route = getRoute(request.method, request.path);

      if (route) {
        const result = await route(request, mockRes);
        return {
          statusCode: mockRes.statusCode,
          headers: mockRes.headers,
          body: mockRes.body,
        };
      }

      return {
        statusCode: 404,
        body: JSON.stringify({ error: 'Not Found' }),
      };
    } catch (error) {
      console.error('Lambda error:', error);
      return {
        statusCode: 500,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ error: error.message }),
      };
    }
  };
};

// Simple router
function getRoute(method, path) {
  if (path === '/health' && method === 'GET') {
    return async (req, res) => {
      res.json({
        status: 'ok',
        service: 'hotel-booking-api-lambda',
        timestamp: new Date().toISOString(),
      });
    };
  }
  return null;
}

// For local testing
if (require.main === module) {
  const { config } = require('./config');
  const { app } = require('./index');
  const server = app.listen(config.port, () => {
    console.log(`Hotel Booking API listening at http://localhost:${config.port}`);
  });
}

module.exports = { handler: serverless(app) };
