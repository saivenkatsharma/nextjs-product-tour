import { useRouter, usePathname } from 'next/navigation';
import { useCallback, useEffect, useRef } from 'react';
import type { DriveStep, Config } from 'driver.js';

// Types
export type TourStep = DriveStep & {
    // Extend with custom props if needed, though driver.js types are usually sufficient
};

export type TourMode = 'auto' | 'manual';

interface UseProductTourOptions {
    /**
     * Array of steps for the tour.
     */
    steps: TourStep[];
    /**
     * Path to redirect to if the tour starts on a different page.
     * @default '/'
     */
    startPath?: string;
    /**
     * Delay in milliseconds for auto-advancing content steps in 'auto' mode.
     * @default 4000
     */
    contentDelay?: number;
    /**
     * Delay in milliseconds to wait after a route change before showing the next step.
     * @default 1500
     */
    transitionDelay?: number;
    /**
     * Callback when the tour finishes.
     */
    onFinish?: () => void;
}

export function useProductTour({
    steps,
    startPath = '/',
    contentDelay = 4000,
    transitionDelay = 1500,
    onFinish
}: UseProductTourOptions) {
    const router = useRouter();
    const pathname = usePathname();
    // Keep track of the driver instance
    const driverRef = useRef<any>(null);

    // Helpers to create steps that auto-advance
    // NOTE: In a real library, these helpers might be internal or exposed utilities.
    // For now, we assume the user of this hook constructs the steps array using these helpers logic
    // OR we provide a wrapper to inject this logic.

    // However, since we want to expose a simple 'startTour' function that handles everything,
    // we will implement the logic inside startTour similar to the reference implementation.

    const startTour = useCallback(async (mode: TourMode) => {
        // Dynamically import dependencies to avoid SSR issues
        const { driver } = await import("driver.js");
        const confetti = (await import("canvas-confetti")).default;

        // --- Helpers ---

        // Content Step Helper: Advances only if mode is 'auto'
        const handleContentStep = (driveInstance: any) => {
            if (mode === 'auto') {
                setTimeout(() => {
                    try {
                        driveInstance.moveNext();
                    } catch (e) { }
                }, contentDelay);
            }
        };

        // Transition Step Helper: ALWAYS navigates and advances
        const handleTransitionStep = (driveInstance: any, path: string) => {
            router.push(path);
            setTimeout(() => {
                try {
                    driveInstance.moveNext();
                } catch (e) { }
            }, transitionDelay);
        };

        // Transform the steps to inject our 'onHighlightStarted' logic
        // This allows the user to simply pass { popover: ... } and we handle the automation.
        // However, for complex "transition" steps, the user needs to define the logic.
        // To make this truly reusable, we should probably let the user define the raw steps 
        // but maybe provide the `startTour` with the context to execute them.

        // For this extraction, we will assume the input `steps` ALREADY contain the logic 
        // OR we map over them. Mapping is safer but complex if steps have custom logic.

        // BETTER APPROACH for Open Source:
        // Return helpers `autoStep` and `navStep` that the user uses to build their steps array.

        // But to keep it simple and matching the requested "extract the code", 
        // we will assume the user constructs steps using the pattern.

        // Actually, let's provide the Driver instance so they can be driven.

        const tourDriver = driver({
            showProgress: true,
            animate: true,
            popoverClass: 'driverjs-theme', // Matches our CSS
            stagePadding: 10,
            popoverOffset: 20,
            allowClose: false,
            steps: steps, // Pass the raw steps
            onDestroyStarted: () => {
                if (!tourDriver.hasNextStep()) {
                    tourDriver.destroy();
                    if (onFinish) onFinish();
                    else {
                        // Default completion confetti
                        confetti({
                            particleCount: 150,
                            spread: 70,
                            origin: { y: 0.6 },
                            colors: ['#3b82f6', '#8b5cf6', '#ec4899']
                        });
                    }
                }
            }
        });

        driverRef.current = tourDriver;

        // Start logic
        if (startPath && pathname !== startPath) {
            router.push(startPath);
            // Wait a bit for navigation before driving
            setTimeout(() => tourDriver.drive(), 500);
        } else {
            tourDriver.drive();
        }

    }, [router, pathname, steps, startPath, contentDelay, transitionDelay, onFinish]);

    return { startTour, driver: driverRef.current };
}

/**
 * Helper to create an auto-advancing step.
 * Usage: autoStep('auto', driver, { element: '#id', popover: {...} })
 */
export const createAutoStep = (mode: TourMode, driver: any, stepConfig: any, delay = 4000) => {
    return {
        ...stepConfig,
        onHighlightStarted: () => {
            if (stepConfig.onHighlightStarted) stepConfig.onHighlightStarted();
            if (mode === 'auto') {
                setTimeout(() => {
                    try { driver.moveNext(); } catch (e) { }
                }, delay);
            }
        }
    };
};

/**
 * Helper to create a navigation transition step.
 */
export const createNavStep = (driver: any, router: any, path: string, stepConfig: any, delay = 1500) => {
    return {
        ...stepConfig,
        showButtons: [], // accessiblity override
        onHighlightStarted: () => {
            if (stepConfig.onHighlightStarted) stepConfig.onHighlightStarted();
            router.push(path);
            setTimeout(() => {
                try { driver.moveNext(); } catch (e) { }
            }, delay);
        }
    };
};
