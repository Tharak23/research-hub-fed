# Deployment Guide for Academic Flow Kit

## Fixed Issues

### 1. White Blank Screen on Deployment ✅
**Problem:** The app showed a blank white screen when deployed to platforms like Vercel, Netlify, or GitHub Pages.

**Solution:** Added proper routing configuration files:
- **`public/_redirects`** - For Netlify deployments
- **`vercel.json`** - For Vercel deployments
- **`public/.htaccess`** - For Apache server deployments
- **`vite.config.ts`** - Updated with build configurations

### 2. Profile Changes Not Persisting ✅
**Problem:** Profile changes were not showing up after saving, even though they were stored.

**Solution:**
- Updated `useAuth` hook to listen for localStorage changes
- Added custom event dispatch when profile is updated
- Profile now updates both Clerk metadata and localStorage
- Page reloads after save to show changes immediately
- firstName and lastName now properly update in Clerk

---

## Deployment Instructions

### Option 1: Vercel (Recommended)

1. **Build your app:**
   ```bash
   cd academic-flow-kit
   npm run build
   ```

2. **Deploy to Vercel:**
   ```bash
   npx vercel --prod
   ```
   
   Or connect your GitHub repo to Vercel:
   - Go to [vercel.com](https://vercel.com)
   - Click "Add New Project"
   - Import your GitHub repository
   - Vercel will auto-detect Vite settings
   - Add environment variables:
     - `VITE_CLERK_PUBLISHABLE_KEY`
     - (Add any other env vars)
   - Click "Deploy"

3. **Configure Clerk redirect URLs:**
   - Go to your Clerk Dashboard
   - Navigate to "Paths" or "Redirects"
   - Add your Vercel URL (e.g., `https://your-app.vercel.app`)
   - Update these URLs:
     - Sign-in redirect: `https://your-app.vercel.app/dashboard`
     - Sign-up redirect: `https://your-app.vercel.app/dashboard`
     - After sign-out: `https://your-app.vercel.app/`

### Option 2: Netlify

1. **Build your app:**
   ```bash
   cd academic-flow-kit
   npm run build
   ```

2. **Deploy to Netlify:**
   
   Via Netlify CLI:
   ```bash
   npm install -g netlify-cli
   netlify deploy --prod --dir=dist
   ```
   
   Or via Netlify Dashboard:
   - Go to [netlify.com](https://netlify.com)
   - Click "Add new site" → "Import an existing project"
   - Connect to your GitHub repository
   - Build settings:
     - Build command: `npm run build`
     - Publish directory: `dist`
   - Add environment variables in Netlify dashboard
   - Click "Deploy"

3. **Configure Clerk redirect URLs** (same as Vercel instructions above)

### Option 3: GitHub Pages

1. **Update `vite.config.ts`:**
   ```typescript
   base: '/your-repo-name/',  // Change from '/' to your repo name
   ```

2. **Build and deploy:**
   ```bash
   cd academic-flow-kit
   npm run build
   ```

3. **Push to gh-pages branch:**
   ```bash
   npx gh-pages -d dist
   ```

4. **Configure GitHub Pages:**
   - Go to your repo Settings → Pages
   - Source: Deploy from branch
   - Branch: `gh-pages` / root
   - Save

5. **Update Clerk redirect URLs** with your GitHub Pages URL

### Option 4: Other Hosting (Apache, Nginx, etc.)

1. **Build your app:**
   ```bash
   npm run build
   ```

2. **Upload the `dist` folder** to your web server

3. **Configure server rewrites:**
   - **Apache**: The `.htaccess` file in `public/` will be copied to `dist/`
   - **Nginx**: Add this to your config:
     ```nginx
     location / {
       try_files $uri $uri/ /index.html;
     }
     ```

---

## Environment Variables

Make sure to set these environment variables in your deployment platform:

```bash
VITE_CLERK_PUBLISHABLE_KEY=pk_test_your_key_here
# Add any other environment variables your app needs
```

⚠️ **Important:** Never commit `.env` files to Git!

---

## Post-Deployment Checklist

- [ ] App loads without blank screen
- [ ] Clerk authentication works (sign in, sign up, sign out)
- [ ] Routing works (all pages accessible via URL)
- [ ] Profile changes save and persist
- [ ] All environment variables are set correctly
- [ ] Clerk redirect URLs are updated in Clerk Dashboard
- [ ] HTTPS is enabled (required for Clerk)

---

## Troubleshooting

### Blank White Screen
- **Check browser console** for errors (F12 → Console)
- **Verify base path** in `vite.config.ts` matches your deployment
- **Check redirect configuration** files are present
- **Ensure environment variables** are set in deployment platform

### Authentication Not Working
- **Update Clerk Dashboard URLs** to match your deployment URL
- **Check HTTPS** - Clerk requires HTTPS in production
- **Verify environment variables** are set correctly

### Profile Changes Not Saving
- **Check browser console** for errors
- **Clear localStorage** and try again
- **Verify Clerk API keys** are correct
- **Check network tab** for API errors

### Routing Issues (404 on refresh)
- **Verify redirect files** are present in `dist/` folder after build
- **Check server configuration** for SPA routing support
- **Ensure `vercel.json`** or `_redirects` is properly configured

---

## Additional Resources

- [Vite Deployment Guide](https://vitejs.dev/guide/static-deploy.html)
- [Clerk Deployment Checklist](https://clerk.com/docs/deployments/overview)
- [Vercel Documentation](https://vercel.com/docs)
- [Netlify Documentation](https://docs.netlify.com/)

---

## Support

If you encounter any issues:
1. Check the browser console for errors
2. Review the troubleshooting section above
3. Check Clerk Dashboard for authentication errors
4. Verify all environment variables are set correctly

