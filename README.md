# QuickBooks Integration Dashboard

A comprehensive dashboard application for QuickBooks Online API integration, combining authentication setup, operations execution, and usage monitoring into a seamless experience.

**⚠️ Security Notice**: This is a development/demonstration application. For production use, you must implement a secure backend service to handle OAuth credentials and token storage. See [SECURITY.md](SECURITY.md) for detailed security guidelines.

## Features

- **Authentication Manager**: OAuth 2.0 setup and token management
- **Operations Center**: Execute CRUD operations, queries, and reports
- **Dashboard View**: Monitor API usage, recent operations, and results
- **Integrated Workflow**: Seamless transitions between setup and execution
- **Mock API Responses**: Simulated QuickBooks API responses for development and testing

## Prerequisites

- Node.js 16.x or higher
- npm 8.x or higher
- A QuickBooks Online developer account ([Sign up here](https://developer.intuit.com/))

## Getting Started

### 1. Clone and Install

```bash
git clone https://github.com/nexusct/quickbooks-integration-dashboard.git
cd quickbooks-integration-dashboard
npm install
```

### 2. Register Your App with Intuit

1. Visit the [Intuit Developer Portal](https://developer.intuit.com/)
2. Create a new app or select an existing app
3. Navigate to "Keys & OAuth" section
4. Note your **Client ID** (safe to use in frontend)
5. Note your **Client Secret** (⚠️ must be kept secure - see security notes below)
6. Add `http://localhost:3000/callback` to your Redirect URIs for development

### 3. Configure Environment (Development)

For development purposes, you can use the in-app authentication setup page. However, for any production deployment, you **must** implement proper environment variable management:

Create a `.env.local` file (git-ignored):

```bash
REACT_APP_QB_CLIENT_ID=your_client_id_here
REACT_APP_QB_REDIRECT_URI=http://localhost:3000/callback
REACT_APP_QB_ENVIRONMENT=sandbox
```

**Note**: Never include your Client Secret in frontend environment variables. See [SECURITY.md](SECURITY.md) for production-ready authentication patterns.

### 4. Start Development Server

```bash
npm start
```

The application will open at `http://localhost:3000`

### 5. Configure OAuth in the App

1. Navigate to the "Authentication Setup" tab
2. Enter your Client ID from the Intuit Developer Portal
3. Enter your redirect URI (must match what you configured in the Developer Portal)
4. Click "Start OAuth Flow" to begin authorization
5. After authorization, enter the tokens you receive
6. Save your authentication information

## Available Scripts

### `npm start`

Runs the app in development mode at [http://localhost:3000](http://localhost:3000). The page will reload when you make changes.

### `npm test`

Launches the test runner in interactive watch mode.

### `npm run build`

Builds the app for production to the `build` folder. The build is optimized and files are hashed.

### `npm run eject`

**Note: this is a one-way operation!** Ejects from Create React App configuration.

## Project Structure

```
quickbooks-integration-dashboard/
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Header.jsx
│   │   │   └── Sidebar.jsx
│   │   └── pages/
│   │       ├── Dashboard.jsx
│   │       ├── AuthenticationSetup.jsx
│   │       ├── OperationsCenter.jsx
│   │       └── ApiHelp.jsx
│   ├── contexts/
│   │   └── QuickBooksContext.jsx
│   ├── App.jsx
│   ├── index.jsx
│   └── index.css
├── package.json
├── README.md
└── SECURITY.md
```

## Key Technologies

- **React 18**: Modern React with hooks and context API
- **React Router 6**: Client-side routing
- **Tailwind CSS**: Utility-first CSS framework
- **Context API**: Centralized state management for QuickBooks operations

## Security Considerations

### 🔒 Important Security Notes

This application currently stores OAuth credentials in browser `localStorage` for development convenience. This approach is **NOT secure for production**.

**Before deploying to production, you must:**

1. Implement a secure backend service
2. Store Client Secret only on the backend (never in frontend code)
3. Use HTTP-only secure cookies for session management
4. Implement proper token storage on the server side
5. Enable HTTPS/TLS
6. Configure CORS properly
7. Add rate limiting and request validation

**Please read [SECURITY.md](SECURITY.md) for comprehensive security guidelines and production migration steps.**

### Quick Security Wins

- ✅ Never commit `.env` or `.env.local` files
- ✅ Keep dependencies updated: run `npm audit` regularly
- ✅ Use HTTPS in production (required by QuickBooks OAuth)
- ✅ Validate OAuth state parameter to prevent CSRF
- ✅ Rotate tokens regularly
- ❌ Never expose Client Secret in frontend code
- ❌ Never store sensitive tokens in localStorage in production

## API Reference

This dashboard provides a UI for interacting with the QuickBooks Online API. Key operations include:

- **Create**: Create new entities (customers, invoices, etc.)
- **Read**: Retrieve entity details by ID
- **Update**: Modify existing entities
- **Delete**: Soft delete entities
- **Query**: Execute SQL-like queries
- **Reports**: Generate financial reports

For detailed API documentation, visit the [QuickBooks API Documentation](https://developer.intuit.com/app/developer/qbo/docs/api/accounting/all-entities/account).

## Development vs Production

### Development Mode (Current)

- OAuth credentials entered through UI
- Tokens stored in browser localStorage
- Mock API responses for testing
- HTTPS not required for localhost

### Production Requirements

- Backend service handling OAuth flow
- Server-side token storage
- Real QuickBooks API integration
- HTTPS/TLS required
- Proper error handling and logging
- Rate limiting and monitoring

## Common Issues

### OAuth Redirect Not Working

- Ensure the redirect URI in your app exactly matches the one in the Intuit Developer Portal
- Redirect URIs are case-sensitive
- For development, `http://localhost:3000/callback` is allowed
- Production requires HTTPS

### Token Expired

- Access tokens expire after 1 hour
- Use the "Refresh Token" button to get a new access token
- Refresh tokens are valid for 100 days
- Implement automatic token refresh before expiration in production

### CORS Errors

- QuickBooks API requires server-side calls in production
- Implement a backend proxy to avoid CORS issues
- Never make QuickBooks API calls directly from the browser in production

## Contributing

Contributions are welcome! Please ensure:

1. Code follows existing style and patterns
2. Security best practices are maintained
3. Changes are tested locally
4. Documentation is updated as needed

## Resources

- [QuickBooks API Documentation](https://developer.intuit.com/app/developer/qbo/docs/api/accounting/most-commonly-used/account)
- [OAuth 2.0 Guide](https://developer.intuit.com/app/developer/qbo/docs/develop/authentication-and-authorization/oauth-2.0)
- [Intuit Developer Portal](https://developer.intuit.com/)
- [QuickBooks Sandbox](https://developer.intuit.com/app/developer/qbo/docs/develop/sandboxes)

## License

This project is licensed under the MIT License. See LICENSE file for details.

## Support

For issues, questions, or contributions, please open an issue on GitHub.

---

**Remember**: This is a development tool. Review [SECURITY.md](SECURITY.md) before any production deployment.
