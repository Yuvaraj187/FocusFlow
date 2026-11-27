"use client";
import React from "react";
import { useUser } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { ShieldAlert, GraduationCap } from "lucide-react";
import LiveFocusMeter from "./_components/LiveFocusMeter";
import FocusTrendChart from "./_components/FocusTrendChart";
import AttentionHeatmap from "./_components/AttentionHeatmap";
import AdaptationStats from "./_components/AdaptationStats";
import EngagementDistribution from "./_components/EngagementDistribution";
import PrivacyPanel from "./_components/PrivacyPanel";

export default function TeacherDashboard() {
    const { user } = useUser();
    const userInfo = useQuery(api.user.GetUserInfo, {
        userEmail: user?.primaryEmailAddress?.emailAddress,
    });

    // Loading state
    if (userInfo === undefined) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
                    <p className="text-gray-500 font-medium">Loading dashboard...</p>
                </div>
            </div>
        );
    }

    // Access denied for non-teachers
    if (!userInfo?.isTeacher) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-10 shadow-xl border border-red-100 max-w-md text-center">
                    <div className="w-16 h-16 bg-red-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                        <ShieldAlert className="w-8 h-8 text-red-500" />
                    </div>
                    <h2 className="text-xl font-bold text-gray-800 mb-2">Access Restricted</h2>
                    <p className="text-gray-500">
                        This dashboard is only accessible to teachers. If you believe this is an error, please contact your administrator.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-600 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
                <div className="absolute inset-0 opacity-10">
                    <div className="absolute top-0 right-0 w-72 h-72 bg-white rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
                    <div className="absolute bottom-0 left-0 w-56 h-56 bg-white rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
                </div>
                <div className="relative z-10 flex items-center gap-4">
                    <div className="w-14 h-14 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center border border-white/30">
                        <GraduationCap className="w-8 h-8 text-white" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-black text-white">Teacher Dashboard</h1>
                        <p className="text-white/70 text-sm mt-1">Monitor student engagement & attention analytics</p>
                    </div>
                </div>
            </div>

            {/* Top row: Live Focus + Focus Trend */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <LiveFocusMeter />
                <FocusTrendChart />
            </div>

            {/* Middle: Heatmap full width */}
            <AttentionHeatmap />

            {/* Bottom row: Adaptation + Engagement + Privacy */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <AdaptationStats />
                <EngagementDistribution />
                <PrivacyPanel />
            </div>
        </div>
    );
}
