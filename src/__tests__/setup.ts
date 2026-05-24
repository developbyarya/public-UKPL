// Jest setup file
import { config } from 'dotenv'

// Load environment variables from .env file
config()

// Set test environment variables if not already set
Object.assign(process.env, {
    NODE_ENV: process.env.NODE_ENV || 'test',
    MIDTRANS_SERVER_KEY: process.env.MIDTRANS_SERVER_KEY || 'test-server-key',
    MIDTRANS_CLIENT_KEY: process.env.MIDTRANS_CLIENT_KEY || 'test-client-key',
    MIDTRANS_IS_PRODUCTION: process.env.MIDTRANS_IS_PRODUCTION || 'false'
})

// Global test timeout
jest.setTimeout(10000) 