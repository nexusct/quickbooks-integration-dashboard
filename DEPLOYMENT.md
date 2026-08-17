# Deployment Guide

This guide covers secure deployment of the QuickBooks Integration Dashboard to production.

## ⚠️ Critical: Security Requirements

**Before deploying to production, you MUST:**

1. Read and implement recommendations in [SECURITY.md](SECURITY.md)
2. Implement a backend service to handle OAuth credentials
3. Never expose Client Secret in frontend code
4. Use HTTPS/TLS (required by QuickBooks)
5. Store tokens securely on the backend

## Deployment Options

### Option 1: Static Hosting with Backend API (Recommended)

This is the most secure option for production.

**Architecture:**
- Frontend: Static hosting (Netlify, Vercel, Cloudflare Pages, AWS S3 + CloudFront)
- Backend: Secure API server (Node.js, Python, Go, etc.)

**Backend Requirements:**
```
Backend API must handle:
- OAuth 2.0 authorization flow
- Token exchange and storage
- Token refresh logic
- Proxy authenticated QuickBooks API requests
- Session management with HTTP-only cookies
```

**Frontend Build:**
```bash
npm install
npm run build
# Deploy the 'build' directory to your static hosting provider
```

**Environment Variables (Backend Only):**
```bash
QB_CLIENT_ID=your_client_id
QB_CLIENT_SECRET=your_client_secret
QB_REDIRECT_URI=https://yourdomain.com/callback
QB_ENVIRONMENT=production
SESSION_SECRET=your_session_secret
DATABASE_URL=your_database_url
```

### Option 2: Netlify

1. **Connect Repository**
   ```bash
   # Build settings
   Build command: npm run build
   Publish directory: build
   ```

2. **Environment Variables** (Frontend Only - No Secrets!)
   ```
   REACT_APP_QB_CLIENT_ID=your_client_id
   REACT_APP_QB_REDIRECT_URI=https://yourdomain.com/callback
   REACT_APP_QB_ENVIRONMENT=production
   ```

3. **Deploy**
   ```bash
   # Automatic deployment on git push
   git push origin main
   ```

4. **Configure Custom Domain and HTTPS**
   - Add your domain in Netlify dashboard
   - HTTPS is automatic with Let's Encrypt

**Note:** Netlify deployment alone is NOT secure without a backend. You need Netlify Functions or external API.

### Option 3: Vercel

Similar to Netlify:

```bash
npm install -g vercel
vercel --prod
```

Configure environment variables in Vercel dashboard (no secrets in frontend).

### Option 4: AWS S3 + CloudFront

1. **Build Application**
   ```bash
   npm run build
   ```

2. **Create S3 Bucket**
   ```bash
   aws s3 mb s3://your-bucket-name
   aws s3 sync build/ s3://your-bucket-name
   ```

3. **Configure CloudFront**
   - Create CloudFront distribution
   - Point to S3 bucket
   - Configure SSL certificate (AWS Certificate Manager)
   - Enable security headers

4. **Security Headers** (CloudFront Functions or Lambda@Edge)
   ```javascript
   function handler(event) {
       var response = event.response;
       var headers = response.headers;
       
       headers['x-frame-options'] = { value: 'DENY' };
       headers['x-content-type-options'] = { value: 'nosniff' };
       headers['x-xss-protection'] = { value: '1; mode=block' };
       headers['strict-transport-security'] = { value: 'max-age=31536000; includeSubDomains' };
       
       return response;
   }
   ```

### Option 5: Self-Hosted (Nginx/Apache)

1. **Build Application**
   ```bash
   npm run build
   ```

2. **Copy to Web Server**
   ```bash
   scp -r build/* user@server:/var/www/quickbooks-dashboard/
   ```

3. **Configure Nginx**
   - Copy `nginx.conf.example` to your Nginx config
   - Update paths and domains
   - Test configuration: `nginx -t`
   - Reload: `systemctl reload nginx`

4. **SSL Certificate**
   ```bash
   # Using Let's Encrypt
   certbot --nginx -d yourdomain.com
   ```

5. **Configure Firewall**
   ```bash
   ufw allow 80/tcp
   ufw allow 443/tcp
   ufw enable
   ```

## Backend Implementation Examples

### Node.js + Express Example

```javascript
const express = require('express');
const session = require('express-session');
const OAuthClient = require('intuit-oauth');
const app = express();

// Session configuration
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: true,      // HTTPS only
    httpOnly: true,    // Prevent XSS
    sameSite: 'strict' // CSRF protection
  }
}));

// OAuth client
const oauthClient = new OAuthClient({
  clientId: process.env.QB_CLIENT_ID,
  clientSecret: process.env.QB_CLIENT_SECRET,
  environment: process.env.QB_ENVIRONMENT,
  redirectUri: process.env.QB_REDIRECT_URI
});

// Start OAuth flow
app.get('/auth/quickbooks', (req, res) => {
  const authUri = oauthClient.authorizeUri({
    scope: [OAuthClient.scopes.Accounting],
    state: req.session.state = crypto.randomBytes(32).toString('hex')
  });
  res.redirect(authUri);
});

// OAuth callback
app.get('/auth/callback', async (req, res) => {
  // Validate state parameter
  if (req.query.state !== req.session.state) {
    return res.status(403).send('Invalid state');
  }
  
  try {
    const authResponse = await oauthClient.createToken(req.query.code);
    // Store tokens in session (or database)
    req.session.tokens = authResponse.token;
    res.redirect('/dashboard');
  } catch (error) {
    res.status(500).send('Authentication failed');
  }
});

// Proxy QuickBooks API requests
app.get('/api/quickbooks/*', async (req, res) => {
  if (!req.session.tokens) {
    return res.status(401).send('Not authenticated');
  }
  
  // Set tokens
  oauthClient.setToken(req.session.tokens);
  
  // Make QuickBooks API request
  // ... proxy logic here ...
});

app.listen(3001, () => console.log('Backend running on port 3001'));
```

### Python + Flask Example

```python
from flask import Flask, session, redirect, request
from intuitlib.client import AuthClient
from intuitlib.enums import Scopes
import os

app = Flask(__name__)
app.secret_key = os.environ['SESSION_SECRET']

auth_client = AuthClient(
    client_id=os.environ['QB_CLIENT_ID'],
    client_secret=os.environ['QB_CLIENT_SECRET'],
    environment=os.environ['QB_ENVIRONMENT'],
    redirect_uri=os.environ['QB_REDIRECT_URI']
)

@app.route('/auth/quickbooks')
def auth_quickbooks():
    auth_url = auth_client.get_authorization_url([Scopes.ACCOUNTING])
    return redirect(auth_url)

@app.route('/auth/callback')
def auth_callback():
    code = request.args.get('code')
    auth_client.get_bearer_token(code)
    
    # Store tokens in session
    session['tokens'] = {
        'access_token': auth_client.access_token,
        'refresh_token': auth_client.refresh_token
    }
    
    return redirect('/dashboard')

# ... proxy endpoints ...
```

## Post-Deployment Checklist

### Security

- [ ] HTTPS enabled and working
- [ ] SSL certificate valid (not self-signed in production)
- [ ] Security headers configured (check with [securityheaders.com](https://securityheaders.com))
- [ ] Client Secret stored only on backend
- [ ] Tokens stored in HTTP-only cookies or server-side sessions
- [ ] CORS configured with specific allowed origins
- [ ] Rate limiting enabled
- [ ] No secrets in frontend code or environment variables
- [ ] `.env` files not committed to repository

### QuickBooks Configuration

- [ ] Redirect URI matches exactly in Intuit Developer Portal
- [ ] Production credentials configured (not sandbox for production app)
- [ ] OAuth scopes properly configured
- [ ] State parameter validated in OAuth callback
- [ ] Token refresh logic implemented

### Testing

- [ ] OAuth flow works end-to-end
- [ ] Token refresh works before expiration
- [ ] API requests properly authenticated
- [ ] Error handling works correctly
- [ ] HTTPS redirect works
- [ ] Security headers present in responses

### Monitoring

- [ ] Error logging configured
- [ ] Access logs enabled
- [ ] API usage monitoring
- [ ] Token expiration alerts
- [ ] Failed authentication logging

## Monitoring and Logging

### Important: Don't Log Secrets

```javascript
// ❌ Bad - logs sensitive data
logger.info('Token received:', token);

// ✅ Good - logs without sensitive data
logger.info('Token received', { tokenType: 'access', expiresIn: 3600 });
```

### Recommended Monitoring

1. **Authentication Events**
   - Successful logins
   - Failed login attempts
   - Token refreshes
   - Token expirations

2. **API Usage**
   - Request counts by endpoint
   - Error rates
   - Response times
   - Rate limit violations

3. **Security Events**
   - Invalid state parameters
   - CORS violations
   - Unusual traffic patterns
   - Multiple failed authentications

## Troubleshooting

### OAuth Redirect Not Working

**Problem:** Redirect URI mismatch

**Solution:**
- Ensure redirect URI in code exactly matches Intuit Developer Portal
- Check for trailing slashes
- Verify HTTP vs HTTPS
- Check for case sensitivity

### Token Expiration

**Problem:** Access token expired after 1 hour

**Solution:**
- Implement token refresh before expiration
- Use refresh token (valid for 100 days)
- Handle 401 responses with automatic refresh

### CORS Errors

**Problem:** QuickBooks API blocked by browser CORS policy

**Solution:**
- Don't make direct QuickBooks API calls from frontend
- Implement backend proxy
- All QuickBooks API calls should go through your backend

## Rollback Procedure

If issues occur after deployment:

1. **Immediate Rollback**
   ```bash
   # Git rollback
   git revert HEAD
   git push origin main
   
   # Or restore previous build
   cp -r build.backup/* build/
   ```

2. **Revoke Compromised Credentials**
   - Log in to Intuit Developer Portal
   - Navigate to your app
   - Click "Reset Client Secret"
   - Update backend environment variables

3. **Invalidate Sessions**
   - Restart backend servers
   - Clear session storage
   - Force re-authentication

## Support

For deployment issues:
- Review [SECURITY.md](SECURITY.md)
- Check Intuit Developer Portal status
- Review application logs
- Open GitHub issue with details (no secrets!)

---

**Remember:** Never deploy to production without implementing proper backend security. The current codebase uses localStorage for development only and is NOT production-ready without backend implementation.
