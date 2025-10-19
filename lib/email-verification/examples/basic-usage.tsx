/**
 * Email Verification Examples
 *
 * Basic usage examples for the email verification module
 */

import React from 'react';
import {
  useEmailVerification,
  useEmailVerificationSimple,
  EmailVerificationButton,
  EmailVerificationStatus,
  EmailVerificationForm,
  EmailVerificationAlert,
  EmailVerificationProvider,
  EmailVerificationPage,
  EmailVerificationModal,
  EmailVerificationGuard,
} from '../index';
import { EmailVerificationStatus } from '@/components/EmailVerificationProvider';
import { logger } from '@/lib/logger';

// Example 1: Basic Hook Usage
export function BasicHookExample() {
  const { sendVerification, isLoading, error, isVerified } =
    useEmailVerification({
      onSuccess: (response) => {
        logger.info('Verification sent!', response);
      },
      onError: (error) => {
        logger.error('Error:', error as Error);
      },
    });

  const handleSendVerification = async () => {
    await sendVerification('user@example.com');
  };

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">Basic Hook Usage</h2>

      {isVerified ? (
        <p className="text-green-600">Email verified successfully!</p>
      ) : (
        <button
          onClick={handleSendVerification}
          disabled={isLoading}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
        >
          {isLoading ? 'Sending...' : 'Send Verification Email'}
        </button>
      )}

      {error && <p className="text-red-600 mt-2">{error}</p>}
    </div>
  );
}

// Example 2: Simple Hook Usage
export function SimpleHookExample() {
  const { checkStatus, isLoading, isVerified, isPending, error } =
    useEmailVerificationSimple('user@example.com');

  const handleCheckStatus = async () => {
    await checkStatus();
  };

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">Simple Hook Usage</h2>

      <div className="space-y-2">
        <p>
          Status:{' '}
          {isVerified ? 'Verified' : isPending ? 'Pending' : 'Not Verified'}
        </p>
        <p>Loading: {isLoading ? 'Yes' : 'No'}</p>
        {error && <p className="text-red-600">Error: {error}</p>}
      </div>

      <button
        onClick={handleCheckStatus}
        disabled={isLoading}
        className="mt-4 bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700 disabled:opacity-50"
      >
        {isLoading ? 'Checking...' : 'Check Status'}
      </button>
    </div>
  );
}

// Example 3: Button Component
export function ButtonComponentExample() {
  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">Button Component</h2>

      <EmailVerificationButton
        email="user@example.com"
        onSuccess={(response) => {
          logger.info('Verification sent!', response);
        }}
        onError={(error) => {
          logger.error('Error:', error as Error);
        }}
        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded"
        loadingClassName="opacity-50 cursor-not-allowed"
        disabledClassName="opacity-50 cursor-not-allowed"
        variant="primary"
        size="md"
      >
        Send Verification Email
      </EmailVerificationButton>
    </div>
  );
}

// Example 4: Status Component
export function StatusComponentExample() {
  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">Status Component</h2>

      <EmailVerificationStatus
        email="user@example.com"
        showResendButton={true}
        showDetails={true}
        className="border p-4 rounded"
      />
    </div>
  );
}

// Example 5: Form Component
export function FormComponentExample() {
  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">Form Component</h2>

      <EmailVerificationForm
        onSuccess={(response) => {
          logger.info('Verification sent!', response);
        }}
        onError={(error) => {
          logger.error('Error:', error as Error);
        }}
        showEmailInput={true}
        defaultEmail="user@example.com"
        className="max-w-md mx-auto"
      />
    </div>
  );
}

// Example 6: Alert Component
export function AlertComponentExample() {
  return (
    <div className="p-4 space-y-4">
      <h2 className="text-xl font-bold mb-4">Alert Components</h2>

      <EmailVerificationAlert
        email="user@example.com"
        variant="warning"
        showResendButton={true}
        onResend={() => logger.info('Resending...')}
        className="mb-4"
      />

      <EmailVerificationAlert
        email="user@example.com"
        variant="success"
        showResendButton={false}
        className="mb-4"
      />

      <EmailVerificationAlert
        email="user@example.com"
        variant="error"
        showResendButton={true}
        onResend={() => logger.info('Resending...')}
        className="mb-4"
      />
    </div>
  );
}

// Example 7: Provider Usage
export function ProviderExample() {
  return (
    <EmailVerificationProvider
      defaultEmail="user@example.com"
      autoCheckStatus={true}
      checkInterval={30000}
      onStatusChange={(status) => {
        logger.info('Status changed:', status);
      }}
      onVerificationSuccess={(response) => {
        logger.info('Verification success:', response);
      }}
      onVerificationError={(error) => {
        logger.error('Verification error:', error as Error);
      }}
    >
      <div className="p-4">
        <h2 className="text-xl font-bold mb-4">Provider Usage</h2>

        <EmailVerificationForm
          onSuccess={(response) => {
            logger.info('Verification sent!', response);
          }}
          onError={(error) => {
            logger.error('Error:', error as Error);
          }}
        />
      </div>
    </EmailVerificationProvider>
  );
}

// Example 8: Page Component
export function PageComponentExample() {
  return (
    <EmailVerificationPage
      email="user@example.com"
      onSuccess={(response) => {
        logger.info('Verification sent!', response);
      }}
      onError={(error) => {
        logger.error('Error:', error as Error);
      }}
    />
  );
}

// Example 9: Modal Component
export function ModalComponentExample() {
  const [isOpen, setIsOpen] = React.useState(false);

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">Modal Component</h2>

      <button
        onClick={() => setIsOpen(true)}
        className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
      >
        Open Verification Modal
      </button>

      <EmailVerificationModal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        email="user@example.com"
        onSuccess={(response) => {
          logger.info('Verification sent!', response);
          setIsOpen(false);
        }}
        onError={(error) => {
          logger.error('Error:', error as Error);
        }}
      />
    </div>
  );
}

// Example 10: Guard Component
export function GuardComponentExample() {
  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">Guard Component</h2>

      <EmailVerificationGuard
        email="user@example.com"
        onVerified={() => {
          logger.info('User is verified!');
        }}
        onPending={() => {
          logger.info('Verification pending...');
        }}
        onError={() => {
          logger.info('Verification error...');
        }}
        fallback={
          <div className="p-4 bg-yellow-100 border border-yellow-300 rounded">
            <p>Please verify your email address to continue.</p>
          </div>
        }
      >
        <div className="p-4 bg-green-100 border border-green-300 rounded">
          <p>Welcome! Your email is verified.</p>
        </div>
      </EmailVerificationGuard>
    </div>
  );
}

// Example 11: Custom Styling
export function CustomStylingExample() {
  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">Custom Styling</h2>

      <EmailVerificationButton
        email="user@example.com"
        className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white px-6 py-3 rounded-lg shadow-lg transform hover:scale-105 transition-all duration-200"
        loadingClassName="opacity-50 cursor-not-allowed transform-none"
        disabledClassName="opacity-50 cursor-not-allowed transform-none"
        variant="primary"
        size="lg"
      >
        Send Verification Email
      </EmailVerificationButton>
    </div>
  );
}

// Example 12: Error Handling
export function ErrorHandlingExample() {
  const { sendVerification, isLoading, error, isVerified } =
    useEmailVerification({
      onSuccess: (response) => {
        logger.info('Verification sent!', response);
      },
      onError: (error) => {
        logger.error('Error:', error as Error);

        // Handle specific errors
        if (error.includes('rate limit')) {
          alert('Too many attempts. Please wait before trying again.');
        } else if (error.includes('invalid email')) {
          alert('Please enter a valid email address.');
        } else {
          alert('An error occurred. Please try again.');
        }
      },
    });

  const handleSendVerification = async () => {
    try {
      await sendVerification('user@example.com');
    } catch (error) {
      logger.error('Unexpected error:', error as Error);
    }
  };

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">Error Handling</h2>

      {isVerified ? (
        <p className="text-green-600">Email verified successfully!</p>
      ) : (
        <button
          onClick={handleSendVerification}
          disabled={isLoading}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
        >
          {isLoading ? 'Sending...' : 'Send Verification Email'}
        </button>
      )}

      {error && (
        <div className="mt-4 p-3 bg-red-100 border border-red-300 rounded text-red-700">
          <p className="font-medium">Error:</p>
          <p>{error}</p>
        </div>
      )}
    </div>
  );
}

// Example 13: Multiple Email Verification
export function MultipleEmailExample() {
  const [emails, setEmails] = React.useState([
    'user1@example.com',
    'user2@example.com',
  ]);
  const [selectedEmail, setSelectedEmail] = React.useState('');

  const { sendVerification, isLoading, error, isVerified } =
    useEmailVerification({
      onSuccess: (response) => {
        logger.info('Verification sent!', response);
      },
      onError: (error) => {
        logger.error('Error:', error as Error);
      },
    });

  const handleSendVerification = async (email: string) => {
    await sendVerification(email);
  };

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">Multiple Email Verification</h2>

      <div className="space-y-4">
        {emails.map((email) => (
          <div
            key={email}
            className="flex items-center space-x-4 p-3 border rounded"
          >
            <span className="flex-1">{email}</span>
            <button
              onClick={() => handleSendVerification(email)}
              disabled={isLoading}
              className="bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700 disabled:opacity-50"
            >
              {isLoading ? 'Sending...' : 'Verify'}
            </button>
          </div>
        ))}
      </div>

      {error && <p className="text-red-600 mt-4">{error}</p>}
    </div>
  );
}

// Example 14: Integration with User Management
export function UserManagementExample() {
  const [user, setUser] = React.useState({
    id: '1',
    email: 'user@example.com',
    isVerified: false,
  });

  const { sendVerification, isLoading, error, isVerified } =
    useEmailVerification({
      onSuccess: (response) => {
        logger.info('Verification sent!', response);
        // Update user state
        setUser((prev) => ({ ...prev, isVerified: true }));
      },
      onError: (error) => {
        logger.error('Error:', error as Error);
      },
    });

  const handleSendVerification = async () => {
    await sendVerification(user.email, user.id);
  };

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">User Management Integration</h2>

      <div className="space-y-4">
        <div className="p-4 border rounded">
          <h3 className="font-medium">User Information</h3>
          <p>Email: {user.email}</p>
          <p>Status: {user.isVerified ? 'Verified' : 'Not Verified'}</p>
        </div>

        {!user.isVerified && (
          <button
            onClick={handleSendVerification}
            disabled={isLoading}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
          >
            {isLoading ? 'Sending...' : 'Send Verification Email'}
          </button>
        )}

        {error && <p className="text-red-600">{error}</p>}
      </div>
    </div>
  );
}

// Example 15: Complete App Integration
export function CompleteAppExample() {
  return (
    <EmailVerificationProvider
      defaultEmail="user@example.com"
      autoCheckStatus={true}
      checkInterval={30000}
      onStatusChange={(status) => {
        logger.info('Status changed:', status);
      }}
    >
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-4xl mx-auto py-8 px-4">
          <h1 className="text-3xl font-bold text-center mb-8">
            Email Verification Demo
          </h1>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-white p-6 rounded-lg shadow">
              <h2 className="text-xl font-bold mb-4">Verification Form</h2>
              <EmailVerificationForm
                onSuccess={(response) => {
                  logger.info('Verification sent!', response);
                }}
                onError={(error) => {
                  logger.error('Error:', error as Error);
                }}
              />
            </div>

            <div className="bg-white p-6 rounded-lg shadow">
              <h2 className="text-xl font-bold mb-4">Verification Status</h2>
              <EmailVerificationStatus
                email="user@example.com"
                showResendButton={true}
                showDetails={true}
              />
            </div>
          </div>
        </div>
      </div>
    </EmailVerificationProvider>
  );
}
