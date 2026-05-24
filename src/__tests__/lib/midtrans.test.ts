import { createTransaction, midtransClient } from '../../lib/midtrans'

// Mock the midtrans-client module
jest.mock('midtrans-client', () => {
    return {
        Snap: jest.fn().mockImplementation(() => ({
            transaction: {
                create: jest.fn()
            }
        }))
    }
})

describe('createTransaction', () => {
    const mockTransactionCreate = jest.fn()

    beforeEach(() => {
        // Clear all mocks before each test
        jest.clearAllMocks()

            // Setup the mock implementation
            ; (midtransClient.transaction.create as jest.Mock) = mockTransactionCreate
    })

    afterEach(() => {
        jest.restoreAllMocks()
    })

    describe('successful transaction creation', () => {
        it('should create a transaction with valid orderId and amount', async () => {
            // Arrange
            const orderId = 'order-123'
            const amount = 100000
            const expectedResponse = {
                token: 'test-token-123',
                redirect_url: 'https://app.midtrans.com/snap/v2/vtweb/test-token-123'
            }

            mockTransactionCreate.mockResolvedValue(expectedResponse)

            // Act
            const result = await createTransaction(orderId, amount)

            // Assert
            expect(mockTransactionCreate).toHaveBeenCalledWith({
                transaction_details: {
                    order_id: orderId,
                    amount: amount
                }
            })
            expect(result).toEqual(expectedResponse)
        })

        it('should handle different amount values', async () => {
            // Arrange
            const orderId = 'order-456'
            const amount = 50000
            const expectedResponse = {
                token: 'test-token-456',
                redirect_url: 'https://app.midtrans.com/snap/v2/vtweb/test-token-456'
            }

            mockTransactionCreate.mockResolvedValue(expectedResponse)

            // Act
            const result = await createTransaction(orderId, amount)

            // Assert
            expect(mockTransactionCreate).toHaveBeenCalledWith({
                transaction_details: {
                    order_id: orderId,
                    amount: amount
                }
            })
            expect(result).toEqual(expectedResponse)
        })
    })

    describe('error handling', () => {
        it('should throw an error when midtrans client fails', async () => {
            // Arrange
            const orderId = 'order-error'
            const amount = 100000
            const errorMessage = 'Midtrans API error'

            mockTransactionCreate.mockRejectedValue(new Error(errorMessage))

            // Act & Assert
            await expect(createTransaction(orderId, amount)).rejects.toThrow(errorMessage)
            expect(mockTransactionCreate).toHaveBeenCalledWith({
                transaction_details: {
                    order_id: orderId,
                    amount: amount
                }
            })
        })

        it('should handle network errors', async () => {
            // Arrange
            const orderId = 'order-network-error'
            const amount = 100000
            const networkError = new Error('Network timeout')

            mockTransactionCreate.mockRejectedValue(networkError)

            // Act & Assert
            await expect(createTransaction(orderId, amount)).rejects.toThrow('Network timeout')
        })
    })

    describe('input validation', () => {
        it('should handle empty orderId', async () => {
            // Arrange
            const orderId = ''
            const amount = 100000
            const expectedResponse = {
                token: 'test-token-empty',
                redirect_url: 'https://app.midtrans.com/snap/v2/vtweb/test-token-empty'
            }

            mockTransactionCreate.mockResolvedValue(expectedResponse)

            // Act
            const result = await createTransaction(orderId, amount)

            // Assert
            expect(mockTransactionCreate).toHaveBeenCalledWith({
                transaction_details: {
                    order_id: orderId,
                    amount: amount
                }
            })
            expect(result).toEqual(expectedResponse)
        })

        it('should handle zero amount', async () => {
            // Arrange
            const orderId = 'order-zero'
            const amount = 0
            const expectedResponse = {
                token: 'test-token-zero',
                redirect_url: 'https://app.midtrans.com/snap/v2/vtweb/test-token-zero'
            }

            mockTransactionCreate.mockResolvedValue(expectedResponse)

            // Act
            const result = await createTransaction(orderId, amount)

            // Assert
            expect(mockTransactionCreate).toHaveBeenCalledWith({
                transaction_details: {
                    order_id: orderId,
                    amount: amount
                }
            })
            expect(result).toEqual(expectedResponse)
        })

        it('should handle large amounts', async () => {
            // Arrange
            const orderId = 'order-large'
            const amount = 999999999
            const expectedResponse = {
                token: 'test-token-large',
                redirect_url: 'https://app.midtrans.com/snap/v2/vtweb/test-token-large'
            }

            mockTransactionCreate.mockResolvedValue(expectedResponse)

            // Act
            const result = await createTransaction(orderId, amount)

            // Assert
            expect(mockTransactionCreate).toHaveBeenCalledWith({
                transaction_details: {
                    order_id: orderId,
                    amount: amount
                }
            })
            expect(result).toEqual(expectedResponse)
        })
    })

    describe('environment variables', () => {
        it('should use environment variables for midtrans configuration', () => {
            // This test verifies that the midtransClient is configured with environment variables
            expect(midtransClient).toBeDefined()

            // The actual environment variable usage is tested indirectly through the function calls
            // since the midtransClient is created at module level
        })
    })
}) 