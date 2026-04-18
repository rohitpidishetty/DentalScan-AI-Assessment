# Technical & UX Audit: DentalScan AI

**Date:** 17th April 2026  
**Author:** Rohit Viswakarma Pidishetti  

## Executive Summary
This audit evaluates the current scanning flow of DentalScan AI. While the interface is visually clean, there are significant opportunities to improve diagnostic data integrity through stricter capture constraints and refined state management.

---

## 1. Technical Audit: Data Integrity & Capture Logic

### **The "Distance" Problem & Quality Control**
* **Observation:** The live application allows images to be captured regardless of the user's distance from the lens. 
* **Technical Risk:** Capturing teeth from too far away negates the purpose of the application. AI models cannot detect hairline fractures, enamel wear, or early-stage decay if the "Pixels Per Tooth" ratio is too low.
* **Engineering Solution:** In my implementation, I utilized MediaPipe’s bounding box width to create a **"Distance Guard."** The capture button remains disabled until the face and jaw area occupy the guided circle ($face.width > 0.35$). This forces the user to fill the area completely, ensuring high-resolution diagnostic data.

### **Manual vs. Auto-Capture**
* **Observation:** Auto-capture on the live site often triggers mid-movement, leading to motion blur.
* **UX Improvement:** I moved to a **Validated Manual Capture**. By combining real-time AI stability checks with a manual shutter, the user is encouraged to hold still and frame their jaw perfectly within the circle before the photo is taken, significantly increasing the "First-Time Success Rate."

---

## 2. UX Audit: State Management & UI Clarity

### **The "Counter Overflow" Bug**
* **Observation:** During testing, the UI displayed a "6/5" some times "7/5" step counter, and the "Submit" button appeared with an incorrect count. 
* **UX Impact:** This "overflow" suggests a lack of boundary checking in the state logic, which degrades user trust in a medical-grade application.
* **My Solution:** I implemented strict index-bounds checking. In my code, once the `currentStep` reaches 5, the scanning interface unmounts and is replaced by a "Scanning Finished" summary. This prevents the user from taking unnecessary extra photos and ensures the submission payload matches the required 5-angle dental standard.

### **Visual Feedback Loops**
* **Observation:** Real-time instructions on the live site can be easy to miss during the physical movement of a scan.
* **Improvement:** I added a dynamic **SVG Guidance Mask** and a high-contrast status "pill" that changes color (Green for stable, Red for alert). This provides immediate peripheral feedback without the user needing to read small text while moving their head.

---

## 3. Foreseeable Technical Risks

* **Focus Hunting:** Mobile cameras often struggle to focus on the "glossy" surfaces of teeth. Future iterations should include a Laplacian variance check to ensure the frame is sharp before a save is allowed.
* **Hardware Throttling:** Running real-time face detection is CPU-intensive. On older mobile devices, thermal throttling may cause "lag." I mitigated this by using the MediaPipe `short` model for optimized browser performance.
* **Network Reliability:** Uploading 5 high-resolution images can fail on weak 4G/LTE connections. I have designed the backend notification and messaging systems to be non-blocking to ensure a smooth user experience even during data persistence.