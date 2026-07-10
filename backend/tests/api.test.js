const request = require('supertest');
const app = require('../server');
const db = require('./setup');
const User = require('../models/User');
const UserData = require('../models/UserData');

beforeAll(async () => await db.connect());
afterEach(async () => await db.clearDatabase());
afterAll(async () => await db.closeDatabase());

describe('API Routes', () => {
  let token;
  let userId;

  beforeEach(async () => {
    const res = await request(app).post('/auth/register').send({
      name: 'API Test User',
      email: 'api@example.com',
      password: 'Password123!',
    });
    token = res.body.token;
    userId = res.body.user.id;
  });

  describe('GET /api/profile', () => {
    it('should return profile for authenticated user', async () => {
      const res = await request(app)
        .get('/api/profile')
        .set('Authorization', `Bearer ${token}`);
      expect(res.statusCode).toEqual(200);
      expect(res.body).toHaveProperty('message', 'Protected profile route');
    });

    it('should reject unauthenticated request', async () => {
      const res = await request(app).get('/api/profile');
      expect(res.statusCode).toEqual(401);
    });
  });

  describe('GET /api/images', () => {
    it('should return empty list initially', async () => {
      const res = await request(app)
        .get('/api/images')
        .set('Authorization', `Bearer ${token}`);
      expect(res.statusCode).toEqual(200);
      expect(res.body).toHaveProperty('images');
      expect(res.body.images).toHaveLength(0);
    });
  });
});
