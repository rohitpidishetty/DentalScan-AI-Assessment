# Dental Scan AI
Clone the repository git clone https://github.com/rohitpidishetty/DentalScan-AI-Assessment.git

## 🚀 Getting Started

1. **Install Dependencies**:
   ```bash
   npm install
   ```
2. **Setup Database**:
   ```bash
   npx prisma generate
   ```
3. **Run Development Server**:
   ```bash
   npm run dev
   ```
4. **Run Database Server**:
   ```bash
   npx prisma studio
   ```
   
Beyond the technical implementation, what I would like to highlight is my product-first approach to engineering.
Throughout this challenge, I did not just focus on 'making it work', I focused on Clinical Data Integrity. I realized that a dental scan is only as good as the image quality, so I implemented strict Spatial Validation, that prevents the user from taking photos that are too far away or off-center. This ensures that the data reaching the dentist is actually usable for a diagnosis.
Furthermore, I prioritized UX Resiliency. By using Optimistic UI for messaging and Non-blocking background processes for notifications, I’ve built a system that feels fast and reliable even on weak 4G/LTE connections.



