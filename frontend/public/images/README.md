# Images Directory

Store your static images here. They will be accessible at `/images/*` in your app.

## Structure

- `/icons` - Icon images and SVG files
- `/logos` - Brand logos and variations
- `/screenshots` - App screenshots and feature images

## Usage

```tsx
import Image from 'next/image';

// Example usage
<Image 
  src="/images/logos/cardanopay-logo.png" 
  alt="CardanoPay Logo"
  width={200}
  height={50}
/>
```

## Best Practices

- Use WebP format for better compression
- Optimize images before uploading (use tools like TinyPNG)
- Use descriptive filenames (e.g., `hero-background.webp` instead of `img1.jpg`)
- Keep file sizes under 500KB when possible
