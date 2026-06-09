import React, { lazy, Suspense, useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';

/**
 * Dynamic Imports (Code Splitting)
 * Mitigates hefty initial payloads by telling Webpack to bundle these sub-views into detached code-chunks.
 * They are only requested over the network when their corresponding variant flag is actively mounted.
 * linking to <webpack> (Instructs the compiler to split these routes into lazy-loaded asynchronous chunks)
 */
const DesktopDetails = lazy(() => import('./DesktopDetails.jsx'));
const MobileDetails = lazy(() => import('./MobileDetails.jsx'));

/**
 * Dictionary Map / Figma Variant Lookup Configuration
 * Directly reflects the variants structure defined in the Figma Design System inspector panel.
 * linking to <figma> (Directly matches the component layout string definitions found in the Figma Variants inspector)
 * @param {Object} props - Downward structural properties inherited by the execution context.
 * @returns {JSX.Element} The isolated component view mapped to the requested layout.
 */
const layoutVariants = {
  desktop: (props) => <DesktopDetails {...props} />,
  mobile: (props) => <MobileDetails {...props} />,
  tablet: (props) => <DesktopDetails {...props} isTablet={true} />,
};

/**
 * @function CardView
 * @description Component wrapper designed to process UI variant properties from Figma, track view visibility,
 * and handle asynchronous bundle parsing under strict memory performance guidelines.
 */
export const CardView = ({ variant, title, imageUrl }) => {
  const [isInView, setIsInView] = useState(false);
  const containerRef = useRef(null);

  /**
   * @lifecycle useEffect (Intersection Observer Setup)
   * @description Edge Case Mitigation: Replaces intensive scroll listener polling loops with an asynchronous 
   * browser observer. Ensures components only render heavy DOM assets when moving into visible viewports.
   */
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
          // Performance Optimization: Sever the connection instantly upon trigger to prevent repeated garbage collection checks
          observer.disconnect(); 
        }
      },
      { 
        // Pre-fetches elements 200px before they cross into view to create a seamless scrolling transition
        rootMargin: '200px' 
      }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    // Cleanup hook ensures the observer disconnects when the parent component unmounts, avoiding memory leaks
    return () => observer.disconnect();
  }, []);

  return (
    <div 
      ref={containerRef} 
      // Edge Case Mitigation: Preserves vertical spacing container bounds to eliminate Cumulative Layout Shift (CLS)
      style={{ minHeight: '300px' }} 
      className={`card-view card-view--${variant}`}
    >
      <h3>{title}</h3>
      
      {isInView && (
        <>
          {/* Native HTML Lazy Trigger: Works alongside the wrapper to control asset pipeline downlinks */}
          <img 
            src={imageUrl} 
            loading="lazy" 
            alt={title} 
            style={{ width: '100%', height: 'auto', display: 'block' }} 
          />
          
          {/* Suspense Block: Handles fallback loading states while the dynamic dynamic chunks resolve */}
          <Suspense fallback={<div className="spinner">Loading View Structure...</div>}>
            {layoutVariants[variant] 
              ? layoutVariants[variant]({ title }) 
              : layoutVariants['desktop']({ title })
            }
          </Suspense>
        </>
      )}
    </div>
  );
};

// Declares explicit types matching the input variations to capture contract violations early in the CI/CD pipeline
CardView.propTypes = {
  // linking to <figma> (Validates strict adherence to allowed variant design keys during component instantiation)
  variant: PropTypes.oneOf(['desktop', 'mobile', 'tablet']).isRequired,
  title: PropTypes.string.isRequired,
  imageUrl: PropTypes.string.isRequired,
};