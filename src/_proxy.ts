import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'
import { ConvexHttpClient } from 'convex/browser'
import { api } from '../convex/_generated/api'

const convexSiteUrl = process.env.CONVEX_SITE_URL || process.env.NEXT_PUBLIC_CONVEX_URL;

// Create route matchers
const isProtectedRoute = createRouteMatcher([
  /* '/dashboard(.*)',
  '/assistant(.*)', */
  '/onboarding(.*)',
])

const isAuthRoute = createRouteMatcher([
  '/sign-in(.*)',
  '/sign-up(.*)',
])

const isOnboardingRoute = createRouteMatcher(['/onboarding(.*)'])
const isDashboardRoute = createRouteMatcher(['/dashboard(.*)', '/assistant(.*)'])

export default clerkMiddleware(async (auth, req) => {
  const { userId, redirectToSignIn } = await auth();
  
  // If user is not authenticated and trying to access protected route
  if (!userId && isProtectedRoute(req)) {
    return redirectToSignIn();
  }
  
  // If user is authenticated and accessing auth routes, redirect to appropriate page
  if (userId && isAuthRoute(req)) {
    try {
      if (convexSiteUrl) {
        const convex = new ConvexHttpClient(convexSiteUrl);
        const user = await convex.query(api.users.getUserByClerkId, { clerkId: userId });
        
        // If user has completed onboarding, redirect to dashboard
        if (user?.onboardingComplete && user?.fplId) {
          return NextResponse.redirect(new URL('/dashboard', req.url));
        } else {
          // If user hasn't completed onboarding, redirect to onboarding
          return NextResponse.redirect(new URL('/onboarding', req.url));
        }
      }
    } catch (error) {
      console.error('Error checking user onboarding status:', error);
    }
    
    // Fallback to onboarding if we can't determine status
    return NextResponse.redirect(new URL('/onboarding', req.url));
  }
  
  // If user is authenticated, check onboarding status for dashboard routes
  if (userId && isDashboardRoute(req)) {
    try {
      if (convexSiteUrl) {
        const convex = new ConvexHttpClient(convexSiteUrl);
        const user = await convex.query(api.users.getUserByClerkId, { clerkId: userId });
        
        // If user hasn't completed onboarding, redirect to onboarding
        if (!user?.onboardingComplete || !user?.fplId) {
          return NextResponse.redirect(new URL('/onboarding', req.url));
        }
      }
    } catch (error) {
      console.error('Error checking user onboarding status:', error);
      // If we can't check status, allow access but they'll need to complete onboarding
    }
  }
  
  // If user is authenticated and has completed onboarding but accessing onboarding page
  if (userId && isOnboardingRoute(req)) {
    try {
      if (convexSiteUrl) {
        const convex = new ConvexHttpClient(convexSiteUrl);
        const user = await convex.query(api.users.getUserByClerkId, { clerkId: userId });
        
        // If user has completed onboarding, redirect to dashboard
        if (user?.onboardingComplete && user?.fplId) {
          return NextResponse.redirect(new URL('/dashboard', req.url));
        }
      }
    } catch (error) {
      console.error('Error checking user onboarding status:', error);
    }
  }
  
  return NextResponse.next();
})

export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    // Always run for API routes
    '/(api|trpc)(.*)',
  ],
}