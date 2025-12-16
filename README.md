# Open Source Product Tour

A highly polished, automated, and multi-page product tour library for Next.js applications. Built on top of `driver.js` and `canvas-confetti`.

## Features
- **Dual Modes**: Auto-Pilot (Hands-free) and Manual (Click-through).
- **Multi-Page Navigation**: Seamlessly guides users across different routes.
- **Polished UI**: "Google-like" popover styling with solid backgrounds and elevation.
- **Confetti Celebration**: Built-in finish animation.

## Installation

1. Copy the `open-source-tour-pkg` folder to your project or publish it.
2. Install dependencies:
   ```bash
   npm install driver.js canvas-confetti lucide-react framer-motion
   ```
3. Import the CSS in your global layout/CSS:
   ```css
   /* app/globals.css */
   @import './path/to/tour-styles.css';
   ```

## Usage

```tsx
// options.ts
import { useRouter } from 'next/router';
import { useProductTour, createAutoStep, createNavStep } from './use-product-tour';

export function MyTourComponent() {
  const router = useRouter();

  const { startTour } = useProductTour({
     startPath: '/dashboard',
     steps: [] // We construct steps inside the start function usually to access 'mode'
  });

  // Note: To support dynamic mode (Auto/Manual), you might want to construct steps *inside* the start call 
  // or pass a step-builder function.

  const handleStart = (mode) => {
      // Define steps dynamically based on mode
      const steps = [
          {
              popover: { title: 'Welcome', description: '...' },
              onHighlightStarted: () => {
                  if(mode === 'auto') setTimeout(() => driver.moveNext(), 3000);
              }
          }
      ];
      
      // Initialize driver with these steps
      // (See the Sidebar.tsx implementation in the main repo for the full pattern)
  }
  
  return (
    <button onClick={() => startTour('auto')}>Start Tour</button>
  );
}
```

## Credits
Extracted from the **Change Radar** advanced observability dashboard.
