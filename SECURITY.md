# Security Policy

## Supported Versions

This project is currently in development. Security updates are applied to the main branch.

| Version | Supported          |
| ------- | ------------------ |
| 0.1.x   | :white_check_mark: |

## Reporting a Vulnerability

If you discover a security vulnerability in this project, please report it by emailing the repository maintainers. Please do not create public GitHub issues for security vulnerabilities.

**What to include in your report:**
- Description of the vulnerability
- Steps to reproduce
- Potential impact
- Suggested fix (if any)

We will respond to security reports within 48 hours and provide a timeline for fixes.

## Security Best Practices

### For Users of This Dashboard

#### 1. Never Store Sensitive Credentials in Browser Storage

**CRITICAL**: This application currently uses `localStorage` for convenience in development, but this is **not secure for production use**. 

- Client secrets, access tokens, and refresh tokens should **never** be stored in browser localStorage or sessionStorage
- Browsers storage is accessible to any JavaScript running on the page, making it vulnerable to XSS attacks
- Instead, use one of these secure approaches:

**Recommended Production Approaches:**

1. **Backend Proxy Pattern** (Most Secure)
   - Store OAuth credentials on your backend server
   - Client ID can be public, but Client Secret must be server-side only
   - Implement a backend API that handles QuickBooks OAuth flow
   - Use secure HTTP-only cookies for session management
   - Backend makes authenticated QuickBooks API calls on behalf of the frontend

2. **Server-Side Session Storage**
   - After OAuth callback, store tokens in server-side session storage
   - Use HTTP-only, Secure, SameSite cookies to maintain session
   - Never expose tokens to the browser

3. **Environment Variables** (For Server-Side Rendering)
   - Store Client ID and Client Secret in environment variables
   - Never commit `.env` files containing secrets
   - Use `.env.local` for local development (git-ignored)

#### 2. OAuth 2.0 Security

- **Validate state parameter**: The OAuth state parameter must be validated to prevent CSRF attacks
- **Use PKCE** (Proof Key for Code Exchange) when possible for additional security
- **Redirect URI validation**: Ensure your redirect URI exactly matches what's registered in the Intuit Developer Portal
- **Token expiration**: Access tokens expire in 1 hour - implement proper refresh logic
- **Refresh token rotation**: Treat refresh tokens as highly sensitive; rotate them regularly

#### 3. HTTPS/TLS Requirements

- **Always use HTTPS** in production
- QuickBooks OAuth requires HTTPS for redirect URIs (except localhost for development)
- Enable HSTS (HTTP Strict Transport Security) headers
- Use modern TLS versions (TLS 1.2 or higher)

#### 4. Content Security Policy

Implement a Content Security Policy (CSP) to mitigate XSS attacks:

```http
Content-Security-Policy: 
  default-src 'self';
  script-src 'self' 'unsafe-inline' 'unsafe-eval';
  style-src 'self' 'unsafe-inline';
  connect-src 'self' https://api.intuit.com https://sandbox-quickbooks.api.intuit.com;
  img-src 'self' data: https:;
```

#### 5. Environment Configuration

Create a `.env` file for local development (never commit it):

```bash
REACT_APP_QB_CLIENT_ID=your_client_id_here
REACT_APP_QB_REDIRECT_URI=http://localhost:3000/callback
REACT_APP_QB_ENVIRONMENT=sandbox
```

**Note**: Client Secret should **never** be in the frontend environment variables. It must only exist on your backend server.

#### 6. Dependency Management

- Regularly update dependencies to patch known vulnerabilities
- Run `npm audit` to check for security issues
- Use `npm audit fix` to automatically update vulnerable dependencies
- Review changelogs before major version updates

#### 7. CORS Configuration

If implementing a backend API:
- Configure CORS to allow only your frontend domain
- Never use `Access-Control-Allow-Origin: *` in production
- Validate the origin header server-side

Example secure CORS configuration:

```javascript
const allowedOrigins = ['https://yourdomain.com'];
app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
}));
```

#### 8. Rate Limiting

Implement rate limiting to prevent abuse:
- Limit authentication attempts
- Throttle API requests
- Monitor for unusual activity patterns

## Known Security Considerations

### Current Implementation (Development Only)

This application currently stores OAuth credentials in browser localStorage for demonstration purposes. This approach:

- ✅ Works for local development and learning
- ❌ **NOT suitable for production**
- ❌ Vulnerable to XSS attacks
- ❌ Exposes sensitive tokens to browser JavaScript

### Production Migration Path

Before deploying to production, you must:

1. Implement a backend service (Node.js, Python, etc.)
2. Move Client Secret to backend environment variables
3. Store tokens in server-side session storage
4. Implement HTTP-only secure cookies for session management
5. Add CSRF protection
6. Configure proper CORS headers
7. Enable HTTPS/TLS
8. Implement rate limiting
9. Add request validation and sanitization
10. Set up security monitoring and logging

## Security Checklist

- [ ] Client Secret stored only on backend (never in frontend code)
- [ ] HTTPS enabled for all environments (except localhost dev)
- [ ] OAuth state parameter validated
- [ ] Tokens stored securely (HTTP-only cookies or server-side sessions)
- [ ] CORS configured with specific allowed origins
- [ ] CSP headers implemented
- [ ] Dependencies regularly updated (`npm audit`)
- [ ] Rate limiting configured
- [ ] Input validation on all user inputs
- [ ] Error messages don't leak sensitive information
- [ ] Logging excludes sensitive data (tokens, secrets)
- [ ] `.env` files in `.gitignore`

## Additional Resources

- [QuickBooks API Security Documentation](https://developer.intuit.com/app/developer/qbo/docs/learn/authentication-and-authorization)
- [OAuth 2.0 Security Best Practices](https://datatracker.ietf.org/doc/html/draft-ietf-oauth-security-topics)
- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [OWASP XSS Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html)

## Incident Response

If you believe your credentials have been compromised:

1. **Immediately revoke tokens** in the Intuit Developer Portal
2. **Rotate your Client Secret** in the Intuit Developer Portal
3. **Review access logs** for unauthorized activity
4. **Update credentials** in your secure environment variable storage
5. **Monitor** for unusual QuickBooks API activity

## Contact

For security concerns, please contact the repository maintainers through GitHub.

---

Last Updated: 2026-08-17
