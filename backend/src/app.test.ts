import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from './app';

describe('API Documentation', () => {
  const app = createApp();

  it('should serve Swagger UI at /api/docs', async () => {
    const response = await request(app).get('/api/docs/');
    
    expect(response.status).toBe(200);
    expect(response.text).toContain('swagger-ui');
  });

  it('should serve OpenAPI spec JSON at /api/docs.json', async () => {
    const response = await request(app).get('/api/docs.json');
    
    expect(response.status).toBe(200);
    expect(response.headers['content-type']).toContain('application/json');
    expect(response.body).toHaveProperty('openapi');
    expect(response.body).toHaveProperty('info');
    expect(response.body).toHaveProperty('paths');
    expect(response.body.info.title).toBe('CardanoPay API');
  });

  it('should include authentication endpoints in spec', async () => {
    const response = await request(app).get('/api/docs.json');
    
    expect(response.body.paths).toHaveProperty('/api/auth/challenge');
    expect(response.body.paths).toHaveProperty('/api/auth/verify');
    expect(response.body.paths).toHaveProperty('/api/auth/refresh');
    expect(response.body.paths).toHaveProperty('/api/auth/logout');
    expect(response.body.paths).toHaveProperty('/api/auth/me');
  });

  it('should include payment endpoints in spec', async () => {
    const response = await request(app).get('/api/docs.json');
    
    expect(response.body.paths).toHaveProperty('/api/payments/send');
    expect(response.body.paths).toHaveProperty('/api/payments/estimate');
    expect(response.body.paths).toHaveProperty('/api/payments/history');
  });

  it('should include security schemes in spec', async () => {
    const response = await request(app).get('/api/docs.json');
    
    expect(response.body.components).toHaveProperty('securitySchemes');
    expect(response.body.components.securitySchemes).toHaveProperty('bearerAuth');
    expect(response.body.components.securitySchemes.bearerAuth.type).toBe('http');
    expect(response.body.components.securitySchemes.bearerAuth.scheme).toBe('bearer');
  });

  it('should include common schemas in spec', async () => {
    const response = await request(app).get('/api/docs.json');
    
    expect(response.body.components).toHaveProperty('schemas');
    expect(response.body.components.schemas).toHaveProperty('Error');
    expect(response.body.components.schemas).toHaveProperty('Address');
    expect(response.body.components.schemas).toHaveProperty('TxHash');
    expect(response.body.components.schemas).toHaveProperty('Asset');
  });

  it('should include API tags in spec', async () => {
    const response = await request(app).get('/api/docs.json');
    
    expect(response.body.tags).toBeDefined();
    expect(response.body.tags.length).toBeGreaterThan(0);
    
    const tagNames = response.body.tags.map((tag: any) => tag.name);
    expect(tagNames).toContain('Authentication');
    expect(tagNames).toContain('Payments');
    expect(tagNames).toContain('Escrow');
    expect(tagNames).toContain('Payroll');
    expect(tagNames).toContain('Treasury');
    expect(tagNames).toContain('Webhooks');
    expect(tagNames).toContain('Audit');
  });
});
