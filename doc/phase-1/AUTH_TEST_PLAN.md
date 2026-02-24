# Phase 1 Authentication Manual Test Plan

This document provides a step-by-step guide to manually test the authentication system before moving to Phase 2.

## Test Environment Setup

Before running tests, ensure:

1. **Environment Variables**: Check `.env.local` contains:
   ```
   NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
   CLERK_SECRET_KEY=
   CONVEX_DEPLOYMENT=
   NEXT_PUBLIC_CONVEX_URL=
   CLERK_WEBHOOK_SECRET=
   ```

2. **Development Server**: Start the development environment:
   ```bash
   pnpm dev
   npx convex dev
   ```

3. **Webhook URL**: Set up webhook in Clerk Dashboard:
   - URL: `https://your-domain.com/api/clerk` (or use ngrok for local testing)
   - Events: `user.created`, `user.updated`, `user.deleted`

## Manual Test Cases

### Test 1: Email/Password Sign Up
**Objective**: Verify new user registration with email verification

**Steps**:
1. Navigate to `http://localhost:3000/sign-up`
2. Fill in the sign-up form:
   - First Name: `Test`
   - Last Name: `User`
   - Email: `test@example.com`
   - Password: `TestPassword123!`
3. Click "Sign Up"
4. Check for email verification screen
5. Check email for verification code
6. Enter verification code
7. Verify redirect to dashboard

**Expected Results**:
- ✅ Form submission successful
- ✅ Email verification screen appears
- ✅ Verification code received in email
- ✅ Code verification successful
- ✅ User redirected to `/dashboard`
- ✅ User data synced to Convex database
- ✅ UserMenu component displays user name

### Test 2: Email/Password Sign In
**Objective**: Verify existing user login

**Steps**:
1. Navigate to `http://localhost:3000/sign-in`
2. Enter credentials from Test 1
3. Click "Sign In"
4. Verify redirect to dashboard

**Expected Results**:
- ✅ Login successful
- ✅ User redirected to `/dashboard`
- ✅ UserMenu component displays user name

### Test 3: Google OAuth Sign Up
**Objective**: Verify social authentication

**Steps**:
1. Navigate to `http://localhost:3000/sign-up`
2. Click "Continue with Google"
3. Complete Google OAuth flow
4. Verify redirect to dashboard

**Expected Results**:
- ✅ Google OAuth popup appears
- ✅ OAuth flow completes
- ✅ User redirected to `/dashboard`
- ✅ User data synced to Convex database

### Test 4: Google OAuth Sign In
**Objective**: Verify social authentication for existing users

**Steps**:
1. Navigate to `http://localhost:3000/sign-in`
2. Click "Continue with Google"
3. Complete Google OAuth flow
4. Verify redirect to dashboard

**Expected Results**:
- ✅ Google OAuth popup appears
- ✅ OAuth flow completes
- ✅ User redirected to `/dashboard`

### Test 5: Protected Routes
**Objective**: Verify route protection

**Steps**:
1. Sign out of application
2. Navigate directly to `http://localhost:3000/dashboard`
3. Verify redirect to sign-in page
4. Sign in and verify access to dashboard

**Expected Results**:
- ✅ Unauthenticated users redirected to `/sign-in`
- ✅ Authenticated users can access `/dashboard`

### Test 6: User Menu Functionality
**Objective**: Verify user profile and sign out

**Steps**:
1. Sign in to application
2. Navigate to dashboard
3. Click on UserMenu component
4. Verify user information display
5. Click sign out
6. Verify redirect to home page

**Expected Results**:
- ✅ UserMenu displays user name and email
- ✅ Sign out button functions
- ✅ User redirected to home after sign out

### Test 7: Error Handling
**Objective**: Verify error handling for various scenarios

**Steps**:
1. Try signing in with invalid credentials
2. Try signing up with invalid email format
3. Try signing up with weak password
4. Try entering wrong verification code

**Expected Results**:
- ✅ Appropriate error messages displayed
- ✅ Form validation prevents submission
- ✅ No application crashes
- ✅ User can recover from errors

### Test 8: Webhook Integration
**Objective**: Verify Clerk-Convex user synchronization

**Steps**:
1. Sign up a new user
2. Check Convex dashboard for user creation
3. Update user profile in Clerk
4. Check Convex dashboard for user updates

**Expected Results**:
- ✅ User created in Convex on sign up
- ✅ User updates reflected in Convex
- ✅ Webhook events processed correctly

## Database Verification

After testing, verify database state:

1. **Check Convex Dashboard**:
   - Navigate to your Convex dashboard
   - Check `users` table for test user entries
   - Verify user data structure matches schema

2. **Query User Data**:
   ```javascript
   // In Convex dashboard query tool
   import { query } from "./_generated/server";
   
   export const getAllUsers = query({
     handler: async (ctx) => {
       return await ctx.db.query("users").collect();
     },
   });
   ```

## Test Results Template

| Test Case | Status | Notes |
|-----------|--------|-------|
| Email/Password Sign Up | ⚪ Pending | |
| Email/Password Sign In | ⚪ Pending | |
| Google OAuth Sign Up | ⚪ Pending | |
| Google OAuth Sign In | ⚪ Pending | |
| Protected Routes | ⚪ Pending | |
| User Menu Functionality | ⚪ Pending | |
| Error Handling | ⚪ Pending | |
| Webhook Integration | ⚪ Pending | |

## Common Issues and Solutions

### Issue: Verification emails not received
**Solution**: Check spam folder, verify email configuration in Clerk

### Issue: Webhook not triggering
**Solution**: 
- Verify webhook URL is accessible
- Check webhook secret matches environment variable
- Use ngrok for local testing

### Issue: OAuth redirect errors
**Solution**: 
- Verify OAuth callback URLs in Google Console
- Check Clerk OAuth settings
- Ensure proper domain configuration

### Issue: User not redirected after auth
**Solution**: 
- Check middleware configuration in `proxy.ts`
- Verify route protection in layout files
- Check for JavaScript errors in console

## Pre-Phase 2 Checklist

Before moving to Phase 2 (Onboarding), ensure:

- [ ] All authentication test cases pass
- [ ] User data properly syncs to Convex
- [ ] Protected routes function correctly
- [ ] Error handling works as expected
- [ ] Webhook integration is stable
- [ ] No console errors during auth flow
- [ ] User experience is smooth and intuitive

## Phase 2 Preparation

Once authentication testing is complete:

1. **Update Phase 1 README**: Mark authentication as completed
2. **Review Product Description**: Read Phase 2 requirements
3. **Plan FPL ID Integration**: Prepare for FPL team connection
4. **Set Up Validation**: Plan FPL ID validation system

---

**Test Date**: _____________________
**Tester**: _______________________
**Environment**: ___________________
**Overall Status**: ⚪ Pending / ✅ Passed / ❌ Failed