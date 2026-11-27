"use client"
import React, { useMemo } from 'react'
import { ConvexReactClient } from "convex/react";
import { ConvexProviderWithClerk } from "convex/react-clerk";
import { useAuth } from "@clerk/nextjs";
import { PayPalScriptProvider } from '@paypal/react-paypal-js';
import SolanaProvider from '@/components/SolanaProvider';


function Provider({ children }) {
  const convex = useMemo(
    () => new ConvexReactClient(process.env.NEXT_PUBLIC_CONVEX_URL),
    []
  );
  return (
    <div>
      <ConvexProviderWithClerk client={convex} useAuth={useAuth}>
        <PayPalScriptProvider options={{ clientId: process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID }}>
          <SolanaProvider>
            {children}
          </SolanaProvider>
        </PayPalScriptProvider>
      </ConvexProviderWithClerk>
    </div>
  )
}

export default Provider
