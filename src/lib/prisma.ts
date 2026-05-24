import { PrismaClient } from '@prisma/client'

let prisma: PrismaClient

// Function to create a new Prisma client instance
function createPrismaClient() {
  // Add connection pool parameters to the database URL in development
  let databaseUrl = process.env.DATABASE_URL;

  if (process.env.NODE_ENV === 'development' && databaseUrl) {
    // Use a single connection in development to avoid prepared statement conflicts
    const separator = databaseUrl.includes('?') ? '&' : '?';
    databaseUrl += `${separator}connection_limit=1&pool_timeout=0&connect_timeout=30&statement_timeout=30000`;
  }

  return new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
    datasources: {
      db: {
        url: databaseUrl,
      },
    },
  })
}

// Initialize the Prisma client
if (process.env.NODE_ENV === 'production') {
  prisma = createPrismaClient()
} else {
  // In development, use a global variable to prevent multiple instances
  const globalForPrisma = globalThis as unknown as {
    prisma: PrismaClient | undefined
  }

  if (!globalForPrisma.prisma) {
    globalForPrisma.prisma = createPrismaClient()
  }

  prisma = globalForPrisma.prisma
}

// Function to reset the Prisma client (useful for handling prepared statement errors)
export async function resetPrismaClient() {
  try {
    await prisma.$disconnect()
  } catch (error) {
    // Ignore disconnect errors
  }

  if (process.env.NODE_ENV === 'production') {
    prisma = createPrismaClient()
  } else {
    const globalForPrisma = globalThis as unknown as {
      prisma: PrismaClient | undefined
    }
    globalForPrisma.prisma = createPrismaClient()
    prisma = globalForPrisma.prisma
  }
}

export { prisma }

// Handle graceful shutdown
process.on('beforeExit', async () => {
  try {
    await prisma.$disconnect()
  } catch (error) {
    // Ignore disconnect errors
  }
})

// Handle SIGINT (Ctrl+C)
process.on('SIGINT', async () => {
  try {
    await prisma.$disconnect()
  } catch (error) {
    // Ignore disconnect errors
  }
  process.exit(0)
})

// Handle SIGTERM
process.on('SIGTERM', async () => {
  try {
    await prisma.$disconnect()
  } catch (error) {
    // Ignore disconnect errors
  }
  process.exit(0)
})

// Utility function to execute database operations with retry logic
export async function executeWithRetry<T>(
  operation: () => Promise<T>,
  maxRetries: number = 3
): Promise<T> {
  let lastError: any;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await operation();
    } catch (error: any) {
      lastError = error;

      // Check if it's a connection-related error that we should retry
      const isConnectionError =
        error.code === 'P2024' || // Connection pool timeout
        error.message?.includes('prepared statement') ||
        error.message?.includes('42P05') ||
        error.message?.includes('connection pool') ||
        error.message?.includes('ECONNRESET') ||
        error.message?.includes('ENOTFOUND');

      if (isConnectionError && attempt < maxRetries) {
        console.log(`Database connection error (attempt ${attempt}/${maxRetries}), retrying...`);

        // Wait before retrying (exponential backoff)
        const delay = Math.min(100 * Math.pow(2, attempt - 1), 1000);
        await new Promise(resolve => setTimeout(resolve, delay));

        // For prepared statement errors, reset the client
        if (error.message?.includes('prepared statement') || error.message?.includes('42P05')) {
          try {
            await resetPrismaClient();
          } catch (resetError) {
            console.error('Failed to reset Prisma client:', resetError);
          }
        }

        continue;
      }

      // If it's not a connection error or we've exhausted retries, throw immediately
      throw error;
    }
  }

  throw lastError;
}

// Simple database operation wrapper for basic operations
export async function dbOperation<T>(operation: () => Promise<T>): Promise<T> {
  try {
    return await operation();
  } catch (error: any) {
    // If it's a prepared statement error, reset the client and retry once
    if (error.message?.includes('prepared statement') || error.message?.includes('42P05')) {
      console.log('Prepared statement error detected, resetting client and retrying...');
      try {
        await resetPrismaClient();
        return await operation();
      } catch (retryError) {
        console.error('Retry failed:', retryError);
        throw retryError;
      }
    }
    throw error;
  }
}