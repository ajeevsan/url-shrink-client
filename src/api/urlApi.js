import axios from 'axios'

class URLApiService {
    constructor(baseURL = 'http://localhost:3000/') {
        this.api = axios.create({
            baseURL,
            timeout: 100000,
            headers: {
                "Content-Type": "application/json"
            }
        })

        this.api.interceptors.response.use(
            (response) => response,
            (error) => {
                // Global error handling
                if (error.response) {
                    // Server responded with error status
                    console.error('API Error:', error.response.data);
                } else if (error.request) {
                    // Request was made but no response received
                    console.error('Network Error:', error.message);
                } else {
                    // Something else happened
                    console.error('Error:', error.message);
                }
                return Promise.reject(error);
            }
        );
    }

    async shortenURL(originalUrl) {
        try {
            const payload = {
                url: originalUrl
            }

            const response = await this.api.post('/shorten', payload)
            return {
                success: true,
                data: response.data,
                message: 'URL shortened successfully',
            }
        } catch (error) {
            console.log('Error from the client.', error)
            return this.hadleError(error, 'Failed to shorten URL')
        }
    }

    async getOriginalUrl(uid) {
        try {
            const response = await this.api.get(`/${uid}`)
            return {
                success: true,
                data: response.data,
                message: 'URL retrived successfully'
            }
        } catch (error) {
            return this.handleError(error, 'Failed to retrive URL')
        }
    }

    handleError(error, defaultMessage = 'An error occurred') {
        let errorMessage = defaultMessage;
        let errorCode = 'UNKNOWN_ERROR';
        let statusCode = 500;

        if (error.response) {
            // Server responded with error status
            statusCode = error.response.status;
            errorMessage = error.response.data?.message || error.response.data?.error || defaultMessage;
            errorCode = error.response.data?.code || `HTTP_${statusCode}`;
        } else if (error.request) {
            // Network error
            errorMessage = 'Network error. Please check your connection.';
            errorCode = 'NETWORK_ERROR';
            statusCode = 0;
        } else if (error.code === 'ECONNABORTED') {
            // Timeout error
            errorMessage = 'Request timeout. Please try again.';
            errorCode = 'TIMEOUT_ERROR';
        }

        return {
            success: false,
            error: {
                message: errorMessage,
                code: errorCode,
                statusCode,
                details: error.response?.data || null,
            },
            data: null,
        };
    }
}


const urlApiService = new URLApiService();

export default urlApiService;