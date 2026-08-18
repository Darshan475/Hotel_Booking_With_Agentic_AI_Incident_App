/**
 * DynamoDB Service
 * Handles all DynamoDB operations for hotels, rooms, and bookings
 */

const { config } = require('../config');
const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const { DynamoDBDocumentClient, get, put, query, scan } = require('@aws-sdk/lib-dynamodb');
const { v4: uuidv4 } = require('uuid');

class DynamoDBService {
  constructor() {
    const clientConfig = {
      region: config.awsRegion,
    };

    if (config.useLocalDynamo) {
      clientConfig.endpoint = config.localDynamoEndpoint;
      clientConfig.credentials = {
        accessKeyId: 'local',
        secretAccessKey: 'local',
      };
    }

    const client = new DynamoDBClient(clientConfig);
    this.docClient = DynamoDBDocumentClient.from(client);
    this.tablePrefix = config.dynamoTablePrefix;
  }

  getTableName(type) {
    return `${this.tablePrefix}_${type}`;
  }

  async createBooking(booking) {
    const table = this.getTableName('bookings');
    const bookingId = booking.booking_id || `BK-${uuidv4().substring(0, 12)}`;

    const item = {
      booking_id: bookingId,
      user_id: booking.user_id,
      hotel_id: booking.hotel_id,
      room_id: booking.room_id,
      check_in: booking.check_in,
      check_out: booking.check_out,
      status: booking.status || 'confirmed',
      total_price: booking.total_price || 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    await put(this.docClient, {
      TableName: table,
      Item: item,
    });

    return item;
  }

  async getBooking(bookingId) {
    const table = this.getTableName('bookings');
    const result = await get(this.docClient, {
      TableName: table,
      Key: { booking_id: bookingId },
    });
    return result.Item;
  }

  async listBookings(userId) {
    const table = this.getTableName('bookings');
    const result = await query(this.docClient, {
      TableName: table,
      IndexName: 'user_id-created_at-index',
      KeyConditionExpression: 'user_id = :userId',
      ExpressionAttributeValues: {
        ':userId': userId,
      },
    });
    return result.Items || [];
  }

  async saveIncident(incident) {
    const table = this.getTableName('incidents');
    const incidentId = incident.incident_id || `INC-${uuidv4().substring(0, 12)}`;

    const item = {
      incident_id: incidentId,
      timestamp: new Date().toISOString(),
      ...incident,
    };

    await put(this.docClient, {
      TableName: table,
      Item: item,
    });

    return item;
  }
}

const dynamoService = new DynamoDBService();

module.exports = { DynamoDBService, dynamoService };
