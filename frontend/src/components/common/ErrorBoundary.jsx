import React from 'react';

class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }

    componentDidCatch(error, errorInfo) {
        // You can log the error to an error reporting service here
        console.error('ErrorBoundary caught an error:', error, errorInfo);
    }

    render() {
        if (this.state.hasError) {
            return (
                <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 px-4">
                    <div className="text-center">
                        <h1 className="text-4xl font-bold text-red-600 mb-4">Oops!</h1>
                        <h2 className="text-xl text-gray-800 dark:text-white mb-4">Something went wrong.</h2>
                        <p className="text-gray-600 dark:text-gray-400 mb-8 max-w-md mx-auto">
                            We apologize for the inconvenience. Please try refreshing the page or contact support if the issue persists.
                        </p>
                        <button
                            onClick={() => window.location.reload()}
                            className="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700 transition-colors"
                        >
                            Refresh Page
                        </button>
                    </div>
                    {/* Debug Error Info */}
                    <div className="mt-8 p-4 bg-red-100 text-red-800 rounded max-w-4xl mx-auto overflow-auto text-left">
                        <p className="font-bold">Error: {this.state.error?.toString()}</p>
                        <pre className="text-xs mt-2">{this.state.errorInfo?.componentStack}</pre>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
