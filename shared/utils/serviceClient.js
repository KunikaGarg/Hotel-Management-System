/**
 * Shared Service Client for Inter-Service Communication
 * Handles HTTP requests between microservices
 */

const axios = require('axios');

class ServiceClient {
  constructor(baseURL, serviceName = 'Unknown Service') {
    this.client = axios.create({
      baseURL,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json'
      }
    });
    this.serviceName = serviceName;

    // Request interceptor
    this.client.interceptors.request.use(
      (config) => {
        console.log(`[${this.serviceName}] Request: ${config.method.toUpperCase()} ${config.url}`);
        return config;
      },
      (error) => {
        console.error(`[${this.serviceName}] Request Error:`, error.message);
        return Promise.reject(error);
      }
    );

    // Response interceptor
    this.client.interceptors.response.use(
      (response) => {
        console.log(`[${this.serviceName}] Response: ${response.status} ${response.config.url}`);
        return response;
      },
      (error) => {
        if (error.response) {
          console.error(`[${this.serviceName}] Response Error: ${error.response.status} ${error.response.config.url}`);
        } else if (error.request) {
          console.error(`[${this.serviceName}] No Response:`, error.message);
        } else {
          console.error(`[${this.serviceName}] Error:`, error.message);
        }
        return Promise.reject(error);
      }
    );
  }

  async get(url, config = {}) {
    return this.client.get(url, config);
  }

  async post(url, data, config = {}) {
    return this.client.post(url, data, config);
  }

  async put(url, data, config = {}) {
    return this.client.put(url, data, config);
  }

  async delete(url, config = {}) {
    return this.client.delete(url, config);
  }

  async patch(url, data, config = {}) {
    return this.client.patch(url, data, config);
  }

  setAuthToken(token) {
    this.client.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  }

  removeAuthToken() {
    delete this.client.defaults.headers.common['Authorization'];
  }
}

module.exports = ServiceClient;

// Made with Bob
